import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import baselineConfigRaw from '../data/cms-config.json';
import {
  CmsConfig,
  DataOverrides,
  DomElementOverride,
  StagedUpload
} from './cmsTypes';

const DRAFT_STORAGE_KEY = 'mte_cms_draft_v1';
const ADMIN_HINT_KEY = 'mte_admin_hint';

const BASELINE_CONFIG = baselineConfigRaw as CmsConfig;

interface DraftBundle {
  config: CmsConfig;
  dataOverrides: DataOverrides;
  stagedUploads: StagedUpload[];
  savedAt?: string;
}

interface PublishResult {
  ok: boolean;
  commitSha?: string;
  commitUrl?: string;
  error?: string;
}

interface CmsContextValue {
  config: CmsConfig;
  dataOverrides: DataOverrides;
  stagedUploads: StagedUpload[];
  isAuthenticated: boolean;
  authChecked: boolean;
  isEditMode: boolean;
  isPreviewMode: boolean;
  hasDraftChanges: boolean;
  setEditMode: (v: boolean) => void;
  setPreviewMode: (v: boolean) => void;
  updateConfig: (updater: (prev: CmsConfig) => CmsConfig) => void;
  updateDomOverride: (route: string, selector: string, patch: Partial<DomElementOverride>) => void;
  updateDataOverride: <K extends keyof DataOverrides>(key: K, value: DataOverrides[K]) => void;
  addStagedUpload: (upload: StagedUpload) => void;
  resolveMediaUrl: (url: string) => string;
  saveDraft: () => void;
  discardDraft: () => void;
  login: (password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  publishToGitHub: (commitMessage?: string) => Promise<PublishResult>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

export function computeDomSelector(el: Element): string {
  const cmsId = el.getAttribute('data-cms-id');
  if (cmsId) return `[data-cms-id="${cmsId}"]`;
  if (el.id && !el.id.startsWith(':')) return `#${CSS.escape(el.id)}`;

  const parts: string[] = [];
  let current: Element | null = el;
  while (current && current !== document.body && parts.length < 6) {
    const tag = current.tagName.toLowerCase();
    const parent: Element | null = current.parentElement;
    if (!parent) break;
    const currentTag = current.tagName;
    const sameTagSiblings = Array.from(parent.children).filter((c) => c.tagName === currentTag);
    if (sameTagSiblings.length > 1) {
      const idx = sameTagSiblings.indexOf(current) + 1;
      parts.unshift(`${tag}:nth-of-type(${idx})`);
    } else {
      parts.unshift(tag);
    }
    if (parent.id && !parent.id.startsWith(':')) {
      parts.unshift(`#${CSS.escape(parent.id)}`);
      break;
    }
    current = parent;
  }
  return parts.join(' > ');
}

function loadDraftFromStorage(): DraftBundle | null {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.config) return parsed as DraftBundle;
  } catch {
    // ignore corrupt draft
  }
  return null;
}

