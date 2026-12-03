import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  FilePlus,
  Layers,
  LogOut,
  MousePointer,
  Navigation,
  Package,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import { computeDomSelector, useCms } from './CmsContext';
import { CustomPage, CustomSection, CustomSectionTemplate } from './cmsTypes';
import packagesBase from '../data/packages.json';
import destinationsBase from '../data/destinations.json';
import hotelsBase from '../data/hotels.json';
import taxisBase from '../data/taxis.json';
import contactBase from '../data/contact.json';
import { useLocation, useNavigate } from 'react-router-dom';

type EditorTab = 'inspector' | 'sections' | 'theme' | 'effects' | 'nav' | 'data' | 'pages';
type DataCollection = 'packages' | 'destinations' | 'hotels' | 'taxis' | 'contact';

const SECTION_LABELS: Record<string, string> = {
  hero: '01 · Cinema Aperture Hero',
  'emotion-chapters': '02 · Emotion Chapters',
  'region-feature': '03 · Cinematic Region Feature',
  'atlas-map': '04 · Living Atlas Map & Globe',
  'atmosphere-band': '05 · Himalayan Atmosphere Band',
  'partner-stays': '06 · Partner Stays Ledger',
  'mountain-fleet': '07 · Mountain Fleet Showcase',
  manifesto: '08 · Kanchenjunga Manifesto',
  'concierge-invitation': '09 · Concierge & Ground Ops Desk'
};

