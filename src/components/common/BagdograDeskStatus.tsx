import React, { useEffect, useState } from 'react';
import { COMPANY_INFO } from '../../data/businessData';

/**
 * Bagdogra Desk Status — live open/closed indicator for the operations desk.
 *
 * Derives the current weekday + wall-clock time in Asia/Kolkata (the desk's
 * own timezone, same as LiveIstClock) and compares against the published
 * operating hours (Mon–Sat 8:00 AM – 8:00 PM, Sunday closed —
 * src/data/contact.json). Recomputes every 30s so the pill flips state on
 * its own at opening/closing time. Purely informational; the pulsing dot
 * uses motion-safe so prefers-reduced-motion renders it static.
 */

interface DeskWindow {
  openMinutes: number; // minutes after midnight IST
  closeMinutes: number;
  label: string;
}

const parseHour = (raw: string, fallback: number): number => {
  const m = raw.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
  if (!m) return fallback;
  let h = parseInt(m[1], 10) % 12;
  if (m[3].toUpperCase() === 'PM') h += 12;
  return h * 60 + (m[2] ? parseInt(m[2], 10) : 0);
};

const deskWindow = (): DeskWindow => {
  const monSat = COMPANY_INFO.operating_hours.mon_sat || '';
  const parts = monSat.split('-').map((s) => s.trim());
  return {
    openMinutes: parseHour(parts[0] || '8:00 AM', 8 * 60),
    closeMinutes: parseHour(parts[1] || '8:00 PM', 20 * 60),
    label: monSat || '8:00 AM - 8:00 PM'
  };
};

const istNow = (): { weekday: string; minutes: number; hour12: string } => {
  const now = new Date();
  const weekday = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short' }).format(now);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).formatToParts(now);
  const hour = parseInt(parts.find((p) => p.type === 'hour')?.value || '0', 10);
  const minute = parseInt(parts.find((p) => p.type === 'minute')?.value || '0', 10);
  const dayPeriod = (parts.find((p) => p.type === 'dayPeriod')?.value || 'AM').toUpperCase();
  let h24 = hour % 12;
  if (dayPeriod === 'PM') h24 += 12;
  return { weekday, minutes: h24 * 60 + minute, hour12: `${hour}:${minute.toString().padStart(2, '0')} ${dayPeriod}` };
};

export const BagdograDeskStatus: React.FC = () => {
  const [status, setStatus] = useState<{ open: boolean; text: string; label: string } | null>(null);

  useEffect(() => {
    const compute = () => {
      const { weekday, minutes, hour12 } = istNow();
      const win = deskWindow();
      const isSunday = weekday === 'Sun';
      const open = !isSunday && minutes >= win.openMinutes && minutes < win.closeMinutes;
      let text: string;
      if (open) {
        const closeH = Math.floor(win.closeMinutes / 60);
        const closeM = win.closeMinutes % 60;
        text = `Desk open now · closes ${closeH > 12 ? closeH - 12 : closeH}:${closeM.toString().padStart(2, '0')} ${closeH >= 12 ? 'PM' : 'AM'} IST`;
      } else if (isSunday) {
        text = `Desk closed Sundays · opens Mon 8:00 AM IST`;
      } else if (minutes < win.openMinutes) {
        text = `Desk opens 8:00 AM IST · now ${hour12} IST`;
      } else {
        text = `Desk opens tomorrow 8:00 AM IST · now ${hour12} IST`;
      }
      setStatus({ open, text, label: win.label });
    };
    compute();
    const id = window.setInterval(compute, 30_000);
    return () => window.clearInterval(id);
  }, []);

  if (!status) return null;

  return (
    <span
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-mono-tech select-none ${
        status.open
          ? 'bg-[#162620]/80 border-[#7FA36B]/45 text-[#CFE3B8]'
          : 'bg-[#162620]/80 border-[#C85A32]/45 text-[#E9B7A0]'
      }`}
      role="status"
      aria-label={`Bagdogra desk status: ${status.text}`}
      title={`Operating hours ${status.label} IST`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full shrink-0 ${status.open ? 'bg-[#8FBF77] motion-safe:animate-pulse' : 'bg-[#C85A32]'}`}
        aria-hidden="true"
      />
      <span className="uppercase text-[10px] tracking-wider font-semibold">
        {status.open ? 'Desk Open' : 'Desk Closed'}
      </span>
      <span className="normal-case tracking-normal opacity-80 hidden sm:inline">{status.text.replace(/ IST$/, '')}</span>
    </span>
  );
};