export const CmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  const [config, setConfig] = useState<CmsConfig>(BASELINE_CONFIG);
  const [dataOverrides, setDataOverrides] = useState<DataOverrides>({});
  const [stagedUploads, setStagedUploads] = useState<StagedUpload[]>([]);
  const [hasDraftChanges, setHasDraftChanges] = useState(false);

  // Check admin session only if admin hint is set or user is on /admin
  useEffect(() => {
    const hasHint = (() => {
      try {
        return localStorage.getItem(ADMIN_HINT_KEY) === '1';
      } catch {
        return false;
      }
    })();

    if (!hasHint && !location.pathname.startsWith('/admin')) {
      setAuthChecked(true);
      return;
    }

    let cancelled = false;
    fetch('/api/admin/auth', { credentials: 'same-origin' })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const authed = Boolean(data?.authenticated);
        setIsAuthenticated(authed);
        setAuthChecked(true);
        if (authed) {
          const draft = loadDraftFromStorage();
          if (draft) {
            setConfig(draft.config);
            setDataOverrides(draft.dataOverrides || {});
            setStagedUploads(draft.stagedUploads || []);
            setHasDraftChanges(true);
          }
        } else {
          try {
            localStorage.removeItem(ADMIN_HINT_KEY);
          } catch {
            // ignore
          }
        }
      })
      .catch(() => {
        if (!cancelled) setAuthChecked(true);
      });

    return () => {
      cancelled = true;
    };
  }, [location.pathname]);

  const updateConfig = useCallback((updater: (prev: CmsConfig) => CmsConfig) => {
    setConfig((prev) => updater(prev));
    setHasDraftChanges(true);
  }, []);

  const updateDomOverride = useCallback(
    (route: string, selector: string, patch: Partial<DomElementOverride>) => {
      setConfig((prev) => {
        const routeMap = { ...(prev.domOverrides[route] || {}) };
        const existing = routeMap[selector] || {};
        routeMap[selector] = {
          ...existing,
          ...patch,
          style: { ...(existing.style || {}), ...(patch.style || {}) }
        };
        return {
          ...prev,
          domOverrides: {
            ...prev.domOverrides,
            [route]: routeMap
          }
        };
      });
      setHasDraftChanges(true);
    },
    []
  );

  const updateDataOverride = useCallback(
    <K extends keyof DataOverrides>(key: K, value: DataOverrides[K]) => {
      setDataOverrides((prev) => ({ ...prev, [key]: value }));
      setHasDraftChanges(true);
    },
    []
  );

  const addStagedUpload = useCallback((upload: StagedUpload) => {
    setStagedUploads((prev) => [
      ...prev.filter((u) => u.repoPath !== upload.repoPath),
      upload
    ]);
    setHasDraftChanges(true);
  }, []);

  const resolveMediaUrl = useCallback(
    (url: string): string => {
      if (!url) return url;
      const staged = stagedUploads.find((u) => u.publicUrl === url);
      return staged ? staged.previewDataUrl : url;
    },
    [stagedUploads]
  );

  const saveDraft = useCallback(() => {
    try {
      const bundle: DraftBundle = {
        config,
        dataOverrides,
        stagedUploads,
        savedAt: new Date().toISOString()
      };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(bundle));
    } catch {
      // ignore storage quota errors
    }
  }, [config, dataOverrides, stagedUploads]);

  const discardDraft = useCallback(() => {
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // ignore
    }
    setConfig(BASELINE_CONFIG);
    setDataOverrides({});
    setStagedUploads([]);
    setHasDraftChanges(false);
  }, []);

  const login = useCallback(async (password: string) => {
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ password })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.authenticated) {
        return { ok: false, error: data?.error || 'Login failed.' };
      }
      try {
        localStorage.setItem(ADMIN_HINT_KEY, '1');
      } catch {
        // ignore
      }
      setIsAuthenticated(true);
      setIsEditMode(true);
      setIsPreviewMode(false);
      return { ok: true };
    } catch (err: any) {
      return { ok: false, error: err?.message || 'Network error during login.' };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/admin/auth', { method: 'DELETE', credentials: 'same-origin' });
    } catch {
      // ignore
    }
    try {
      localStorage.removeItem(ADMIN_HINT_KEY);
    } catch {
      // ignore
    }
    setIsAuthenticated(false);
    setIsEditMode(false);
    setIsPreviewMode(false);
  }, []);

  const publishToGitHub = useCallback(
    async (commitMessage?: string): Promise<PublishResult> => {
      const files: Array<{ path: string; content: string; encoding?: 'utf-8' | 'base64' }> = [
        {
          path: 'src/data/cms-config.json',
          content: JSON.stringify(config, null, 2) + '\n',
          encoding: 'utf-8'
        }
      ];

      if (dataOverrides.packages) {
        files.push({
          path: 'src/data/packages.json',
          content: JSON.stringify(dataOverrides.packages, null, 2) + '\n',
          encoding: 'utf-8'
        });
      }
      if (dataOverrides.destinations) {
        files.push({
          path: 'src/data/destinations.json',
          content: JSON.stringify(dataOverrides.destinations, null, 2) + '\n',
          encoding: 'utf-8'
        });
      }
      if (dataOverrides.hotels) {
        files.push({
          path: 'src/data/hotels.json',
          content: JSON.stringify(dataOverrides.hotels, null, 2) + '\n',
          encoding: 'utf-8'
        });
      }
      if (dataOverrides.taxis) {
        files.push({
          path: 'src/data/taxis.json',
          content: JSON.stringify(dataOverrides.taxis, null, 2) + '\n',
          encoding: 'utf-8'
        });
      }
      if (dataOverrides.contact) {
        files.push({
          path: 'src/data/contact.json',
          content: JSON.stringify(dataOverrides.contact, null, 2) + '\n',
          encoding: 'utf-8'
        });
      }

      for (const up of stagedUploads) {
        files.push({
          path: up.repoPath,
          content: up.base64Content,
          encoding: 'base64'
        });
      }

      try {
        const res = await fetch('/api/admin/publish', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ commitMessage, files })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.ok) {
          return { ok: false, error: data?.error || 'Publish failed.' };
        }
        try {
          localStorage.removeItem(DRAFT_STORAGE_KEY);
        } catch {
          // ignore
        }
        setHasDraftChanges(false);
        setStagedUploads([]);
        return {
          ok: true,
          commitSha: data.commitSha,
          commitUrl: data.commitUrl
        };
      } catch (err: any) {
        return { ok: false, error: err?.message || 'Network error while publishing.' };
      }
    },
    [config, dataOverrides, stagedUploads]
  );

  // Runtime Theme & Effects CSS injection (only emits rules when overridden)
  useEffect(() => {
    const styleId = 'mte-cms-runtime-styles';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    const { theme, effects } = config;
    const rules: string[] = [];

    if (theme.bgPrimary) rules.push(`body { background-color: ${theme.bgPrimary} !important; }`);
    if (theme.textPrimary) rules.push(`body { color: ${theme.textPrimary} !important; }`);
    if (theme.fontBody) rules.push(`body { font-family: ${theme.fontBody} !important; }`);
    if (theme.fontDisplay) rules.push(`.font-serif-display { font-family: ${theme.fontDisplay} !important; }`);
    if (theme.fontMono) rules.push(`.font-mono-tech { font-family: ${theme.fontMono} !important; }`);
    if (theme.baseFontSizePx && theme.baseFontSizePx > 0) {
      rules.push(`html { font-size: ${theme.baseFontSizePx}px !important; }`);
    }
    if (theme.accentGold) {
      rules.push(`.text-\\[\\#B88B4A\\] { color: ${theme.accentGold} !important; }`);
      rules.push(`.border-\\[\\#B88B4A\\] { border-color: ${theme.accentGold} !important; }`);
    }
    if (theme.accentVermilion) {
      rules.push(`.cc-btn-vermilion { background-color: ${theme.accentVermilion} !important; }`);
    }
    if (!effects.animationsEnabled) {
      rules.push(`*, *::before, *::after { animation-duration: 0.001ms !important; transition-duration: 0.001ms !important; }`);
    } else if (effects.animationSpeed && effects.animationSpeed !== 1) {
      const mult = (1 / Math.max(0.25, Math.min(3, effects.animationSpeed))).toFixed(2);
      rules.push(`:root { --cms-anim-scale: ${mult}; }`);
    }

    if (rules.length > 0) {
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = styleId;
        document.head.appendChild(styleEl);
      }
      styleEl.textContent = rules.join('\n');
    } else if (styleEl) {
      styleEl.remove();
    }
  }, [config]);

  // Runtime DOM override applier (supports inline edits across all pages)
  useEffect(() => {
    const routeOverrides = {
      ...(config.domOverrides['*'] || {}),
      ...(config.domOverrides[location.pathname] || {})
    };
    const entries = Object.entries(routeOverrides);
    if (entries.length === 0) return;

    const applyAll = () => {
      for (const [selector, ov] of entries) {
        try {
          const el = document.querySelector(selector) as HTMLElement | null;
          if (!el || el.closest('#mte-visual-editor-root')) continue;
          if (typeof ov.text === 'string' && el.textContent !== ov.text) {
            el.textContent = ov.text;
          }
          if (typeof ov.href === 'string' && el instanceof HTMLAnchorElement) {
            el.setAttribute('href', ov.href);
          }
          if (typeof ov.src === 'string') {
            const resolved = resolveMediaUrl(ov.src);
            if (el instanceof HTMLImageElement && el.getAttribute('src') !== resolved) {
              el.src = resolved;
            } else if (el instanceof HTMLVideoElement && el.getAttribute('src') !== resolved) {
              el.src = resolved;
            }
          }
          if (typeof ov.poster === 'string' && el instanceof HTMLVideoElement) {
            el.poster = resolveMediaUrl(ov.poster);
          }
          if (typeof ov.alt === 'string' && el instanceof HTMLImageElement) {
            el.alt = ov.alt;
          }
          if (ov.style) {
            Object.entries(ov.style).forEach(([k, v]) => {
              if (v !== undefined && v !== '') {
                (el.style as any)[k] = v;
              }
            });
          }
        } catch {
          // ignore invalid selectors
        }
      }
    };

    applyAll();
    const timer = window.setTimeout(applyAll, 250);
    const observer = new MutationObserver(() => applyAll());
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [config.domOverrides, location.pathname, resolveMediaUrl]);

  const value = useMemo<CmsContextValue>(
    () => ({
      config,
      dataOverrides,
      stagedUploads,
      isAuthenticated,
      authChecked,
      isEditMode,
      isPreviewMode,
      hasDraftChanges,
      setEditMode: setIsEditMode,
      setPreviewMode: setIsPreviewMode,
      updateConfig,
      updateDomOverride,
      updateDataOverride,
      addStagedUpload,
      resolveMediaUrl,
      saveDraft,
      discardDraft,
      login,
      logout,
      publishToGitHub
    }),
    [
      config,
      dataOverrides,
      stagedUploads,
      isAuthenticated,
      authChecked,
      isEditMode,
      isPreviewMode,
      hasDraftChanges,
      updateConfig,
      updateDomOverride,
      updateDataOverride,
      addStagedUpload,
      resolveMediaUrl,
      saveDraft,
      discardDraft,
      login,
      logout,
      publishToGitHub
    ]
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
};

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) throw new Error('useCms must be used inside CmsProvider');
  return ctx;
}
