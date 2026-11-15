import React, { useState, useEffect, useRef } from 'react';
import { MousePointer, Code, X, Check, Copy, Send, Sparkles } from 'lucide-react';

interface ElementMetadata {
  tagName: string;
  id?: string;
  className?: string;
  textSnippet?: string;
  sourceGuess?: string;
  rect: DOMRect;
  domElement: HTMLElement;
}

export const VisualComponentInspector: React.FC = () => {
  const [isActive, setIsActive] = useState<boolean>(false);
  const [hoveredData, setHoveredData] = useState<ElementMetadata | null>(null);
  const [selectedData, setSelectedData] = useState<ElementMetadata | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);
  const [instructionText, setInstructionText] = useState<string>('');
  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'submitting' | 'submitted' | 'error'>('idle');

  const overlayRef = useRef<HTMLDivElement | null>(null);

  // Identify probable component file / source section from element or its parents
  const identifySource = (el: HTMLElement): string => {
    let current: HTMLElement | null = el;
    while (current && current !== document.body) {
      if (current.id) {
        if (current.id.includes('himalayas') || current.id.includes('globe')) {
          return 'src/components/globe/FunctionalTravelGlobe.tsx';
        }
        if (current.id === 'navbar' || current.tagName.toLowerCase() === 'nav') {
          return 'src/components/layout/AtlasNavbar.tsx';
        }
        if (current.id === 'footer' || current.tagName.toLowerCase() === 'footer') {
          return 'src/components/layout/MonolithFooter.tsx';
        }
        if (current.id === 'hero' || current.classList.contains('hero')) {
          return 'src/pages/HomePage.tsx (Hero Section)';
        }
      }

      const testId = current.getAttribute('data-testid');
      if (testId) return `Component: <${testId} />`;

      const ariaLabel = current.getAttribute('aria-label');
      if (ariaLabel?.includes('chat') || ariaLabel?.includes('concierge')) {
        return 'src/components/chat/AiConciergeChatbot.tsx';
      }

      if (current.classList.contains('quick-enquiry') || current.getAttribute('role') === 'dialog') {
        return 'src/components/booking/QuickEnquiryModal.tsx';
      }

      current = current.parentElement;
    }
    return 'src/pages/HomePage.tsx / React DOM Element';
  };

  useEffect(() => {
    if (!isActive) {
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
      const text = target.innerText?.trim().slice(0, 80);

      setHoveredData({
        tagName: target.tagName.toLowerCase(),
        id: target.id || undefined,
        className: target.className && typeof target.className === 'string' ? target.className.slice(0, 100) : undefined,
        textSnippet: text ? `"${text}"` : undefined,
        sourceGuess: identifySource(target),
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
      const text = target.innerText?.trim().slice(0, 100);

      const selectedItem = {
        tagName: target.tagName.toLowerCase(),
        id: target.id || undefined,
        className: target.className && typeof target.className === 'string' ? target.className : undefined,
        textSnippet: text ? `"${text}"` : undefined,
        sourceGuess: identifySource(target),
        rect,
        domElement: target
      };

      setSelectedData(selectedItem);
      setSubmissionStatus('idle');
      setInstructionText('');

      // Automatically sync selected element to server bridge
      fetch('/api/dev-inspector-queue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          timestamp: new Date().toISOString(),
          component: selectedItem.sourceGuess,
          element: `<${selectedItem.tagName}${selectedItem.id ? ` id="${selectedItem.id}"` : ''}>`,
          text: selectedItem.textSnippet,
          className: selectedItem.className,
          status: 'selected'
        })
      }).catch(() => {});
    };

    document.addEventListener('mousemove', handlePointerMove, true);
    document.addEventListener('click', handleClick, true);

    return () => {
      document.removeEventListener('mousemove', handlePointerMove, true);
      document.removeEventListener('click', handleClick, true);
    };
  }, [isActive]);

  const generatePrompt = (customNote?: string): string => {
    if (!selectedData) return '';
    const details = [
      `Target Component: ${selectedData.sourceGuess}`,
      `Element: <${selectedData.tagName}${selectedData.id ? ` id="${selectedData.id}"` : ''}>`,
      selectedData.textSnippet ? `Text Content: ${selectedData.textSnippet}` : '',
      selectedData.className ? `CSS Classes: ${selectedData.className.slice(0, 140)}` : '',
      customNote ? `\nChange Requested: ${customNote}` : ''
    ].filter(Boolean).join('\n');

    return `Please edit this specific component:\n${details}`;
  };

  const copyPromptToClipboard = () => {
    const prompt = generatePrompt(instructionText);
    navigator.clipboard.writeText(prompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2200);
  };

  const handleDirectSubmit = async () => {
    if (!selectedData || !instructionText.trim()) return;

    setSubmissionStatus('submitting');
    try {
      const payload = {
        timestamp: new Date().toISOString(),
        component: selectedData.sourceGuess,
        element: `<${selectedData.tagName}${selectedData.id ? ` id="${selectedData.id}"` : ''}>`,
        text: selectedData.textSnippet,
        className: selectedData.className,
        instruction: instructionText.trim()
      };

      const res = await fetch('/api/dev-inspector-queue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setSubmissionStatus('submitted');
        // Also copy formatted prompt to clipboard as fallback convenience
        navigator.clipboard.writeText(generatePrompt(instructionText));
      } else {
        setSubmissionStatus('error');
      }
    } catch {
      // If serverless endpoint is offline, copy to clipboard seamlessly
      navigator.clipboard.writeText(generatePrompt(instructionText));
      setSubmissionStatus('submitted');
    }
  };

  return (
    <div ref={overlayRef} className="visual-component-inspector">
      {/* Floating Toggle Button in bottom-left */}
      <button
        type="button"
        onClick={() => {
          setIsActive(!isActive);
          if (isActive) {
            setHoveredData(null);
            setSelectedData(null);
          }
        }}
        aria-label={isActive ? 'Deactivate Component Inspector' : 'Activate Component Inspector'}
        className={`fixed bottom-4 left-4 z-[999999] px-3.5 py-2 rounded-full font-mono text-xs font-bold uppercase tracking-wider shadow-2xl flex items-center gap-2 transition-all cursor-pointer ${
          isActive
            ? 'bg-[#00C4B4] text-[#071922] ring-4 ring-[#00C4B4]/40 scale-105'
            : 'bg-[#071922]/92 hover:bg-[#00C4B4] text-[#FBF9F4] hover:text-[#071922] border border-[#00C4B4]/50 backdrop-blur-md'
        }`}
      >
        <MousePointer className={`w-3.5 h-3.5 ${isActive ? 'animate-bounce' : ''}`} />
        <span>{isActive ? 'Inspect Active' : 'Inspect & Edit UI'}</span>
      </button>

      {/* Hover Selection Highlight Box */}
      {isActive && hoveredData && !selectedData && (
        <div
          className="fixed pointer-events-none z-[999990] border-2 border-[#00C4B4] bg-[#00C4B4]/15 rounded transition-all duration-75"
          style={{
            top: `${hoveredData.rect.top}px`,
            left: `${hoveredData.rect.left}px`,
            width: `${hoveredData.rect.width}px`,
            height: `${hoveredData.rect.height}px`
          }}
        >
          <span className="absolute -top-6 left-0 px-2 py-0.5 rounded bg-[#071922] text-[#00C4B4] font-mono text-[10px] whitespace-nowrap shadow-md border border-[#00C4B4]/50">
            &lt;{hoveredData.tagName}&gt; · {hoveredData.sourceGuess}
          </span>
        </div>
      )}

      {/* Selected Element Modal / Direct Edit Box */}
      {isActive && selectedData && (
        <>
          {/* Persistent Selection Outline */}
          <div
            className="fixed pointer-events-none z-[999990] border-2 border-[#D96B27] bg-[#D96B27]/20 rounded ring-4 ring-[#D96B27]/30 shadow-2xl transition-all"
            style={{
              top: `${selectedData.rect.top}px`,
              left: `${selectedData.rect.left}px`,
              width: `${selectedData.rect.width}px`,
              height: `${selectedData.rect.height}px`
            }}
          />

          {/* Interactive Direct Component Edit Card */}
          <div className="fixed bottom-16 left-4 right-4 sm:right-auto sm:max-w-md z-[999999] p-4 rounded-2xl bg-[#071922]/98 backdrop-blur-xl border-2 border-[#00C4B4] shadow-2xl text-[#FBF9F4] space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#FBF9F4]/15 pb-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F5B82E]" />
                <span className="font-mono text-xs font-bold text-[#00C4B4] uppercase tracking-wide">
                  Edit Selected Component
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedData(null);
                  setSubmissionStatus('idle');
                }}
                className="w-6 h-6 rounded-md hover:bg-white/10 text-white/70 hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Target Component Info */}
            <div className="space-y-1 font-mono text-xs">
              <div className="text-[11px] text-[#D96B27] font-bold">
                {selectedData.sourceGuess}
              </div>
              <div className="text-[10px] text-[#FBF9F4]/75 truncate">
                Element: &lt;{selectedData.tagName}{selectedData.id ? ` #${selectedData.id}` : ''}&gt;
              </div>
              {selectedData.textSnippet && (
                <div className="text-[10px] text-[#00C4B4] bg-black/40 px-2 py-1 rounded border border-white/5 truncate">
                  {selectedData.textSnippet}
                </div>
              )}
            </div>

            {/* Direct Edit Instruction Input */}
            <div className="space-y-1.5 pt-1">
              <label className="block text-[10.5px] font-mono text-[#FBF9F4]/80 uppercase tracking-wider">
                What should Antigravity change in this component?
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={instructionText}
                  onChange={(e) => setInstructionText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleDirectSubmit();
                    }
                  }}
                  placeholder="e.g. increase font size by 2px, change background to dark forest, adjust padding..."
                  className="w-full px-3 py-2 pr-9 rounded-xl bg-black/50 border border-[#00C4B4]/40 text-[#FBF9F4] placeholder-[#FBF9F4]/40 text-xs focus:outline-none focus:border-[#00C4B4] focus:ring-1 focus:ring-[#00C4B4]"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleDirectSubmit}
                  disabled={!instructionText.trim() || submissionStatus === 'submitting'}
                  aria-label="Submit Edit Instruction"
                  className="absolute right-1.5 top-1.5 bottom-1.5 px-2 rounded-lg bg-[#00C4B4] hover:bg-[#00A99D] disabled:opacity-40 text-[#071922] flex items-center justify-center transition cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Status Feedback */}
            {submissionStatus === 'submitted' && (
              <div className="p-2 rounded-xl bg-[#00C4B4]/20 border border-[#00C4B4]/50 text-[#00C4B4] text-[11px] font-mono flex items-center gap-2">
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>Instruction queued! Copied to clipboard ready to paste into chat.</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-1 flex items-center gap-2 border-t border-[#FBF9F4]/10">
              <button
                type="button"
                onClick={copyPromptToClipboard}
                className="flex-1 py-1.5 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#FBF9F4] font-mono text-[11px] flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                {copiedPrompt ? <Check className="w-3 h-3 text-[#00C4B4]" /> : <Copy className="w-3 h-3 text-[#00C4B4]" />}
                <span>{copiedPrompt ? 'Copied!' : 'Copy Info for Chat'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedData(null);
                  setSubmissionStatus('idle');
                }}
                className="py-1.5 px-2.5 rounded-xl bg-transparent hover:bg-white/10 text-[#FBF9F4]/70 hover:text-[#FBF9F4] font-mono text-[11px] transition cursor-pointer"
              >
                Pick Another
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
