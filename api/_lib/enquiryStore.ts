/**
 * MyTravelExpert — Transactional Enquiry Store & Notification Outbox
 * Path: api/_lib/enquiryStore.ts
 *
 * Implements durable lead storage and transactional outbox architecture:
 * 1. Target Schema: Managed PostgreSQL (Neon / Supabase: mte_enquiries & mte_notification_outbox)
 * 2. Fallback / Test Journal: Atomic file-based durable store (.data/mte-enquiry-journal.json)
 * 3. Idempotency & Deduplication: Prevents double-bookings and duplicate dispatches
 * 4. Transactional Notification Outbox: Queues business notifications with retry capabilities
 * 5. Configuration Status Guard: Marks live deployment as BLOCKED PENDING CONFIGURATION
 *    when remote PostgreSQL credentials are not provisioned.
 */

import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash, randomBytes } from 'node:crypto';
import {
  generateNotificationEmailHtml,
  generateNotificationEmailText
} from './emailTemplate.js';

export interface EnquiryRecord {
  id: string; // MTE-YYMMDD-XXXX
  idempotencyKey: string;
  receivedAt: string;
  customerName: string;
  phone: string;
  email?: string;
  enquiryType: 'package' | 'hotel' | 'taxi' | 'custom' | 'general' | 'concierge';
  itemTitle?: string;
  destination?: string;
  travelDate?: string;
  duration?: string;
  adults: number;
  children: number;
  hotelTier?: string;
  pickupHub?: string;
  specialRequests?: string;
  /** `received` means persisted, not that a notification was delivered. */
  status: 'received';
  createdAt: string;
  updatedAt: string;
}

export interface NotificationOutboxRecord {
  id: string; // OUT-YYMMDD-XXXX
  enquiryId: string;
  channel: 'email' | 'webhook';
  recipient: string;
  subject: string;
  bodyText: string;
  bodyHtml?: string;
  /** `accepted` means provider acceptance only; delivery requires a verified provider webhook. */
  status: 'pending' | 'sending' | 'accepted' | 'delivered' | 'failed';
  attempts: number;
  maxAttempts: number;
  lastAttemptAt?: string;
  lastError?: string;
  providerMessageId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StorageHealth {
  status: 'healthy' | 'unconfigured' | 'error';
  provider: 'postgresql' | 'file-journal';
  isLiveDurable: boolean;
  message: string;
  totalEnquiriesCount: number;
  outboxPendingCount: number;
}

export interface SaveEnquiryResult {
  ok: boolean;
  referenceNumber: string;
  isDuplicate: boolean;
  serverAccepted: boolean;
  enquiry: EnquiryRecord;
  outboxRecord?: NotificationOutboxRecord;
  error?: string;
}

// Test / Mock Injection States
let mockStorageFailure = false;
let mockEmailFailure = false;

export function setMockStorageFailure(shouldFail: boolean) {
  mockStorageFailure = shouldFail;
}

export function setMockEmailFailure(shouldFail: boolean) {
  mockEmailFailure = shouldFail;
}

// Journal Storage File Path
const DATA_DIR = resolve(process.cwd(), '.data');
const JOURNAL_PATH = resolve(DATA_DIR, 'mte-enquiry-journal.json');

let mutationQueue: Promise<void> = Promise.resolve();

async function withMutationLock<T>(operation: () => Promise<T> | T): Promise<T> {
  const previous = mutationQueue;
  let release!: () => void;
  mutationQueue = new Promise<void>((resolve) => { release = resolve; });
  await previous;
  try {
    return await operation();
  } finally {
    release();
  }
}

interface JournalData {
  enquiries: EnquiryRecord[];
  outbox: NotificationOutboxRecord[];
}

function loadJournal(): JournalData {
  if (!existsSync(JOURNAL_PATH)) return { enquiries: [], outbox: [] };
  try {
    const parsed = JSON.parse(readFileSync(JOURNAL_PATH, 'utf-8')) as Partial<JournalData>;
    if (!Array.isArray(parsed.enquiries) || !Array.isArray(parsed.outbox)) throw new Error('invalid-shape');
    return { enquiries: parsed.enquiries, outbox: parsed.outbox };
  } catch {
    // Never hide a damaged ledger behind an empty in-memory fallback.
    throw new Error('Local enquiry journal is unreadable; refusing to overwrite it.');
  }
}

function saveJournal(data: JournalData): void {
  try {
    if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
    const tempPath = `${JOURNAL_PATH}.tmp.${randomBytes(6).toString('hex')}`;
    writeFileSync(tempPath, JSON.stringify(data, null, 2), { encoding: 'utf-8', mode: 0o600, flag: 'wx' });
    chmodSync(tempPath, 0o600);
    renameSync(tempPath, JOURNAL_PATH);
  } catch {
    throw new Error('Local enquiry journal write failed.');
  }
}

export function computeIdempotencyKey(data: {
  phone: string;
  customerName: string;
  itemTitle?: string;
  destination?: string;
  travelDate?: string;
  enquiryType: string;
}, explicitKey?: string): string {
  const normPhone = data.phone.replace(/\D/g, '');
  if (explicitKey) return createHash('sha256').update(`${normPhone}|${explicitKey}`).digest('hex');
  const normName = data.customerName.trim().toLowerCase();
  const normItem = (data.itemTitle || data.destination || '').trim().toLowerCase();
  const normDate = (data.travelDate || '').trim().toLowerCase();
  const raw = `${normPhone}|${normName}|${normItem}|${normDate}|${data.enquiryType}`;
  return createHash('sha256').update(raw).digest('hex');
}

// Supabase PostgREST Configuration (zero extra dependencies, RLS service_role only)
function getSupabaseConfig(): { url: string; key: string } | null {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !key) return null;
  return { url, key };
}