export const VisualEditorOverlay: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    config,
    dataOverrides,
    isEditMode,
    isPreviewMode,
    hasDraftChanges,
    setEditMode,
    setPreviewMode,
    updateConfig,
    updateDomOverride,
    updateDataOverride,
    addStagedUpload,
    saveDraft,
    discardDraft,
    publishToGitHub,
    logout
  } = useCms();

  const [drawerOpen, setDrawerOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<EditorTab>('inspector');
  const [selectedSelector, setSelectedSelector] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [hoverRect, setHoverRect] = useState<DOMRect | null>(null);
  const [hoverLabel, setHoverLabel] = useState<string>('');

  // Inspector draft fields for selected DOM element
  const [elText, setElText] = useState('');
  const [elHref, setElHref] = useState('');
  const [elSrc, setElSrc] = useState('');
  const [elAlt, setElAlt] = useState('');
  const [elColor, setElColor] = useState('');
  const [elBg, setElBg] = useState('');
  const [elFontSize, setElFontSize] = useState('');
  const [elPadding, setElPadding] = useState('');
  const [elRadius, setElRadius] = useState('');
  const [elAlign, setElAlign] = useState('');

  // Data editor state
  const [dataCol, setDataCol] = useState<DataCollection>('packages');
  const [selectedDataIdx, setSelectedDataIdx] = useState<number>(0);

  // Publish state
  const [commitMsg, setCommitMsg] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{ type: 'ok' | 'err'; text: string; url?: string } | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  // On-page hover & click-to-select listener
  useEffect(() => {
    if (!isEditMode || isPreviewMode) {
      setHoverRect(null);
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target || target.closest('#mte-visual-editor-root')) {
        setHoverRect(null);
        return;
      }
      const rect = target.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) return;
      setHoverRect(rect);
      setHoverLabel(target.tagName.toLowerCase());
    };

    const handleClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target || target.closest('#mte-visual-editor-root')) return;

      e.preventDefault();
      e.stopPropagation();

      const selector = computeDomSelector(target);
      setSelectedSelector(selector);
      setSelectedTag(target.tagName.toLowerCase());
      setActiveTab('inspector');
      setDrawerOpen(true);

      const existing =
        config.domOverrides[location.pathname]?.[selector] ||
        config.domOverrides['*']?.[selector] ||
        {};

      const htmlEl = target as HTMLElement;
      const computed = window.getComputedStyle(htmlEl);
      const hasOnlyText = target.children.length === 0;
      setElText(existing.text ?? (hasOnlyText ? (target.textContent || '').trim() : ''));
      setElHref(
        existing.href ??
          (target instanceof HTMLAnchorElement
            ? target.getAttribute('href') || ''
            : target.closest('a')?.getAttribute('href') || '')
      );
      setElSrc(
        existing.src ??
          (target instanceof HTMLImageElement || target instanceof HTMLVideoElement
            ? target.getAttribute('src') || ''
            : '')
      );
      setElAlt(existing.alt ?? (target instanceof HTMLImageElement ? target.alt || '' : ''));
      setElColor(existing.style?.color || '');
      setElBg(existing.style?.backgroundColor || '');
      setElFontSize(existing.style?.fontSize || computed.fontSize || '');
      setElPadding(existing.style?.padding || '');
      setElRadius(existing.style?.borderRadius || '');
      setElAlign(existing.style?.textAlign || '');
    };

    document.addEventListener('mousemove', handleMouseMove, true);
    document.addEventListener('click', handleClick, true);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove, true);
      document.removeEventListener('click', handleClick, true);
    };
  }, [isEditMode, isPreviewMode, config.domOverrides, location.pathname]);

  const applyElementPatch = (patch: Record<string, any>) => {
    if (!selectedSelector) return;
    updateDomOverride(location.pathname, selectedSelector, patch);
  };

  const handleFileUpload = (file: File, onDone: (publicUrl: string) => void) => {
    const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
      const publicUrl = `/uploads/${safeName}`;
      addStagedUpload({
        repoPath: `public/uploads/${safeName}`,
        publicUrl,
        base64Content: base64,
        previewDataUrl: dataUrl
      });
      onDone(publicUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDraft = () => {
    saveDraft();
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2000);
  };

  const handlePublish = async () => {
    setPublishing(true);
    setStatusBanner(null);
    const res = await publishToGitHub(commitMsg || undefined);
    setPublishing(false);
    if (!res.ok) {
      setStatusBanner({ type: 'err', text: res.error || 'Publish failed.' });
      return;
    }
    setCommitMsg('');
    setStatusBanner({
      type: 'ok',
      text: `Published to GitHub (${res.commitSha?.slice(0, 7)}). Cloudflare Pages is auto-deploying now (~30-60s).`,
      url: res.commitUrl
    });
  };

  // Preview mode: minimal floating pill only
  if (isPreviewMode) {
    return (
      <div id="mte-visual-editor-root" className="fixed bottom-5 right-5 z-[9999]">
        <button
          type="button"
          onClick={() => {
            setPreviewMode(false);
            setEditMode(true);
          }}
          className="px-4 py-2.5 rounded-full bg-[#0E1318] border border-[#B88B4A] text-[#F4F0E8] shadow-2xl font-mono-tech text-xs uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer hover:bg-[#162620]"
        >
          <EyeOff className="w-3.5 h-3.5 text-[#B88B4A]" />
          <span>Exit Preview · Resume Editing</span>
        </button>
      </div>
    );
  }

  const packagesList = (dataOverrides.packages ?? packagesBase) as any[];
  const destinationsList = (dataOverrides.destinations ?? destinationsBase) as any[];
  const hotelsList = (dataOverrides.hotels ?? hotelsBase) as any[];
  const taxisList = (dataOverrides.taxis ?? taxisBase) as any[];
  const contactObj = (dataOverrides.contact ?? contactBase) as Record<string, any>;

  const activeList =
    dataCol === 'packages'
      ? packagesList
      : dataCol === 'destinations'
        ? destinationsList
        : dataCol === 'hotels'
          ? hotelsList
          : taxisList;

  const currentItem = activeList[selectedDataIdx] || activeList[0];

  const moveHomeSection = (idx: number, dir: -1 | 1) => {
    const order = [...config.homeSections.order];
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= order.length) return;
    [order[idx], order[nextIdx]] = [order[nextIdx], order[idx]];
    updateConfig((prev) => ({
      ...prev,
      homeSections: { ...prev.homeSections, order }
    }));
  };

  const toggleSectionHidden = (id: string) => {
    updateConfig((prev) => {
      const hidden = prev.homeSections.hidden.includes(id)
        ? prev.homeSections.hidden.filter((h) => h !== id)
        : [...prev.homeSections.hidden, id];
      return { ...prev, homeSections: { ...prev.homeSections, hidden } };
    });
  };

  const addCustomHomeSection = (template: CustomSectionTemplate) => {
    const newSec: CustomSection = {
      id: `custom-${Date.now()}`,
      template,
      eyebrow: 'New Section',
      heading: 'Himalayan Bespoke Chapter',
      body: 'Click to customize this section text, layout, colors, and media.',
      backgroundColor: '#F4F0E8',
      textColor: '#162620',
      alignment: 'left',
      insertAfter: 'emotion-chapters'
    };
    updateConfig((prev) => ({
      ...prev,
      homeSections: {
        ...prev.homeSections,
        customSections: [...prev.homeSections.customSections, newSec]
      }
    }));
  };

  const addCustomPage = () => {
    const slug = `journey-${Date.now().toString().slice(-4)}`;
    const newPage: CustomPage = {
      id: `page-${Date.now()}`,
      slug,
      title: 'New Custom Page',
      description: 'Custom page created in MyTravelExpert Visual Studio.',
      sections: [
        {
          id: `sec-${Date.now()}`,
          template: 'editorial-banner',
          eyebrow: 'Custom Route',
          heading: 'New Custom Page',
          body: 'Edit this page in the Visual Editor.',
          backgroundColor: '#F4F0E8',
          textColor: '#162620',
          alignment: 'center'
        }
      ]
    };
    updateConfig((prev) => ({
      ...prev,
      customPages: [...prev.customPages, newPage]
    }));
  };

  return (
    <div id="mte-visual-editor-root">
      {/* Hover highlight overlay */}
      {isEditMode && hoverRect && (
        <div
          className="fixed pointer-events-none z-[9990] border-2 border-[#B88B4A] bg-[#B88B4A]/10 transition-all duration-75"
          style={{
            top: hoverRect.top,
            left: hoverRect.left,
            width: hoverRect.width,
            height: hoverRect.height
          }}
        >
          <span className="absolute -top-5 left-0 px-1.5 py-0.5 bg-[#B88B4A] text-[#0E1318] font-mono-tech text-[10px] uppercase font-bold rounded-t">
            {hoverLabel}
          </span>
        </div>
      )}

      {/* Top Studio Bar */}
      <div className="fixed top-0 inset-x-0 h-12 z-[9995] bg-[#0E1318]/95 backdrop-blur-md border-b border-[#B88B4A]/40 text-[#F4F0E8] px-3 sm:px-5 flex flex-nowrap overflow-x-auto items-center justify-between gap-2 shadow-xl">
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#B88B4A] font-semibold">
            MTE Studio
          </span>
          <button
            type="button"
            onClick={() => setEditMode(!isEditMode)}
            className={`px-3 py-1 rounded-full text-xs font-mono-tech uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer transition ${
              isEditMode
                ? 'bg-[#B88B4A] text-[#0E1318] font-semibold'
                : 'border border-[#F4F0E8]/25 text-[#F4F0E8]'
            }`}
          >
            <MousePointer className="w-3.5 h-3.5" />
            <span>{isEditMode ? 'Editing On' : 'Click-to-Edit Off'}</span>
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode(true)}
            className="px-3 py-1 rounded-full border border-[#F4F0E8]/25 hover:border-[#B88B4A] text-xs font-mono-tech uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>
          <button
            type="button"
            onClick={() => setDrawerOpen(!drawerOpen)}
            className="px-3 py-1 rounded-full border border-[#F4F0E8]/25 hover:border-[#B88B4A] text-xs font-mono-tech uppercase tracking-wider cursor-pointer"
          >
            {drawerOpen ? 'Hide Panel' : 'Open Panel'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          {hasDraftChanges && (
            <span className="font-mono-tech text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#B88B4A]/20 text-[#E9D7B7] border border-[#B88B4A]/40">
              Unsaved Changes
            </span>
          )}
          <button
            type="button"
            onClick={handleSaveDraft}
            className="px-3 py-1 rounded-full border border-[#F4F0E8]/25 hover:border-[#B88B4A] text-xs font-mono-tech uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
          >
            {savedToast ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Save className="w-3.5 h-3.5" />}
            <span>{savedToast ? 'Saved' : 'Save Draft'}</span>
          </button>
          <button
            type="button"
            onClick={discardDraft}
            title="Discard all unpublished draft changes"
            className="px-2.5 py-1 rounded-full border border-[#F4F0E8]/20 hover:border-[#C85A32] text-xs font-mono-tech uppercase tracking-wider inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Discard</span>
          </button>
          <button
            type="button"
            onClick={handlePublish}
            disabled={publishing}
            className="px-4 py-1 rounded-full bg-[#C85A32] hover:bg-[#b54e29] disabled:opacity-60 text-[#F4F0E8] text-xs font-mono-tech uppercase tracking-wider font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{publishing ? 'Publishing…' : 'Publish to GitHub'}</span>
          </button>
          <button
            type="button"
            onClick={() => logout()}
            title="Sign out"
            className="p-1.5 rounded-full border border-[#F4F0E8]/20 hover:border-[#C85A32] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Publish status banner */}
      {statusBanner && (
        <div
          className={`fixed top-12 right-4 z-[9996] max-w-md p-3.5 rounded-2xl border shadow-2xl text-xs flex items-start justify-between gap-3 ${
            statusBanner.type === 'ok'
              ? 'bg-[#10221B] border-emerald-500/40 text-emerald-100'
              : 'bg-[#2A1412] border-[#C85A32]/60 text-[#F4F0E8]'
          }`}
        >
          <div className="space-y-1">
            <p>{statusBanner.text}</p>
            {statusBanner.url && (
              <a
                href={statusBanner.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-[#B88B4A] font-mono-tech"
              >
                View Commit on GitHub →
              </a>
            )}
          </div>
          <button type="button" onClick={() => setStatusBanner(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Right Inspector Drawer */}
      {drawerOpen && (
        <aside className="fixed top-12 right-0 bottom-0 w-full sm:w-[390px] z-[9994] bg-[#0E1318]/97 backdrop-blur-xl border-l border-[#B88B4A]/30 text-[#F4F0E8] flex flex-col shadow-2xl">
          {/* Tabs */}
          <div className="grid grid-cols-7 border-b border-[#F4F0E8]/12 text-[10px] font-mono-tech uppercase">
            {(
              [
                ['inspector', 'Edit', MousePointer],
                ['sections', 'Sect', Layers],
                ['theme', 'Theme', Palette],
                ['effects', 'FX', Sparkles],
                ['nav', 'Nav', Navigation],
                ['data', 'Data', Package],
                ['pages', 'Pages', FilePlus]
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`py-2.5 flex flex-col items-center gap-1 cursor-pointer border-b-2 transition ${
                  activeTab === id
                    ? 'border-[#B88B4A] text-[#B88B4A] bg-[#B88B4A]/10'
                    : 'border-transparent text-[#F4F0E8]/65 hover:text-[#F4F0E8]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs">
            {/* TAB: INSPECTOR */}
            {activeTab === 'inspector' && (
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-[#16202A] border border-[#F4F0E8]/12">
                  <div className="font-mono-tech text-[10px] uppercase text-[#B88B4A]">
                    Selected Element ({location.pathname})
                  </div>
                  <div className="mt-1 font-mono-tech text-[11px] text-[#F4F0E8]/80 break-all">
                    {selectedSelector
                      ? `<${selectedTag}> ${selectedSelector}`
                      : 'Click any heading, paragraph, button, link, image, or video on the page to edit it.'}
                  </div>
                </div>

                {selectedSelector && (
                  <>
                    <div className="space-y-1.5">
                      <label className="font-mono-tech text-[10px] uppercase text-[#F4F0E8]/70">
                        Text / Heading / Description
                      </label>
                      <textarea
                        rows={3}
                        value={elText}
                        onChange={(e) => {
                          setElText(e.target.value);
                          applyElementPatch({ text: e.target.value });
                        }}
                        className="w-full p-2.5 rounded-xl bg-[#131B22] border border-[#F4F0E8]/20 text-[#F4F0E8]"
                      />
                    </div>

                    {(selectedTag === 'a' || elHref) && (
                      <div className="space-y-1.5">
                        <label className="font-mono-tech text-[10px] uppercase text-[#F4F0E8]/70">
                          Link URL / Path
                        </label>
                        <input
                          type="text"
                          value={elHref}
                          onChange={(e) => {
                            setElHref(e.target.value);
                            applyElementPatch({ href: e.target.value });
                          }}
                          className="w-full p-2 rounded-xl bg-[#131B22] border border-[#F4F0E8]/20 text-[#F4F0E8]"
                        />
                      </div>
                    )}

                    {(selectedTag === 'img' || selectedTag === 'video') && (
                      <div className="space-y-2 p-3 rounded-xl bg-[#131B22] border border-[#F4F0E8]/15">
                        <label className="font-mono-tech text-[10px] uppercase text-[#B88B4A]">
                          Media Source ({selectedTag.toUpperCase()})
                        </label>
                        <input
                          type="text"
                          value={elSrc}
                          onChange={(e) => {
                            setElSrc(e.target.value);
                            applyElementPatch({ src: e.target.value });
                          }}
                          placeholder="/images/... or https://..."
                          className="w-full p-2 rounded-lg bg-[#0E1318] border border-[#F4F0E8]/20 text-[#F4F0E8]"
                        />
                        <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#B88B4A] text-[#0E1318] font-mono-tech text-[10px] uppercase font-semibold cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Replacement File</span>
                          <input
                            type="file"
                            accept="image/*,video/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              handleFileUpload(f, (publicUrl) => {
                                setElSrc(publicUrl);
                                applyElementPatch({ src: publicUrl });
                              });
                            }}
                          />
                        </label>
                        {selectedTag === 'img' && (
                          <input
                            type="text"
                            value={elAlt}
                            onChange={(e) => {
                              setElAlt(e.target.value);
                              applyElementPatch({ alt: e.target.value });
                            }}
                            placeholder="Image alt description"
                            className="w-full p-2 rounded-lg bg-[#0E1318] border border-[#F4F0E8]/20 text-[#F4F0E8]"
                          />
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#F4F0E8]/12">
                      <div>
                        <label className="font-mono-tech text-[10px] uppercase text-[#F4F0E8]/70">
                          Text Color
                        </label>
                        <input
                          type="text"
                          placeholder="#F4F0E8"
                          value={elColor}
                          onChange={(e) => {
                            setElColor(e.target.value);
                            applyElementPatch({ style: { color: e.target.value } });
                          }}
                          className="w-full mt-1 p-2 rounded-lg bg-[#131B22] border border-[#F4F0E8]/20"
                        />
                      </div>
                      <div>
                        <label className="font-mono-tech text-[10px] uppercase text-[#F4F0E8]/70">
                          Background
                        </label>
                        <input
                          type="text"
                          placeholder="#0E1318"
                          value={elBg}
                          onChange={(e) => {
                            setElBg(e.target.value);
                            applyElementPatch({ style: { backgroundColor: e.target.value } });
                          }}
                          className="w-full mt-1 p-2 rounded-lg bg-[#131B22] border border-[#F4F0E8]/20"
                        />
                      </div>
                      <div>
                        <label className="font-mono-tech text-[10px] uppercase text-[#F4F0E8]/70">
                          Font Size
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. 24px"
                          value={elFontSize}
                          onChange={(e) => {
                            setElFontSize(e.target.value);
                            applyElementPatch({ style: { fontSize: e.target.value } });
                          }}
                          className="w-full mt-1 p-2 rounded-lg bg-[#131B22] border border-[#F4F0E8]/20"
                        />
                      </div>
                      <div>
                        <label className="font-mono-tech text-[10px] uppercase text-[#F4F0E8]/70">
                          Padding
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. 16px"
                          value={elPadding}
                          onChange={(e) => {
                            setElPadding(e.target.value);
                            applyElementPatch({ style: { padding: e.target.value } });
                          }}
                          className="w-full mt-1 p-2 rounded-lg bg-[#131B22] border border-[#F4F0E8]/20"
                        />
                      </div>
                      <div>
                        <label className="font-mono-tech text-[10px] uppercase text-[#F4F0E8]/70">
                          Border Radius
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. 16px"
                          value={elRadius}
                          onChange={(e) => {
                            setElRadius(e.target.value);
                            applyElementPatch({ style: { borderRadius: e.target.value } });
                          }}
                          className="w-full mt-1 p-2 rounded-lg bg-[#131B22] border border-[#F4F0E8]/20"
                        />
                      </div>
                      <div>
                        <label className="font-mono-tech text-[10px] uppercase text-[#F4F0E8]/70">
                          Text Align
                        </label>
                        <select
                          value={elAlign}
                          onChange={(e) => {
                            setElAlign(e.target.value);
                            applyElementPatch({ style: { textAlign: e.target.value } });
                          }}
                          className="w-full mt-1 p-2 rounded-lg bg-[#131B22] border border-[#F4F0E8]/20"
                        >
                          <option value="">Default</option>
                          <option value="left">Left</option>
                          <option value="center">Center</option>
                          <option value="right">Right</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* TAB: SECTIONS */}
            {activeTab === 'sections' && (
              <div className="space-y-4">
                <div className="font-mono-tech text-[10px] uppercase text-[#B88B4A]">
                  Homepage Sections (Reorder or Toggle)
                </div>
                <div className="space-y-2">
                  {config.homeSections.order.map((secId, idx) => {
                    const isHidden = config.homeSections.hidden.includes(secId);
                    return (
                      <div
                        key={secId}
                        className="p-2.5 rounded-xl bg-[#131B22] border border-[#F4F0E8]/15 flex items-center justify-between gap-2"
                      >
                        <span className={isHidden ? 'line-through opacity-50' : ''}>
                          {SECTION_LABELS[secId] || secId}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveHomeSection(idx, -1)}
                            className="p-1 rounded hover:bg-white/10 cursor-pointer"
                            title="Move Up"
                          >
                            <ChevronUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveHomeSection(idx, 1)}
                            className="p-1 rounded hover:bg-white/10 cursor-pointer"
                            title="Move Down"
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSectionHidden(secId)}
                            className="p-1 rounded hover:bg-white/10 cursor-pointer"
                            title={isHidden ? 'Show Section' : 'Hide Section'}
                          >
                            {isHidden ? <EyeOff className="w-3.5 h-3.5 text-[#C85A32]" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-[#F4F0E8]/12 space-y-2">
                  <div className="font-mono-tech text-[10px] uppercase text-[#B88B4A]">
                    Add Custom Section to Homepage
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        ['editorial-banner', 'Editorial Banner'],
                        ['split-media', 'Text + Media Split'],
                        ['cards-grid', '3-Column Cards'],
                        ['cta-band', 'CTA Band']
                      ] as const
                    ).map(([tpl, lbl]) => (
                      <button
                        key={tpl}
                        type="button"
                        onClick={() => addCustomHomeSection(tpl)}
                        className="p-2 rounded-xl bg-[#16202A] border border-[#B88B4A]/30 hover:border-[#B88B4A] text-left inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 text-[#B88B4A]" />
                        <span>{lbl}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {config.homeSections.customSections.map((cs, i) => (
                  <div key={cs.id} className="p-3 rounded-xl bg-[#131B22] border border-[#B88B4A]/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tech text-[10px] uppercase text-[#B88B4A]">
                        Custom: {cs.template}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateConfig((prev) => ({
                            ...prev,
                            homeSections: {
                              ...prev.homeSections,
                              customSections: prev.homeSections.customSections.filter((x) => x.id !== cs.id)
                            }
                          }))
                        }
                        className="text-[#C85A32] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={cs.heading}
                      onChange={(e) =>
                        updateConfig((prev) => {
                          const next = [...prev.homeSections.customSections];
                          next[i] = { ...next[i], heading: e.target.value };
                          return { ...prev, homeSections: { ...prev.homeSections, customSections: next } };
                        })
                      }
                      className="w-full p-2 rounded bg-[#0E1318] border border-[#F4F0E8]/20"
                      placeholder="Heading"
                    />
                    <textarea
                      rows={2}
                      value={cs.body}
                      onChange={(e) =>
                        updateConfig((prev) => {
                          const next = [...prev.homeSections.customSections];
                          next[i] = { ...next[i], body: e.target.value };
                          return { ...prev, homeSections: { ...prev.homeSections, customSections: next } };
                        })
                      }
                      className="w-full p-2 rounded bg-[#0E1318] border border-[#F4F0E8]/20"
                      placeholder="Body text"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* TAB: THEME */}
            {activeTab === 'theme' && (
              <div className="space-y-3">
                <div className="font-mono-tech text-[10px] uppercase text-[#B88B4A]">
                  Global Colours &amp; Typography
                </div>
                {(
                  [
                    ['bgPrimary', 'Primary Background (#F4F0E8)'],
                    ['textPrimary', 'Primary Text (#162620)'],
                    ['accentGold', 'Gold Accent (#B88B4A)'],
                    ['accentVermilion', 'Vermilion CTA (#C85A32)'],
                    ['fontDisplay', 'Display Font Stack'],
                    ['fontBody', 'Body Font Stack']
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="space-y-1">
                    <label className="font-mono-tech text-[10px] uppercase text-[#F4F0E8]/70">
                      {label}
                    </label>
                    <input
                      type="text"
                      value={(config.theme as any)[key] || ''}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, [key]: e.target.value }
                        }))
                      }
                      placeholder="Default"
                      className="w-full p-2 rounded-lg bg-[#131B22] border border-[#F4F0E8]/20"
                    />
                  </div>
                ))}
                <div className="space-y-1">
                  <label className="font-mono-tech text-[10px] uppercase text-[#F4F0E8]/70">
                    Base Font Size (px, 0 = default)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={24}
                    value={config.theme.baseFontSizePx || 0}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        theme: { ...prev.theme, baseFontSizePx: Number(e.target.value) || 0 }
                      }))
                    }
                    className="w-full p-2 rounded-lg bg-[#131B22] border border-[#F4F0E8]/20"
                  />
                </div>
              </div>
            )}

            {/* TAB: EFFECTS */}
            {activeTab === 'effects' && (
              <div className="space-y-3">
                <div className="font-mono-tech text-[10px] uppercase text-[#B88B4A]">
                  Cinematic Animations &amp; Effects
                </div>
                {(
                  [
                    ['animationsEnabled', 'Enable Cinematic Animations'],
                    ['revealEnabled', 'Scroll Reveal Transitions'],
                    ['ambientCursorEnabled', 'Ambient Desktop Cursor'],
                    ['elevationRibbonEnabled', 'Elevation Ribbon']
                  ] as const
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#131B22] border border-[#F4F0E8]/15 cursor-pointer"
                  >
                    <span>{label}</span>
                    <input
                      type="checkbox"
                      checked={Boolean(config.effects[key])}
                      onChange={(e) =>
                        updateConfig((prev) => ({
                          ...prev,
                          effects: { ...prev.effects, [key]: e.target.checked }
                        }))
                      }
                    />
                  </label>
                ))}
                <div className="p-3 rounded-xl bg-[#131B22] border border-[#F4F0E8]/15 space-y-2">
                  <div className="flex justify-between">
                    <span>Animation Speed</span>
                    <span className="font-mono-tech text-[#B88B4A]">{config.effects.animationSpeed}x</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={1.5}
                    step={0.1}
                    value={config.effects.animationSpeed}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        effects: { ...prev.effects, animationSpeed: Number(e.target.value) }
                      }))
                    }
                    className="w-full"
                  />
                </div>
              </div>
            )}

            {/* TAB: NAV */}
            {activeTab === 'nav' && (
              <div className="space-y-3">
                <div className="font-mono-tech text-[10px] uppercase text-[#B88B4A]">
                  Navigation &amp; Footer Overrides
                </div>
                <div className="space-y-1">
                  <label className="font-mono-tech text-[10px] uppercase text-[#F4F0E8]/70">
                    Top CTA Button Label
                  </label>
                  <input
                    type="text"
                    value={config.navigation.ctaLabel}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        navigation: { ...prev.navigation, ctaLabel: e.target.value }
                      }))
                    }
                    placeholder="Default"
                    className="w-full p-2 rounded-lg bg-[#131B22] border border-[#F4F0E8]/20"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-mono-tech text-[10px] uppercase text-[#F4F0E8]/70">
                    Footer Tagline
                  </label>
                  <textarea
                    rows={2}
                    value={config.navigation.footerTagline}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        navigation: { ...prev.navigation, footerTagline: e.target.value }
                      }))
                    }
                    placeholder="Default"
                    className="w-full p-2 rounded-lg bg-[#131B22] border border-[#F4F0E8]/20"
                  />
                </div>
              </div>
            )}

            {/* TAB: DATA (Packages, Destinations, Hotels, Taxis, Contact) */}
            {activeTab === 'data' && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {(['packages', 'destinations', 'hotels', 'taxis', 'contact'] as const).map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => {
                        setDataCol(col);
                        setSelectedDataIdx(0);
                      }}
                      className={`px-2.5 py-1 rounded-full font-mono-tech text-[10px] uppercase cursor-pointer ${
                        dataCol === col ? 'bg-[#B88B4A] text-[#0E1318] font-semibold' : 'bg-[#131B22] border border-[#F4F0E8]/15'
                      }`}
                    >
                      {col}
                    </button>
                  ))}
                </div>

                {dataCol === 'contact' ? (
                  <div className="space-y-2.5">
                    {(['phone_display', 'whatsapp_number', 'email', 'address'] as const).map((k) => (
                      <div key={k} className="space-y-1">
                        <label className="font-mono-tech text-[10px] uppercase text-[#F4F0E8]/70">{k}</label>
                        <input
                          type="text"
                          value={contactObj[k] || ''}
                          onChange={(e) =>
                            updateDataOverride('contact', { ...contactObj, [k]: e.target.value })
                          }
                          className="w-full p-2 rounded-lg bg-[#131B22] border border-[#F4F0E8]/20"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <>
                    <select
                      value={selectedDataIdx}
                      onChange={(e) => setSelectedDataIdx(Number(e.target.value))}
                      className="w-full p-2 rounded-lg bg-[#131B22] border border-[#F4F0E8]/20"
                    >
                      {activeList.map((item, idx) => (
                        <option key={idx} value={idx}>
                          {item.name || item.title || item.slug || `Item ${idx + 1}`}
                        </option>
                      ))}
                    </select>

                    {currentItem && (
                      <div className="space-y-2.5 p-3 rounded-xl bg-[#131B22] border border-[#F4F0E8]/15">
                        {(['name', 'duration', 'price_current', 'price_original', 'altitude', 'best_time', 'image', 'overview'] as const).map(
                          (field) =>
                            field in currentItem && (
                              <div key={field} className="space-y-1">
                                <label className="font-mono-tech text-[10px] uppercase text-[#F4F0E8]/70">
                                  {field}
                                </label>
                                {field === 'overview' ? (
                                  <textarea
                                    rows={3}
                                    value={currentItem[field] || ''}
                                    onChange={(e) => {
                                      const next = [...activeList];
                                      next[selectedDataIdx] = { ...currentItem, [field]: e.target.value };
                                      updateDataOverride(dataCol, next);
                                    }}
                                    className="w-full p-2 rounded-lg bg-[#0E1318] border border-[#F4F0E8]/20"
                                  />
                                ) : (
                                  <input
                                    type="text"
                                    value={currentItem[field] ?? ''}
                                    onChange={(e) => {
                                      const next = [...activeList];
                                      next[selectedDataIdx] = { ...currentItem, [field]: e.target.value };
                                      updateDataOverride(dataCol, next);
                                    }}
                                    className="w-full p-2 rounded-lg bg-[#0E1318] border border-[#F4F0E8]/20"
                                  />
                                )}
                              </div>
                            )
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* TAB: PAGES */}
            {activeTab === 'pages' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[10px] uppercase text-[#B88B4A]">
                    Custom Pages
                  </span>
                  <button
                    type="button"
                    onClick={addCustomPage}
                    className="px-2.5 py-1 rounded-full bg-[#B88B4A] text-[#0E1318] font-mono-tech text-[10px] uppercase font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>New Page</span>
                  </button>
                </div>

                {config.customPages.length === 0 ? (
                  <p className="text-[#F4F0E8]/60">
                    No custom pages yet. Click "New Page" to create a dynamic route.
                  </p>
                ) : (
                  config.customPages.map((pg, idx) => (
                    <div key={pg.id} className="p-3 rounded-xl bg-[#131B22] border border-[#F4F0E8]/15 space-y-2">
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => navigate(`/${pg.slug}`)}
                          className="font-mono-tech text-[11px] text-[#B88B4A] underline cursor-pointer"
                        >
                          /{pg.slug}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateConfig((prev) => ({
                              ...prev,
                              customPages: prev.customPages.filter((p) => p.id !== pg.id)
                            }))
                          }
                          className="text-[#C85A32] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={pg.title}
                        onChange={(e) =>
                          updateConfig((prev) => {
                            const next = [...prev.customPages];
                            next[idx] = { ...next[idx], title: e.target.value };
                            return { ...prev, customPages: next };
                          })
                        }
                        className="w-full p-2 rounded bg-[#0E1318] border border-[#F4F0E8]/20"
                        placeholder="Page Title"
                      />
                      <input
                        type="text"
                        value={pg.slug}
                        onChange={(e) =>
                          updateConfig((prev) => {
                            const next = [...prev.customPages];
                            next[idx] = { ...next[idx], slug: e.target.value.replace(/[^a-z0-9-/]/gi, '') };
                            return { ...prev, customPages: next };
                          })
                        }
                        className="w-full p-2 rounded bg-[#0E1318] border border-[#F4F0E8]/20"
                        placeholder="slug"
                      />
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Commit Message input at bottom of drawer */}
            <div className="pt-3 border-t border-[#F4F0E8]/12 space-y-1.5">
              <label className="font-mono-tech text-[10px] uppercase text-[#F4F0E8]/70">
                GitHub Commit Message (optional)
              </label>
              <input
                type="text"
                value={commitMsg}
                onChange={(e) => setCommitMsg(e.target.value)}
                placeholder="cms(live): update homepage & pricing"
                className="w-full p-2 rounded-lg bg-[#131B22] border border-[#F4F0E8]/20 text-[#F4F0E8]"
              />
            </div>
          </div>
        </aside>
      )}
    </div>
  );
};
