import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';

const LazyBusinessCommunicationWidget = lazy(() =>
  import('./communication/BusinessCommunicationWidget').then((m) => ({
    default: m.BusinessCommunicationWidget
  }))
);

export const LiveChatWidget: React.FC = () => {
  const [activated, setActivated] = useState(false);
  const pendingEventRef = useRef<unknown>(null);

  useEffect(() => {
    if (activated) return;
    const handleExternalOpen = (ev: Event) => {
      pendingEventRef.current = (ev as CustomEvent).detail;
      setActivated(true);
    };
    window.addEventListener('mte-open-concierge', handleExternalOpen);
    return () => window.removeEventListener('mte-open-concierge', handleExternalOpen);
  }, [activated]);

  useEffect(() => {
    if (!activated || pendingEventRef.current === null) return;
    const detail = pendingEventRef.current;
    pendingEventRef.current = null;
    // Re-dispatch once the lazy widget finishes mounting so it receives the initial prompt/tab.
    const timer = window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent('mte-open-concierge', { detail }));
    }, 60);
    return () => window.clearTimeout(timer);
  }, [activated]);

  const handleActivate = () => {
    if (!activated) {
      pendingEventRef.current = { tab: 'chat' };
      setActivated(true);
    }
  };

  if (activated) {
    return (
      <Suspense fallback={null}>
        <LazyBusinessCommunicationWidget />
      </Suspense>
    );
  }

  return (
    <div className="fixed bottom-4 sm:bottom-5 right-3.5 sm:right-5 z-[85] flex items-center">
      <button
        type="button"
        onClick={handleActivate}
        onMouseEnter={() => {
          void import('./communication/BusinessCommunicationWidget');
        }}
        onFocus={() => {
          void import('./communication/BusinessCommunicationWidget');
        }}
        aria-label="Open Aria, your personal Himalayan AI travel concierge"
        aria-expanded={false}
        className="ml-touch-press group h-12 w-12 sm:w-auto sm:h-12 sm:pl-2 sm:pr-4 rounded-full bg-[#0C1512]/96 hover:bg-[#13221D] text-[#FAF8F3] shadow-[0_14px_34px_-10px_rgba(7,10,9,0.85)] border border-[#C89B54]/65 hover:border-[#E2B974] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2B974] flex items-center justify-center gap-2 cursor-pointer backdrop-blur-md"
      >
        <span className="relative w-8 h-8 rounded-full bg-gradient-to-br from-[#1C3029] to-[#09110E] border border-[#E2B974]/65 flex items-center justify-center shrink-0">
          <span className="ml-serif text-base font-medium text-[#E2B974] leading-none">A</span>
          <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0C1512]" />
        </span>
        <span className="hidden sm:flex flex-col items-start leading-tight">
          <span className="text-[12px] font-semibold tracking-wide text-[#FAF8F3] flex items-center gap-1">
            <span>Ask Aria</span>
            <Sparkles className="w-3 h-3 text-[#E2B974]" />
          </span>
        </span>
      </button>
    </div>
  );
};

export { LazyBusinessCommunicationWidget as BusinessCommunicationWidget };
export default LiveChatWidget;
