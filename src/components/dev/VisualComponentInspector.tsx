import React, { useState, useEffect, useRef } from 'react';
import {
  MousePointer,
  Type,
  Sparkles,
  X,
  Check,
  Copy,
  Send,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Layers,
  Eye,
  RefreshCw,
  Sliders,
  Wand2
} from 'lucide-react';

interface ElementMetadata {
  tagName: string;
  id?: string;
  className?: string;
  friendlyName: string;
  sourceGuess: string;
  textSnippet?: string;
  rect: DOMRect;
  domElement: HTMLElement;
}

interface LiveTextEdit {
  selector: string;
  component: string;
  originalText: string;
  newText: string;
}

export const VisualComponentInspector: React.FC = () => {
  // Mode controls
  const [isInspectorActive, setIsInspectorActive] = useState<boolean>(false);
  const [isLiveTextEditActive, setIsLiveTextEditActive] = useState<boolean>(false);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [showHelpGuide, setShowHelpGuide] = useState<boolean>(false);

  // Inspector element state
  const [hoveredData, setHoveredData] = useState<ElementMetadata | null>(null);
  const [selectedData, setSelectedData] = useState<ElementMetadata | null>(null);
  const [instructionText, setInstructionText] = useState<string>('');
  const [inPlaceTextDraft, setInPlaceTextDraft] = useState<string>('');
  const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);
  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'submitting' | 'submitted' | 'error'>('idle');

  // Live text edit tracking
  const [liveEdits, setLiveEdits] = useState<Record<string, LiveTextEdit>>({});
  const [savedLiveEditsStatus, setSavedLiveEditsStatus] = useState<'idle' | 'submitting' | 'saved'>('idle');

  const overlayRef = useRef<HTMLDivElement | null>(null);

  // 1. Identify friendly English component name & source file
  const identifyElementDetails = (el: HTMLElement): { friendlyName: string; sourceGuess: string } => {
    let current: HTMLElement | null = el;

    // Check ancestors for landmark identifiers
    while (current && current !== document.body) {
      const tag = current.tagName.toLowerCase();
      const id = current.id || '';
      const classes = typeof current.className === 'string' ? current.className : '';

      if (id.includes('navbar') || tag === 'nav') {
        if (el.tagName.toLowerCase() === 'a' || el.tagName.toLowerCase() === 'button') {
          return { friendlyName: `Navigation Menu Link: "${el.innerText?.trim() || 'Link'}"`, sourceGuess: 'src/components/layout/AtlasNavbar.tsx' };
        }
        return { friendlyName: 'Top Navigation Bar', sourceGuess: 'src/components/layout/AtlasNavbar.tsx' };
      }

      if (id.includes('hero') || classes.includes('hero') || current.getAttribute('data-section') === 'hero') {
        if (tag === 'h1' || el.tagName.toLowerCase() === 'h1') {
          return { friendlyName: 'Hero Main Headline', sourceGuess: 'src/components/motion/PassApertureHero.tsx' };
        }
        if (el.tagName.toLowerCase() === 'button' || el.tagName.toLowerCase() === 'a') {
          return { friendlyName: `Hero Call to Action: "${el.innerText?.trim() || 'Button'}"`, sourceGuess: 'src/components/motion/PassApertureHero.tsx' };
        }
        return { friendlyName: 'Hero Cinematic Aperture Section', sourceGuess: 'src/components/motion/PassApertureHero.tsx' };
      }

      if (classes.includes('elevation-ribbon') || id.includes('elevation')) {
        return { friendlyName: 'Elevation & Altitude Ribbon', sourceGuess: 'src/components/motion/ElevationRibbon.tsx' };
      }

      if (id.includes('globe') || id.includes('map') || classes.includes('globe') || classes.includes('map')) {
        return { friendlyName: 'Himalayan Living Atlas / 3D Globe', sourceGuess: 'src/components/motionsites/EasternHimalayasMap.tsx' };
      }

      if (classes.includes('concierge') || id.includes('concierge') || current.getAttribute('aria-label')?.includes('concierge')) {
        return { friendlyName: 'Aria AI Himalayan Concierge Widget', sourceGuess: 'src/components/home/ConciergeInvitationBand.tsx' };
      }

      if (classes.includes('quick-enquiry') || current.getAttribute('role') === 'dialog') {
        return { friendlyName: 'VIP Quick Enquiry Modal', sourceGuess: 'src/components/booking/QuickEnquiryModal.tsx' };
      }

      if (classes.includes('destination') || classes.includes('package') || classes.includes('journey')) {
        return { friendlyName: `Featured Journey Card: "${el.innerText?.slice(0, 30) || 'Card'}"`, sourceGuess: 'src/components/motion/MomentumGallery.tsx' };
      }

      if (id.includes('footer') || tag === 'footer') {
        return { friendlyName: 'Footer & Company Information', sourceGuess: 'src/components/layout/MonolithFooter.tsx' };
      }

      current = current.parentElement;
    }

    // Fallback tag-based friendly names
    const targetTag = el.tagName.toLowerCase();
    if (targetTag === 'h1' || targetTag === 'h2' || targetTag === 'h3') {
      return { friendlyName: `Section Heading (${targetTag.toUpperCase()}): "${el.innerText?.trim().slice(0, 40)}"`, sourceGuess: 'src/pages/HomePage.tsx' };
    }
    if (targetTag === 'button' || targetTag === 'a') {
      return { friendlyName: `Action Button: "${el.innerText?.trim() || 'Button'}"`, sourceGuess: 'src/pages/HomePage.tsx' };
    }
    if (targetTag === 'p') {
      return { friendlyName: `Text Paragraph: "${el.innerText?.trim().slice(0, 40)}..."`, sourceGuess: 'src/pages/HomePage.tsx' };
    }
    if (targetTag === 'img') {
      return { friendlyName: `Photo Image: "${el.getAttribute('alt') || 'Website Image'}"`, sourceGuess: 'src/pages/HomePage.tsx' };
    }

    return { friendlyName: 'Website Component Element', sourceGuess: 'src/pages/HomePage.tsx' };
  };

  // 2. Element hovering & clicking for Component Inspector
  useEffect(() => {
    if (!isInspectorActive) {
      setHoveredData(null);
      return;
    }

    const handlePointerMove = (e: MouseEvent) => {
      if (overlayRef.current?.contains(e.target as Node)) {
        return;
      }

      const target = e.target as HTMLElement;
      if (!target || target === document.body || target === document.documentElement) {
        setHoveredData(null);
        return;
      }

      const rect = target.getBoundingClientRect();
      const text = target.innerText?.trim().slice(0, 100);
      const { friendlyName, sourceGuess } = identifyElementDetails(target);

      setHoveredData({
        tagName: target.tagName.toLowerCase(),
        id: target.id || undefined,
        className: typeof target.className === 'string' ? target.className.slice(0, 100) : undefined,
        friendlyName,
        sourceGuess,
        textSnippet: text ? `"${text}"` : undefined,
        rect,
        domElement: target
      });
    };

    const handleClick = (e: MouseEvent) => {
      if (overlayRef.current?.contains(e.target as Node)) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      const target = e.target as HTMLElement;
      if (!target) return;

      const rect = target.getBoundingClientRect();
      const rawText = target.innerText?.trim() || '';
      const { friendlyName, sourceGuess } = identifyElementDetails(target);

      const selectedItem: ElementMetadata = {
        tagName: target.tagName.toLowerCase(),
        id: target.id || undefined,
        className: typeof target.className === 'string' ? target.className : undefined,
        friendlyName,
        sourceGuess,
        textSnippet: rawText ? `"${rawText.slice(0, 120)}"` : undefined,
        rect,
        domElement: target
      };

      setSelectedData(selectedItem);
      setInPlaceTextDraft(rawText);
      setInstructionText('');
      setSubmissionStatus('idle');

      // Auto-notify server of element selection
      fetch('/api/dev-inspector-queue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'selected',
          component: selectedItem.friendlyName,
          file: selectedItem.sourceGuess,
          element: `<${selectedItem.tagName}${selectedItem.id ? ` id="${selectedItem.id}"` : ''}>`,
          text: rawText
        })
      }).catch(() => {});
    };

    document.addEventListener('mousemove', handlePointerMove, true);
    document.addEventListener('click', handleClick, true);

    return () => {
      document.removeEventListener('mousemove', handlePointerMove, true);
      document.removeEventListener('click', handleClick, true);
    };
  }, [isInspectorActive]);

  // 3. Live Direct In-Page Text Edit mode (contentEditable)
  useEffect(() => {
    if (!isLiveTextEditActive) {
      // Clean up contentEditable when deactivated
      document.querySelectorAll('[data-antigravity-editable]').forEach((el) => {
        el.removeAttribute('contenteditable');
        el.removeAttribute('data-antigravity-editable');
        (el as HTMLElement).style.outline = '';
      });
      return;
    }

    // Elements eligible for direct in-page text editing
    const selector = 'h1, h2, h3, h4, h5, h6, p, span, a, button, label, li';
    const elements = document.querySelectorAll(selector);

    elements.forEach((node) => {
      const el = node as HTMLElement;
      if (overlayRef.current?.contains(el)) return;
      if (el.children.length > 3) return; // Skip complex wrapper containers

      el.setAttribute('contenteditable', 'true');
      el.setAttribute('data-antigravity-editable', 'true');
      el.style.outline = '1px dashed rgba(0, 196, 180, 0.4)';
      el.style.cursor = 'text';

      const originalText = el.innerText;

      const handleBlur = () => {
        const currentText = el.innerText;
        if (currentText !== originalText) {
          const { friendlyName } = identifyElementDetails(el);
          const key = `${friendlyName}-${el.tagName}-${Math.round(el.getBoundingClientRect().top)}`;
          setLiveEdits((prev) => ({
            ...prev,
            [key]: {
              selector: `<${el.tagName.toLowerCase()}${el.id ? ` id="${el.id}"` : ''}>`,
              component: friendlyName,
              originalText: originalText.trim(),
              newText: currentText.trim()
            }
          }));
          el.style.outline = '2px solid #00C4B4';
          el.style.backgroundColor = 'rgba(0, 196, 180, 0.08)';
        }
      };

      el.addEventListener('blur', handleBlur, { once: true });
    });

    return () => {
      elements.forEach((node) => {
        const el = node as HTMLElement;
        el.removeAttribute('contenteditable');
        el.removeAttribute('data-antigravity-editable');
        el.style.outline = '';
        el.style.backgroundColor = '';
      });
    };
  }, [isLiveTextEditActive]);

  // Format English instruction for Antigravity
  const generatePrompt = (customNote?: string): string => {
    if (!selectedData) return '';
    const lines = [
      `Hi Antigravity, please edit this component on the website (http://127.0.0.1:4560):`,
      `• Component: ${selectedData.friendlyName}`,
      `• Source File: ${selectedData.sourceGuess}`,
      `• Target HTML Element: <${selectedData.tagName}${selectedData.id ? ` id="${selectedData.id}"` : ''}>`,
      selectedData.textSnippet ? `• Current Text: ${selectedData.textSnippet}` : '',
      inPlaceTextDraft && inPlaceTextDraft !== (selectedData.domElement.innerText || '')
        ? `• New Text Desired: "${inPlaceTextDraft}"`
        : '',
      customNote ? `\nInstructions in Plain English:\n"${customNote}"` : ''
    ].filter(Boolean);

    return lines.join('\n');
  };

  // Copy prompt to clipboard
  const copyPromptToClipboard = () => {
    const prompt = generatePrompt(instructionText);
    navigator.clipboard.writeText(prompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2400);
  };

  // Preview text edit directly on the live webpage DOM
  const applyLivePreviewOnPage = () => {
    if (selectedData && inPlaceTextDraft) {
      selectedData.domElement.innerText = inPlaceTextDraft;
      selectedData.domElement.style.outline = '2px solid #F5B82E';
    }
  };

  // Submit instruction to Antigravity server queue
  const handleDirectSubmit = async () => {
    if (!selectedData) return;

    setSubmissionStatus('submitting');
    try {
      const payload = {
        timestamp: new Date().toISOString(),
        component: selectedData.friendlyName,
        file: selectedData.sourceGuess,
        element: `<${selectedData.tagName}${selectedData.id ? ` id="${selectedData.id}"` : ''}>`,
        originalText: selectedData.textSnippet,
        newDraftText: inPlaceTextDraft,
        instruction: instructionText.trim() || 'Please apply the new text draft.',
        fullPrompt: generatePrompt(instructionText)
      };

      const res = await fetch('/api/dev-inspector-queue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setSubmissionStatus('submitted');
        navigator.clipboard.writeText(generatePrompt(instructionText));
      } else {
        setSubmissionStatus('error');
      }
    } catch {
      // Fallback: clipboard copy is guaranteed
      navigator.clipboard.writeText(generatePrompt(instructionText));
      setSubmissionStatus('submitted');
    }
  };

  // Save all live in-page text edits to server
  const handleSaveAllLiveEdits = async () => {
    const editList = Object.values(liveEdits);
    if (editList.length === 0) return;

    setSavedLiveEditsStatus('submitting');
    const promptSummary = [
      `Hi Antigravity, I edited ${editList.length} text items directly in Chrome on http://127.0.0.1:4560:`,
      ...editList.map(
        (e, idx) =>
          `${idx + 1}. [${e.component}]: Change "${e.originalText}" → "${e.newText}"`
      ),
      `Please update the code files to make these permanent.`
    ].join('\n');

    try {
      await fetch('/api/dev-inspector-queue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'batch_live_text_edits',
          edits: editList,
          summary: promptSummary,
          timestamp: new Date().toISOString()
        })
      });
      navigator.clipboard.writeText(promptSummary);
      setSavedLiveEditsStatus('saved');
      setTimeout(() => setSavedLiveEditsStatus('idle'), 3500);
    } catch {
      navigator.clipboard.writeText(promptSummary);
      setSavedLiveEditsStatus('saved');
      setTimeout(() => setSavedLiveEditsStatus('idle'), 3500);
    }
  };

  return (
    <div ref={overlayRef} className="antigravity-visual-editor-root select-none font-sans">
      {/* 1. Main Floating Dock at Bottom */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[999999] flex flex-col items-center gap-2 max-w-[96vw]">
        {/* Minimized Pill */}
        {isMinimized ? (
          <button
            type="button"
            onClick={() => setIsMinimized(false)}
            aria-label="Open Antigravity Visual Editor"
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#071922]/95 hover:bg-[#071922] text-[#00C4B4] border border-[#00C4B4]/60 shadow-2xl backdrop-blur-md transition-all cursor-pointer hover:scale-105"
          >
            <Sparkles className="w-4 h-4 text-[#F5B82E] animate-pulse" />
            <span className="text-xs font-bold font-mono tracking-wider">Antigravity Editor</span>
            <ChevronUp className="w-3.5 h-3.5 text-white/60" />
          </button>
        ) : (
          /* Full Dock */
          <div className="flex items-center flex-wrap justify-center gap-2 p-1.5 rounded-2xl bg-[#071922]/95 border border-[#00C4B4]/50 shadow-2xl backdrop-blur-xl text-white">
            {/* Brand Logo & Name */}
            <div className="flex items-center gap-2 px-3 py-1.5 border-r border-white/10">
              <Sparkles className="w-4 h-4 text-[#F5B82E]" />
              <div className="flex flex-col">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#00C4B4] font-mono leading-none">
                  Antigravity
                </span>
                <span className="text-[9px] text-[#FAF8F3]/60 font-mono leading-none mt-0.5">
                  Visual Editor
                </span>
              </div>
            </div>

            {/* Mode 1: Select Component Button */}
            <button
              type="button"
              onClick={() => {
                setIsInspectorActive(!isInspectorActive);
                if (isLiveTextEditActive) setIsLiveTextEditActive(false);
                if (isInspectorActive) {
                  setHoveredData(null);
                  setSelectedData(null);
                }
              }}
              aria-label="Select website component to edit"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                isInspectorActive
                  ? 'bg-[#00C4B4] text-[#071922] shadow-lg ring-2 ring-[#00C4B4]/50 font-bold'
                  : 'bg-white/10 hover:bg-white/15 text-[#FAF8F3]'
              }`}
            >
              <MousePointer className={`w-3.5 h-3.5 ${isInspectorActive ? 'animate-bounce' : ''}`} />
              <span>{isInspectorActive ? 'Selecting Active...' : '🎯 Select Component'}</span>
            </button>

            {/* Mode 2: Live In-Page Text Edit Button */}
            <button
              type="button"
              onClick={() => {
                setIsLiveTextEditActive(!isLiveTextEditActive);
                if (isInspectorActive) setIsInspectorActive(false);
              }}
              aria-label="Click text directly on the page to type edits"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                isLiveTextEditActive
                  ? 'bg-[#F5B82E] text-[#071922] shadow-lg ring-2 ring-[#F5B82E]/50 font-bold'
                  : 'bg-white/10 hover:bg-white/15 text-[#FAF8F3]'
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              <span>{isLiveTextEditActive ? 'Direct Edit ON' : '✍️ Edit Text Directly'}</span>
            </button>

            {/* Mode 3: Help Guide */}
            <button
              type="button"
              onClick={() => setShowHelpGuide(!showHelpGuide)}
              aria-label="Help Guide for editing in English"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-white/80 hover:text-white text-xs transition cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#00C4B4]" />
              <span className="hidden sm:inline">How to Edit</span>
            </button>

            {/* Minimize Button */}
            <button
              type="button"
              onClick={() => setIsMinimized(true)}
              aria-label="Minimize Editor Bar"
              className="p-1.5 rounded-xl hover:bg-white/10 text-white/60 hover:text-white transition cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Live Edit Counter & Save Bar */}
        {Object.keys(liveEdits).length > 0 && (
          <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-[#00C4B4] text-[#071922] font-semibold text-xs shadow-2xl animate-in fade-in slide-in-from-bottom-2">
            <span>✏️ {Object.keys(liveEdits).length} text items changed directly in Chrome!</span>
            <button
              type="button"
              onClick={handleSaveAllLiveEdits}
              disabled={savedLiveEditsStatus === 'submitting'}
              className="px-3 py-1 rounded-lg bg-[#071922] text-[#00C4B4] hover:bg-black font-bold uppercase tracking-wider text-[11px] transition cursor-pointer flex items-center gap-1.5"
            >
              {savedLiveEditsStatus === 'saved' ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Saved &amp; Copied!</span>
                </>
              ) : (
                <>
                  <Send className="w-3 h-3" />
                  <span>Send to Antigravity</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* 2. Hover Highlight Outline on Component */}
      {isInspectorActive && hoveredData && !selectedData && (
        <div
          className="fixed pointer-events-none z-[999980] border-2 border-[#00C4B4] bg-[#00C4B4]/15 rounded transition-all duration-75"
          style={{
            top: `${hoveredData.rect.top}px`,
            left: `${hoveredData.rect.left}px`,
            width: `${hoveredData.rect.width}px`,
            height: `${hoveredData.rect.height}px`
          }}
        >
          <div className="absolute -top-7 left-0 px-2.5 py-0.5 rounded-md bg-[#071922] text-[#00C4B4] font-medium text-[11px] whitespace-nowrap shadow-xl border border-[#00C4B4]/60 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#00C4B4] animate-ping" />
            <span>{hoveredData.friendlyName}</span>
          </div>
        </div>
      )}

      {/* 3. Selected Component Modal / English Edit Box */}
      {isInspectorActive && selectedData && (
        <>
          {/* Persistent Selection Outline */}
          <div
            className="fixed pointer-events-none z-[999980] border-2 border-[#D96B27] bg-[#D96B27]/20 rounded ring-4 ring-[#D96B27]/40 shadow-2xl transition-all"
            style={{
              top: `${selectedData.rect.top}px`,
              left: `${selectedData.rect.left}px`,
              width: `${selectedData.rect.width}px`,
              height: `${selectedData.rect.height}px`
            }}
          />

          {/* Interactive Component Edit Card */}
          <div className="fixed bottom-20 left-4 right-4 sm:right-auto sm:max-w-lg max-h-[85vh] overflow-y-auto z-[999999] p-5 rounded-2xl bg-[#071922]/98 backdrop-blur-2xl border-2 border-[#00C4B4] shadow-2xl text-[#FAF8F3] space-y-4 animate-in fade-in zoom-in-95 duration-150 custom-scrollbar">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F5B82E]" />
                <span className="text-xs font-bold text-[#00C4B4] uppercase tracking-wider font-mono">
                  Edit Component with Antigravity
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedData(null);
                  setSubmissionStatus('idle');
                }}
                className="w-7 h-7 rounded-lg hover:bg-white/10 text-white/70 hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Target Element Details */}
            <div className="space-y-1.5 p-3 rounded-xl bg-white/5 border border-white/10">
              <div className="text-xs font-bold text-[#D96B27] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>{selectedData.friendlyName}</span>
              </div>
              <div className="text-[10.5px] text-[#FAF8F3]/60 font-mono truncate">
                File: {selectedData.sourceGuess}
              </div>
              {selectedData.textSnippet && (
                <div className="text-xs text-[#00C4B4] bg-black/40 px-2.5 py-1.5 rounded-lg border border-[#00C4B4]/20 mt-1 line-clamp-2">
                  Current text: {selectedData.textSnippet}
                </div>
              )}
            </div>

            {/* Direct In-Place Text Editing Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-white/90 flex items-center gap-1.5">
                  <Type className="w-3.5 h-3.5 text-[#F5B82E]" />
                  <span>Quick Text Replacement (Optional):</span>
                </label>
                <button
                  type="button"
                  onClick={applyLivePreviewOnPage}
                  className="text-[10px] font-mono uppercase tracking-wider text-[#00C4B4] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Eye className="w-3 h-3" />
                  <span>Preview On Page</span>
                </button>
              </div>
              <input
                type="text"
                value={inPlaceTextDraft}
                onChange={(e) => setInPlaceTextDraft(e.target.value)}
                placeholder="Type new wording directly here..."
                className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/20 text-[#FAF8F3] placeholder-white/30 text-xs focus:outline-none focus:border-[#00C4B4] focus:ring-1 focus:ring-[#00C4B4]"
              />
            </div>

            {/* English Instruction Input */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-white/90">
                💬 Tell Antigravity what to change in English:
              </label>
              <textarea
                rows={3}
                value={instructionText}
                onChange={(e) => setInstructionText(e.target.value)}
                placeholder="e.g. Make this title bigger and bolder, change the button color to gold, and change text to 'Luxury Mountain Escapes'..."
                className="w-full px-3 py-2 rounded-xl bg-black/50 border border-[#00C4B4]/40 text-[#FAF8F3] placeholder-white/40 text-xs focus:outline-none focus:border-[#00C4B4] focus:ring-1 focus:ring-[#00C4B4] resize-none"
              />

              {/* Clickable Quick English Chips */}
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {[
                  'Change text to...',
                  'Make font bigger & bolder',
                  'Change button color to gold (#D96B27)',
                  'Make background dark emerald',
                  'Increase padding & spacing',
                  'Hide / remove this component'
                ].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      setInstructionText((prev) => (prev ? `${prev}, and ${chip}` : chip));
                    }}
                    className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/15 text-[10px] text-white/80 hover:text-white border border-white/10 transition cursor-pointer"
                  >
                    + {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Submission Status Notification */}
            {submissionStatus === 'submitted' && (
              <div className="p-3 rounded-xl bg-[#00C4B4]/20 border border-[#00C4B4] text-[#00C4B4] text-xs font-medium flex items-start gap-2.5">
                <Check className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Request saved &amp; copied to clipboard!</div>
                  <div className="text-[11px] text-[#FAF8F3]/80 mt-0.5">
                    Switch to the Antigravity chat and press Paste (Cmd+V) or tell Antigravity "Apply the changes I selected in Chrome".
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-2 flex items-center gap-2 border-t border-white/10">
              <button
                type="button"
                onClick={handleDirectSubmit}
                disabled={submissionStatus === 'submitting'}
                className="flex-1 py-2 px-3 rounded-xl bg-[#00C4B4] hover:bg-[#00B0A2] text-[#071922] font-bold text-xs flex items-center justify-center gap-2 transition shadow-lg cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submissionStatus === 'submitted' ? 'Sent Again' : '🚀 Send to Antigravity'}</span>
              </button>

              <button
                type="button"
                onClick={copyPromptToClipboard}
                className="py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                {copiedPrompt ? <Check className="w-3.5 h-3.5 text-[#00C4B4]" /> : <Copy className="w-3.5 h-3.5 text-[#00C4B4]" />}
                <span>{copiedPrompt ? 'Copied!' : '📋 Copy'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedData(null);
                  setSubmissionStatus('idle');
                }}
                className="py-2 px-2.5 rounded-xl hover:bg-white/10 text-white/60 hover:text-white text-xs transition cursor-pointer"
              >
                Pick Another
              </button>
            </div>
          </div>
        </>
      )}

      {/* 4. Help & Non-Technical English Guide Modal */}
      {showHelpGuide && (
        <div className="fixed inset-0 z-[999999] bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-md w-full p-6 rounded-2xl bg-[#071922] border-2 border-[#00C4B4] text-white shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#F5B82E]" />
                <h3 className="font-bold text-base text-[#00C4B4]">How to Edit this Website</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHelpGuide(false)}
                className="w-8 h-8 rounded-lg hover:bg-white/10 text-white/60 hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-[#FAF8F3]/90">
              <p className="text-sm font-semibold text-[#F5B82E]">
                No coding or programming needed! You only edit using plain English.
              </p>

              <div className="space-y-2.5">
                <div className="flex gap-3 p-2.5 rounded-xl bg-white/5 border border-white/10">
                  <span className="w-6 h-6 rounded-full bg-[#00C4B4] text-[#071922] font-black flex items-center justify-center shrink-0">1</span>
                  <div>
                    <div className="font-bold text-white">Click "🎯 Select Component"</div>
                    <div className="text-white/70">Move your mouse over anything on the website (title, button, image, paragraph) and click it.</div>
                  </div>
                </div>

                <div className="flex gap-3 p-2.5 rounded-xl bg-white/5 border border-white/10">
                  <span className="w-6 h-6 rounded-full bg-[#00C4B4] text-[#071922] font-black flex items-center justify-center shrink-0">2</span>
                  <div>
                    <div className="font-bold text-white">Type What You Want in English</div>
                    <div className="text-white/70">
                      Type your instruction in plain English (e.g. <em>"Make this button gold and say 'Book Now'"</em>). You can also type replacement text directly into the preview box!
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 p-2.5 rounded-xl bg-white/5 border border-white/10">
                  <span className="w-6 h-6 rounded-full bg-[#00C4B4] text-[#071922] font-black flex items-center justify-center shrink-0">3</span>
                  <div>
                    <div className="font-bold text-white">Click "Send to Antigravity"</div>
                    <div className="text-white/70">
                      Antigravity receives your request and writes the code automatically! You can also paste the copied prompt into the chat.
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 p-2.5 rounded-xl bg-[#F5B82E]/10 border border-[#F5B82E]/30">
                  <span className="w-6 h-6 rounded-full bg-[#F5B82E] text-[#071922] font-black flex items-center justify-center shrink-0">★</span>
                  <div>
                    <div className="font-bold text-[#F5B82E]">Bonus: Direct Live Text Edit</div>
                    <div className="text-white/70">
                      Click <strong>"✍️ Edit Text Directly"</strong> to click on any words on the website and type directly with your keyboard!
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowHelpGuide(false)}
              className="w-full py-2.5 rounded-xl bg-[#00C4B4] hover:bg-[#00B0A2] text-[#071922] font-bold text-xs uppercase tracking-wider transition cursor-pointer"
            >
              Got it, let's start editing!
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
