import React from 'react';
import { Sparkles, MessageCircle, ArrowUpRight } from 'lucide-react';
import { buildWhatsAppUrl, COMPANY_INFO } from '../../data/businessData';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';

interface MobileExpeditionBarProps {
  title: string;
  meta: string;
  onOpenEnquiry: () => void;
  whatsappMessage: string;
  ctaText?: string;
}

export const MobileExpeditionBar: React.FC<MobileExpeditionBarProps> = ({
  title,
  meta,
  onOpenEnquiry,
  whatsappMessage,
  ctaText = 'Request Quote'
}) => {
  return (
    <aside
      aria-label="Mobile quick enquiry dock"
      className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-[#162620]/95 backdrop-blur-xl border-t border-[#B88B4A]/30 text-[#F4F0E8] px-4 pt-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] shadow-2xl"
    >
      <div className="flex items-center justify-between gap-3 max-w-md mx-auto">
        <div className="min-w-0 flex-1">
          <span className="block font-mono-tech text-[10px] uppercase tracking-wider text-[#B88B4A] truncate">
            {meta}
          </span>
          <span className="font-serif-display text-base text-[#F4F0E8] truncate block font-medium">
            {title}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={buildWhatsAppUrl(whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Direct WhatsApp consultation with Bagdogra desk"
            onClick={() => triggerTactileFeedback('light')}
            className="w-11 h-11 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-[#F4F0E8] hover:bg-white/20 transition-all active:scale-95 focus-visible:ring-2 focus-visible:ring-[#B88B4A] focus-visible:outline-none"
          >
            <MessageCircle className="w-5 h-5 text-[#B88B4A]" />
          </a>

          <button
            type="button"
            onClick={() => {
              triggerTactileFeedback('confirm');
              onOpenEnquiry();
            }}
            className="cc-tactile-press min-h-[44px] px-5 rounded-xl bg-[#C85A32] hover:bg-[#B04C27] text-white font-mono-tech text-xs uppercase tracking-wider font-bold transition-all shadow-md flex items-center gap-1.5 active:scale-95 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#B88B4A] focus-visible:outline-none"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{ctaText}</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