function getResendFromEmail(): string {
  return (process.env.RESEND_FROM_EMAIL || 'MyTravelExpert Leads <leads@mytravelexpert.me>').trim();
}

function getEnquiryNotifyEmail(): string {
  return (process.env.ENQUIRY_NOTIFY_EMAIL || 'infomytravelexpert4306@gmail.com').trim();
}

async function supabaseRest<T = any>(
  cfg: { url: string; key: string },
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${cfg.url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: cfg.key,
      Authorization: `Bearer ${cfg.key}`,
      'Content-Type': 'application/json',
      ...(init.headers || {})
    }
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Supabase REST ${res.status}: ${errText.slice(0, 200)}`);
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

export function checkStorageHealth(): StorageHealth {
  const supa = getSupabaseConfig();
  if (supa) {
    return {
      status: 'healthy',
      provider: 'postgresql',
      isLiveDurable: true,
      message: 'Supabase PostgreSQL (PostgREST + RLS service_role) is configured and durable.',
      totalEnquiriesCount: -1,
      outboxPendingCount: -1
    };
  }
  try {
    const journal = loadJournal();
    return {
      status: 'unconfigured',
      provider: 'file-journal',
      isLiveDurable: false,
      message: 'Supabase PostgreSQL credentials (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY) are not configured; local file journal is test-only and production writes are disabled.',
      totalEnquiriesCount: journal.enquiries.length,
      outboxPendingCount: journal.outbox.filter((o) => o.status === 'pending').length
    };
  } catch {
    return {
      status: 'error',
      provider: 'file-journal',
      isLiveDurable: false,
      message: 'The local enquiry journal is unavailable; no new enquiry will be acknowledged.',
      totalEnquiriesCount: 0,
      outboxPendingCount: 0
    };
  }
}

/**
 * Transactional save of customer enquiry and notification outbox record
 */
export async function saveEnquiryTransactional(
  input: Omit<EnquiryRecord, 'id' | 'idempotencyKey' | 'receivedAt' | 'status' | 'createdAt' | 'updatedAt'>,
  options: { explicitId?: string; idempotencyKey?: string; isTest?: boolean } = {}
): Promise<SaveEnquiryResult> {
  if (mockStorageFailure) {
    throw new Error('Local enquiry journal is unavailable.');
  }

  const supa = !options.isTest ? getSupabaseConfig() : null;
  if (supa) {
    const idempotencyKey = computeIdempotencyKey(input, options.idempotencyKey);
    const now = new Date().toISOString();
    const cutoff = new Date(Date.now() - 86_400_000).toISOString();

    // 1. Check 24-hour idempotency duplicate in Supabase
    const dupRows = await supabaseRest<any[]>(
      supa,
      `mte_enquiries?idempotency_key=eq.${encodeURIComponent(idempotencyKey)}&created_at=gte.${encodeURIComponent(cutoff)}&limit=1`
    );
    if (Array.isArray(dupRows) && dupRows.length > 0) {
      const r = dupRows[0];
      return {
        ok: true,
        referenceNumber: r.id,
        isDuplicate: true,
        serverAccepted: true,
        enquiry: {
          id: r.id,
          idempotencyKey: r.idempotency_key,
          receivedAt: r.received_at,
          customerName: r.customer_name,
          phone: r.phone,
          email: r.email || undefined,
          enquiryType: r.enquiry_type,
          itemTitle: r.item_title || undefined,
          destination: r.destination || undefined,
          travelDate: r.travel_date || undefined,
          duration: r.duration || undefined,
          adults: r.adults,
          children: r.children,
          hotelTier: r.hotel_tier || undefined,
          pickupHub: r.pickup_hub || undefined,
          specialRequests: r.special_requests || undefined,
          status: 'received',
          createdAt: r.created_at,
          updatedAt: r.updated_at
        }
      };
    }

    // 2. Generate reference ID & insert into mte_enquiries
    const datePrefix = now.slice(2, 10).replace(/-/g, '');
    const randomSuffix = randomBytes(4).toString('hex').toUpperCase();
    const referenceNumber = options.explicitId || `MTE-${datePrefix}-${randomSuffix}`;

    const newEnquiry: EnquiryRecord = {
      ...input,
      id: referenceNumber,
      idempotencyKey,
      receivedAt: now,
      status: 'received',
      createdAt: now,
      updatedAt: now
    };

    await supabaseRest(supa, 'mte_enquiries', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({
        id: newEnquiry.id,
        idempotency_key: newEnquiry.idempotencyKey,
        received_at: newEnquiry.receivedAt,
        customer_name: newEnquiry.customerName,
        phone: newEnquiry.phone,
        email: newEnquiry.email || null,
        enquiry_type: newEnquiry.enquiryType,
        item_title: newEnquiry.itemTitle || null,
        destination: newEnquiry.destination || null,
        travel_date: newEnquiry.travelDate || null,
        duration: newEnquiry.duration || null,
        adults: newEnquiry.adults,
        children: newEnquiry.children,
        hotel_tier: newEnquiry.hotelTier || null,
        pickup_hub: newEnquiry.pickupHub || null,
        special_requests: newEnquiry.specialRequests || null,
        status: 'received',
        created_at: now,
        updated_at: now
      })
    });

    // 3. Insert transactional outbox job
    const outboxId = `OUT-${datePrefix}-${randomSuffix}`;
    const templateData = {
      referenceNumber: newEnquiry.id,
      enquiryType: newEnquiry.enquiryType,
      customerName: newEnquiry.customerName,
      phone: newEnquiry.phone,
      email: newEnquiry.email,
      itemTitle: newEnquiry.itemTitle,
      destination: newEnquiry.destination,
      travelDate: newEnquiry.travelDate,
      duration: newEnquiry.duration,
      adults: newEnquiry.adults,
      children: newEnquiry.children,
      hotelTier: newEnquiry.hotelTier,
      pickupHub: newEnquiry.pickupHub,
      specialRequests: newEnquiry.specialRequests,
      receivedAt: now
    };
    const bodyText = generateNotificationEmailText(templateData);
    const bodyHtml = generateNotificationEmailHtml(templateData);
    const recipient = getEnquiryNotifyEmail();
    const subject = `[New Lead ${newEnquiry.id}] ${newEnquiry.itemTitle || newEnquiry.destination || 'Eastern Himalayas Enquiry'} — ${newEnquiry.customerName}`.replace(/[\r\n]+/g, ' ').slice(0, 220);

    const outboxRecord: NotificationOutboxRecord = {
      id: outboxId,
      enquiryId: newEnquiry.id,
      channel: 'email',
      recipient,
      subject,
      bodyText,
      bodyHtml,
      status: 'pending',
      attempts: 0,
      maxAttempts: 3,
      createdAt: now,
      updatedAt: now
    };

    await supabaseRest(supa, 'mte_notification_outbox', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({
        id: outboxRecord.id,
        enquiry_id: outboxRecord.enquiryId,
        channel: 'email',
        recipient: outboxRecord.recipient,
        subject: outboxRecord.subject,
        body_text: outboxRecord.bodyText,
        body_html: outboxRecord.bodyHtml || null,
        status: 'pending',
        attempts: 0,
        max_attempts: 3,
        created_at: now,
        updated_at: now
      })
    });

    // 4. Best-effort immediate Resend dispatch (durable row already stored)
    const dispatchRes = await dispatchSupabaseOutboxRow(supa, outboxRecord);
    outboxRecord.status = dispatchRes.status;
    if (dispatchRes.error) outboxRecord.lastError = dispatchRes.error;

    return {
      ok: true,
      referenceNumber: newEnquiry.id,
      isDuplicate: false,
      serverAccepted: true,
      enquiry: newEnquiry,
      outboxRecord
    };
  }

  if (!options.isTest && (process.env.VERCEL === '1' || process.env.NODE_ENV === 'production')) {
    throw new Error('Production enquiry persistence is not configured; no enquiry was stored.');
  }
  return withMutationLock(async () => {
  const idempotencyKey = computeIdempotencyKey(input, options.idempotencyKey);
  const now = new Date().toISOString();
  const journal = loadJournal();

  // 1. Check for Duplicate (within 24 hours)
  const existing = journal.enquiries.find(
    (e) => e.idempotencyKey === idempotencyKey && Date.now() - new Date(e.createdAt).getTime() < 86_400_000
  );

  if (existing) {
    return {
      ok: true,
      referenceNumber: existing.id,
      isDuplicate: true,
      serverAccepted: true,
      enquiry: existing
    };
  }

  // 2. Generate Reference ID (MTE-YYMMDD-XXXX)
  const datePrefix = now.slice(2, 10).replace(/-/g, '');
  const randomSuffix = randomBytes(4).toString('hex').toUpperCase();
  const referenceNumber = options.explicitId || `MTE-${datePrefix}-${randomSuffix}`;

  const newEnquiry: EnquiryRecord = {
    ...input,
    id: referenceNumber,
    idempotencyKey,
    receivedAt: now,
    status: 'received',
    createdAt: now,
    updatedAt: now
  };

  // 3. Prepare Email Outbox Job
  const outboxId = `OUT-${datePrefix}-${randomSuffix}`;
  const templateData = {
    referenceNumber: newEnquiry.id,
    enquiryType: newEnquiry.enquiryType,
    customerName: newEnquiry.customerName,
    phone: newEnquiry.phone,
    email: newEnquiry.email,
    itemTitle: newEnquiry.itemTitle,
    destination: newEnquiry.destination,
    travelDate: newEnquiry.travelDate,
    duration: newEnquiry.duration,
    adults: newEnquiry.adults,
    children: newEnquiry.children,
    hotelTier: newEnquiry.hotelTier,
    pickupHub: newEnquiry.pickupHub,
    specialRequests: newEnquiry.specialRequests,
    receivedAt: now
  };
  const bodyText = generateNotificationEmailText(templateData);
  const bodyHtml = generateNotificationEmailHtml(templateData);

  const outboxRecord: NotificationOutboxRecord = {
    id: outboxId,
    enquiryId: newEnquiry.id,
    channel: 'email',
    recipient: 'infomytravelexpert4306@gmail.com',
    subject: `[New Lead ${newEnquiry.id}] ${newEnquiry.itemTitle || newEnquiry.destination || 'Eastern Himalayas Enquiry'} — ${newEnquiry.customerName}`.replace(/[\r\n]+/g, ' ').slice(0, 220),
    bodyText,
    bodyHtml,
    status: 'pending',
    attempts: 0,
    maxAttempts: 3,
    createdAt: now,
    updatedAt: now
  };

  // 4. Atomic Save into Ledger
  journal.enquiries.push(newEnquiry);
  journal.outbox.push(outboxRecord);
  saveJournal(journal);

  // Dispatch after the durable ledger write: provider failure must not lose the enquiry.
  const dispatchRes = await dispatchOutboxJob(outboxRecord.id, { isTest: options.isTest });
  outboxRecord.status = dispatchRes.status;
  if (dispatchRes.error) outboxRecord.lastError = dispatchRes.error;

  return {
    ok: true,
    referenceNumber: newEnquiry.id,
    isDuplicate: false,
    serverAccepted: true,
    enquiry: newEnquiry,
    outboxRecord
  };
  });
}

async function dispatchSupabaseOutboxRow(
  supa: { url: string; key: string },
  record: { id: string; recipient: string; subject: string; bodyText: string; bodyHtml?: string; attempts: number }
): Promise<{ success: boolean; status: 'accepted' | 'failed' | 'pending'; error?: string }> {
  const attempts = record.attempts + 1;
  const now = new Date().toISOString();
  const resendKey = process.env.RESEND_API_KEY;

  if (!resendKey) {
    const err = 'Email provider (RESEND_API_KEY) not configured; queued in outbox';
    await supabaseRest(supa, `mte_notification_outbox?id=eq.${encodeURIComponent(record.id)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ status: 'pending', attempts, last_attempt_at: now, last_error: err, updated_at: now })
    }).catch(() => {});
    return { success: true, status: 'pending', error: err };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: getResendFromEmail(),
        to: [record.recipient],
        subject: record.subject,
        text: record.bodyText,
        html: record.bodyHtml
      })
    });
    if (res.ok) {
      await supabaseRest(supa, `mte_notification_outbox?id=eq.${encodeURIComponent(record.id)}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ status: 'accepted', attempts, last_attempt_at: now, last_error: null, updated_at: now })
      }).catch(() => {});
      return { success: true, status: 'accepted' };
    }
    const errText = await res.text().catch(() => '');
    const err = `Resend API rejected (${res.status}): ${errText.slice(0, 200)}`;
    await supabaseRest(supa, `mte_notification_outbox?id=eq.${encodeURIComponent(record.id)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ status: 'failed', attempts, last_attempt_at: now, last_error: err, updated_at: now })
    }).catch(() => {});
    return { success: false, status: 'failed', error: err };
  } catch (e: any) {
    const err = e?.message || 'Network error reaching Resend';
    await supabaseRest(supa, `mte_notification_outbox?id=eq.${encodeURIComponent(record.id)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ status: 'failed', attempts, last_attempt_at: now, last_error: err, updated_at: now })
    }).catch(() => {});
    return { success: false, status: 'failed', error: err };
  }
}

/**
 * Dispatch an individual outbox record via Resend or mock harness
 */
export async function dispatchOutboxJob(
  outboxId: string,
  options: { isTest?: boolean } = {}
): Promise<{ success: boolean; status: 'accepted' | 'failed' | 'pending'; error?: string }> {
  const journal = loadJournal();
  const record = journal.outbox.find((o) => o.id === outboxId);

  if (!record) return { success: false, status: 'failed', error: 'Outbox record not found' };

  record.attempts += 1;
  record.lastAttemptAt = new Date().toISOString();
  record.updatedAt = new Date().toISOString();

  // Test failure simulation check
  if (mockEmailFailure) {
    record.status = 'failed';
    record.lastError = 'Email delivery failed: mock SMTP/API connection timeout';
    saveJournal(journal);
    return { success: false, status: 'failed', error: record.lastError };
  }

  // Isolated test mode: do not send real emails to live operations desk
  if (options.isTest || process.env.NODE_ENV === 'test') {
    record.status = 'accepted';
    saveJournal(journal);
    return { success: true, status: 'accepted' };
  }

  // If live credentials exist (RESEND_API_KEY)
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey && typeof fetch !== 'undefined') {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: getResendFromEmail(),
          to: [getEnquiryNotifyEmail()],
          subject: record.subject,
          text: record.bodyText,
          html: record.bodyHtml
        })
      });

      if (res.ok) {
        record.status = 'accepted';
        saveJournal(journal);
        return { success: true, status: 'accepted' };
      } else {
        const errText = await res.text();
        record.status = 'failed';
        record.lastError = `Resend API rejected: ${errText}`;
        saveJournal(journal);
        return { success: false, status: 'failed', error: record.lastError };
      }
    } catch (err: any) {
      record.status = 'failed';
      record.lastError = err?.message || 'Network error reaching email provider';
      saveJournal(journal);
      return { success: false, status: 'failed', error: record.lastError };
    }
  }

  // Default fallback when email provider keys are not yet configured:
  // Outbox entry remains recorded durably and marked pending for batch worker
  record.status = 'pending';
  record.lastError = 'Email provider (RESEND_API_KEY) not configured; queued in outbox ledger';
  saveJournal(journal);
  return { success: true, status: 'pending' };
}

/**
 * Batch processor for pending/failed notification outbox jobs with retry limits
 */
export async function processPendingOutboxJobs(options: {
  isTest?: boolean;
  limit?: number;
  ignoreBackoff?: boolean;
} = {}): Promise<{ processed: number; succeeded: number; failed: number }> {
  const limit = options.limit || 10;
  const supa = !options.isTest ? getSupabaseConfig() : null;
  if (supa) {
    const rows = await supabaseRest<any[]>(
      supa,
      `mte_notification_outbox?or=(status.eq.pending,and(status.eq.failed,attempts.lt.3))&order=created_at.asc&limit=${limit}`
    );
    let succeeded = 0;
    let failed = 0;
    for (const r of rows || []) {
      const res = await dispatchSupabaseOutboxRow(supa, {
        id: r.id,
        recipient: r.recipient,
        subject: r.subject,
        bodyText: r.body_text,
        bodyHtml: r.body_html || undefined,
        attempts: r.attempts || 0
      });
      if (res.success) succeeded++;
      else failed++;
    }
    return { processed: (rows || []).length, succeeded, failed };
  }

  const journal = loadJournal();
  const now = Date.now();

  // Pick pending jobs or failed jobs with remaining attempts
  const eligibleJobs = journal.outbox
    .filter((o) => {
      if (o.status === 'pending') return true;
      if (o.status === 'failed' && o.attempts < o.maxAttempts) {
        if (options.ignoreBackoff || options.isTest) return true;
        // Exponential backoff: 30s * 2^(attempts-1)
        const lastAttempt = o.lastAttemptAt ? new Date(o.lastAttemptAt).getTime() : 0;
        const backoffMs = 30_000 * Math.pow(2, o.attempts - 1);
        return now - lastAttempt >= backoffMs;
      }
      return false;
    })
    .slice(0, limit);

  let succeeded = 0;
  let failed = 0;

  for (const job of eligibleJobs) {
    const res = await dispatchOutboxJob(job.id, { isTest: options.isTest });
    if (res.success) succeeded++;
    else failed++;
  }

  return { processed: eligibleJobs.length, succeeded, failed };
}

export function resetEnquiryStoreForTesting(): void {
  mockStorageFailure = false;
  mockEmailFailure = false;
  try {
    if (existsSync(JOURNAL_PATH)) {
      writeFileSync(JOURNAL_PATH, JSON.stringify({ enquiries: [], outbox: [] }, null, 2), 'utf-8');
    }
  } catch {}
}

export function getEnquiryById(id: string): EnquiryRecord | null {
  const journal = loadJournal();
  return journal.enquiries.find((e) => e.id === id) || null;
}

export function getOutboxJobs(): NotificationOutboxRecord[] {
  const journal = loadJournal();
  return journal.outbox;
}
