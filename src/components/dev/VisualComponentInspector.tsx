import React, { useState, useEffect, useRef } from 'react';
import { MousePointer, Code, X, Check, Copy } from 'lucide-react';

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

  const overlayRef = useRef<HTMLDivElement | null>(null);

  // Identify probable component file / source section from element or its parents
  const identifySource = (el: HTMLElement): string => {
    let current: HTMLElement | null = el;
    while (current && current !== document.body) {
      // Check testids or known section IDs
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

      // Check specific dataset attributes or classes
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
      // Ignore clicks/hovers inside the inspector tool itself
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
      // If clicking inside the inspector control panel, allow normal action
      if (overlayRef.current?.contains(e.target as Node)) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      const target = e.target as HTMLElement;
      if (!target) return;

      const rect = target.getBoundingClientRect();
      const text = target.innerText?.trim().slice(0, 100);

      setSelectedData({
        tagName: target.tagName.toLowerCase(),
        id: target.id || undefined,
        className: target.className && typeof target.className === 'string' ? target.className : undefined,
        textSnippet: text ? `"${text}"` : undefined,
        sourceGuess: identifySource(target),
        rect,
        domElement: target
      });
    };

    document.addEventListener('mousemove', handlePointerMove, true);
    document.addEventListener('click', handleClick, true);

    return () => {
      document.removeEventListener('mousemove', handlePointerMove, true);
      document.removeEventListener('click', handleClick, true);
    };
  }, [isActive]);

  const generatePrompt = (): string => {
    if (!selectedData) return '';
    const details = [
      `Component: ${selectedData.sourceGuess}`,
      `Element: <${selectedData.tagName}${selectedData.id ? ` id="${selectedData.id}"` : ''}>`,
      selectedData.textSnippet ? `Text content: ${selectedData.textSnippet}` : '',
      selectedData.className ? `Classes: ${selectedData.className.slice(0, 120)}` : ''
    ].filter(Boolean).join('\n');

    return `Please edit this component:\n${details}\n\nWhat should change: `;
  };

  const copyPromptToClipboard = () => {
    const prompt = generatePrompt();
    navigator.clipboard.writeText(prompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  return (
    <div ref={overlayRef} className="visual-component-inspector">
      {/* Floating Toggle Button anchored in bottom-left */}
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
            : 'bg-[#071922]/90 hover:bg-[#00C4B4] text-[#FBF9F4] hover:text-[#071922] border border-[#00C4B4]/50 backdrop-blur-md'
        }`}
      >
        <MousePointer className={`w-3.5 h-3.5 ${isActive ? 'animate-bounce' : ''}`} />
        <span>{isActive ? 'Inspect Active' : 'Inspect UI'}</span>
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

      {/* Selected Element Modal / Banner */}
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

          {/* Interactive Inspection Card */}
          <div className="fixed bottom-16 left-4 right-4 sm:right-auto sm:max-w-md z-[999999] p-4 rounded-2xl bg-[#071922]/95 backdrop-blur-xl border border-[#00C4B4]/50 shadow-2xl text-[#FBF9F4] space-y-3">
            <div className="flex items-center justify-between border-b border-[#FBF9F4]/15 pb-2.5">
              <div className="flex items-center gap-2">
                <Code className="w-4 h-4 text-[#00C4B4]" />
                <span className="font-mono text-xs font-bold text-[#00C4B4] uppercase tracking-wide">
                  Selected Component
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedData(null)}
                className="w-6 h-6 rounded-md hover:bg-white/10 text-white/70 hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5 font-mono text-xs">
              <div className="text-[11px] text-[#D96B27] font-bold">
                {selectedData.sourceGuess}
              </div>
              <div className="text-[10.5px] text-[#FBF9F4]/80 break-words">
                Tag: <span className="text-[#00C4B4]">&lt;{selectedData.tagName}&gt;</span>
                {selectedData.id && <span className="text-[#F5B82E]"> #{selectedData.id}</span>}
              </div>
              {selectedData.textSnippet && (
                <div className="text-[10px] text-[#FBF9F4]/70 bg-black/40 p-2 rounded-lg border border-white/5 line-clamp-2">
                  {selectedData.textSnippet}
                </div>
              )}
            </div>

            <div className="pt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={copyPromptToClipboard}
                className="flex-1 py-2 px-3 rounded-xl bg-[#00C4B4] hover:bg-[#00A99D] text-[#071922] font-mono text-xs font-bold flex items-center justify-center gap-1.5 shadow transition cursor-pointer"
              >
                {copiedPrompt ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedPrompt ? 'Copied Prompt!' : 'Copy Info for Chat'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedData(null)}
                className="py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-[#FBF9F4] font-mono text-xs transition cursor-pointer"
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
