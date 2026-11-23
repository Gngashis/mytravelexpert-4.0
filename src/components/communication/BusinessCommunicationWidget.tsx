import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  MessageSquare,
  Mail,
  X,
  Send,
  ExternalLink,
  ShieldCheck,
  MapPin,
  Sparkles,
  CheckCircle2,
  Trash2,
  Compass,
  Download,
  Eye,
  Maximize2,
  Minus
} from 'lucide-react';
import {
  buildDirectWhatsAppUrl,
  formatGeneralContact
} from '../../services/businessCommunication';
import {
  sendConciergeMessageStream,
  buildConciergeWhatsAppUrl,
  buildConciergeEmailUrl,
  encodeItineraryContext,
  ConciergeTripContext,
  ConciergeMediaItem,
  detectConciergeMediaIntent,
  requestConciergeMedia,
  getItineraryArchiveThumbnails
} from '../../services/aiConciergeService';
import { ConciergeRichText } from './ConciergeRichText';
import { parseStructuredItinerary } from '../../services/conciergeItineraryExtractor';
import { ItineraryCardView } from './concierge/ItineraryCardView';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  itineraryThumbnails?: Array<{ slug: string; name: string; url: string }>;
  media?: ConciergeMediaItem;
  mediaGenerating?: {
    destinationName: string;
    prompt: string;
    startTime: number;
  };
  suggestedActions?: Array<{
    label: string;
    actionType: 'whatsapp' | 'email' | 'planner';
    message?: string;
  }>;
}

const SESSION_STORAGE_KEY = 'mte_concierge_session_v1';
const CONCIERGE_PATHWAYS = [
  {
    title: 'Sikkim & Darjeeling',
    note: 'Tea country · mountain light',
    image: '/images/himalayas/darjeeling_kanchenjunga_view.jpg',
    prompt: 'Help me plan a 5-day Sikkim and Darjeeling journey with a relaxed pace.'
  },
  {
    title: 'North Sikkim',
    note: 'Lachung · alpine valleys',
    image: '/images/himalayas/lachung.jpg',
    prompt: 'Show me a North Sikkim route with Lachung and Yumthang Valley.'
  },
  {
    title: 'Bhutan',
    note: 'Dzongs · heritage roads',
    image: '/images/himalayas/punakha.jpg',
    prompt: 'Help me shape a Bhutan heritage journey and explain what needs desk confirmation.'
  },
  {
    title: 'Old Silk Route',
    note: 'Zuluk · high passes',
    image: '/images/himalayas/zuluk.jpg',
    prompt: 'Plan an Old Silk Route journey around Zuluk and the 32 hairpin bends.'
  }
];

const DEFAULT_WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome-1',
  sender: 'assistant',
  text:
    'Namaste! Welcome to MyTravelExpert Bagdogra Operations Desk. I am Aria, your AI Himalayan Concierge. How may I assist you with your holiday planning across Sikkim, Darjeeling, Bhutan, and the Northeast?',
  timestamp: 'Just now',
  suggestedActions: [
    { label: 'Plan 5-Day Circuit', actionType: 'planner' },
    { label: 'Sikkim & Nathula Permits', actionType: 'whatsapp', message: 'Hello MyTravelExpert! Please guide me on Sikkim & Nathula permits.' }
  ]
};

const loadInitialSession = (): { messages: ChatMessage[]; tripContext: ConciergeTripContext } => {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.messages) && parsed.messages.length > 0) {
        return {
          messages: parsed.messages,
          tripContext: parsed.tripContext || {}
        };
      }
    }
  } catch {
    // fallback
  }
  return {
    messages: [DEFAULT_WELCOME_MESSAGE],
    tripContext: {}
  };
};

export const BusinessCommunicationWidget: React.FC = () => {
  const initialSession = loadInitialSession();
  const [isOpen, setIsOpen] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'whatsapp' | 'email'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>(initialSession.messages);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentTripContext, setCurrentTripContext] = useState<ConciergeTripContext>(initialSession.tripContext);
  const [isOfflineEngine, setIsOfflineEngine] = useState(false);
  const [selectedModalMedia, setSelectedModalMedia] = useState<ConciergeMediaItem | null>(null);

  // Quick WhatsApp enquiry form state
  const [waName, setWaName] = useState('');
  const [waDestination, setWaDestination] = useState('Sikkim & Darjeeling');
  const [waNote, setWaNote] = useState('');

  // Email form state
  const [emailName, setEmailName] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [emailSubject, setEmailSubject] = useState('Himalayan Tour Enquiry');
  const [emailBody, setEmailBody] = useState('');

  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const shouldAutoScrollRef = useRef<boolean>(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);

  const closeWidget = useCallback(() => {
    setIsOpen(false);
    setIsLeaving(true);
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setIsLeaving(false);
      closeTimerRef.current = null;
    }, 240);
  }, []);

  // Synchronize session storage on message or tripContext changes
  useEffect(() => {
    try {
      sessionStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({ messages, tripContext: currentTripContext })
      );
    } catch {
      // ignore
    }
  }, [messages, currentTripContext]);

  const handleChatScroll = () => {
    const el = chatScrollRef.current;
    if (!el) return;
    shouldAutoScrollRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
  };

  useEffect(() => {
    if (activeTab === 'chat' && isOpen && shouldAutoScrollRef.current) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, activeTab, isOpen]);

  useEffect(() => {
    if (isOpen && activeTab === 'chat') {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, activeTab]);

  useEffect(() => {
    if (!isOpen) {
      if (wasOpenRef.current) triggerRef.current?.focus({ preventScroll: true });
      wasOpenRef.current = false;
      return;
    }
    wasOpenRef.current = true;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedModalMedia) {
          setSelectedModalMedia(null);
        } else if (isOpen) {
          closeWidget();
        }
      }
      if (e.key === 'Tab' && isOpen && !selectedModalMedia && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    const handleOpenConcierge = (e: Event) => {
      const detail = (e as CustomEvent<{ tab?: 'chat' | 'whatsapp' | 'email'; prompt?: string }>).detail;
      setIsLeaving(false);
      setIsOpen(true);
      if (detail?.tab) setActiveTab(detail.tab);
      else setActiveTab('chat');
      if (detail?.prompt) {
        setInputMessage(detail.prompt);
        setTimeout(() => inputRef.current?.focus(), 180);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mte-open-concierge', handleOpenConcierge);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mte-open-concierge', handleOpenConcierge);
    };
  }, [isOpen, selectedModalMedia, closeWidget]);

  const toggleWidget = () => {
    if (isOpen) closeWidget();
    else {
      setIsLeaving(false);
      setIsOpen(true);
    }
  };

  const clearChat = () => {
    const resetMsg: ChatMessage = {
      id: `welcome-${Date.now()}`,
      sender: 'assistant',
      text: 'Conversation reset. Welcome back! Which Himalayan destination or circuit are you looking to explore?',
      timestamp: 'Just now',
      suggestedActions: [
        { label: 'Open Itinerary Studio', actionType: 'planner' },
        { label: 'Connect on WhatsApp', actionType: 'whatsapp', message: 'Hello MyTravelExpert! I would like to plan a Himalayan journey.' }
      ]
    };
    setMessages([resetMsg]);
    setCurrentTripContext({});
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleActionClick = (action: { label: string; actionType: 'whatsapp' | 'email' | 'planner'; message?: string }) => {
    if (action.actionType === 'planner') {
      const encoded = encodeItineraryContext(currentTripContext);
      window.location.href = `/planner?ctx=${encoded}`;
      return;
    }
    if (action.actionType === 'whatsapp') {
      const url = buildConciergeWhatsAppUrl(action.message || 'Hello MyTravelExpert! I would like to discuss my itinerary.');
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    if (action.actionType === 'email') {
      const url = buildConciergeEmailUrl('Himalayan Holiday Enquiry', action.message || 'Please send itinerary details.');
      window.location.href = url;
    }
  };

  const handleDownloadMedia = (media: ConciergeMediaItem) => {
    try {
      const a = document.createElement('a');
      a.href = media.url;
      const ext = media.url.startsWith('data:image/svg')
        ? 'svg'
        : media.url.startsWith('data:image/png')
        ? 'png'
        : media.url.includes('.jpg') || media.url.startsWith('data:image/jpeg')
        ? 'jpg'
        : 'png';
      a.download = `${media.downloadFilename || 'mte-travel-visual'}.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      console.warn('Download error:', err);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent, directText?: string) => {
    if (e && e.preventDefault) e.preventDefault();
    const text = (directText || inputMessage).trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    const assistantId = `assistant-${Date.now() + 1}`;
    let hasInsertedStreamMsg = false;

    // Detect if user is requesting an authentic archive photo or AI concept generation
    const mediaIntent = detectConciergeMediaIntent(text);
    let initialMediaGenerating: ChatMessage['mediaGenerating'] | undefined;
    let pendingMediaPromise: Promise<ConciergeMediaItem | null> | null = null;

    if (mediaIntent.hasIntent) {
      if (mediaIntent.type === 'generate-image') {
        initialMediaGenerating = {
          destinationName: mediaIntent.destinationName,
          prompt: mediaIntent.cleanPrompt,
          startTime: Date.now()
        };
        // Launch asynchronous neural generation in parallel (never blocks text streaming)
        pendingMediaPromise = requestConciergeMedia({
          destinationSlug: mediaIntent.destinationSlug,
          customPrompt: mediaIntent.cleanPrompt,
          styleId: mediaIntent.styleId,
          isArchiveRequest: false
        }).catch((err) => {
          console.warn('Asynchronous concept generation error:', err);
          return null;
        });
      } else if (mediaIntent.type === 'archive-photo') {
        // Retrieve authentic archive photo in parallel
        pendingMediaPromise = requestConciergeMedia({
          destinationSlug: mediaIntent.destinationSlug,
          isArchiveRequest: true
        }).catch((err) => {
          console.warn('Archive photo retrieval error:', err);
          return null;
        });
      }
    }

    try {
      const res = await sendConciergeMessageStream(
        messages.map((m) => ({ id: m.id, sender: m.sender, text: m.text, timestamp: m.timestamp })),
        text,
        currentTripContext,
        (partialText) => {
          if (!partialText) return;
          if (!hasInsertedStreamMsg) {
            hasInsertedStreamMsg = true;
            setIsTyping(false);
            setMessages((prev) => [
              ...prev,
              {
                id: assistantId,
                sender: 'assistant',
                text: partialText,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                mediaGenerating: initialMediaGenerating
              }
            ]);
          } else {
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, text: partialText } : m))
            );
          }
        }
      );

      if (res.tripContext) {
        setCurrentTripContext((prev) => ({ ...prev, ...res.tripContext }));
      }
      setIsOfflineEngine(res.providerUsed === 'client-fallback' || res.providerUsed === 'local-fallback');

      const isItineraryResponse = /\bDay\s*1\b/i.test(res.text) && /\bDay\s*2\b/i.test(res.text);
      const itineraryThumbnails =
        isItineraryResponse && !mediaIntent.hasIntent ? getItineraryArchiveThumbnails(res.text) : undefined;

      const finalMsg: ChatMessage = {
        id: assistantId,
        sender: 'assistant',
        text: res.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedActions: res.actions,
        itineraryThumbnails: itineraryThumbnails && itineraryThumbnails.length > 0 ? itineraryThumbnails : undefined,
        mediaGenerating: initialMediaGenerating
      };

      setMessages((prev) =>
        hasInsertedStreamMsg
          ? prev.map((m) => (m.id === assistantId ? { ...finalMsg, media: m.media, mediaGenerating: m.media ? undefined : m.mediaGenerating } : m))
          : [...prev, finalMsg]
      );
    } catch {
      setIsOfflineEngine(true);
      const fallbackMsg: ChatMessage = {
        id: assistantId,
        sender: 'assistant',
        text:
          'Our operations desk specializes in verified circuits across Sikkim, Darjeeling, Bhutan, and the Northeast. Connect directly with our Bagdogra desk on WhatsApp for instant assistance.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedActions: [
          {
            label: 'Connect on WhatsApp',
            actionType: 'whatsapp',
            message: 'Hello MyTravelExpert! Please connect me with your Bagdogra operations desk.'
          }
        ],
        mediaGenerating: initialMediaGenerating
      };
      setMessages((prev) =>
        hasInsertedStreamMsg
          ? prev.map((m) => (m.id === assistantId ? { ...fallbackMsg, media: m.media, mediaGenerating: m.media ? undefined : m.mediaGenerating } : m))
          : [...prev, fallbackMsg]
      );
    } finally {
      setIsTyping(false);
    }

    // Attach resolved media asynchronously as soon as ready
    if (pendingMediaPromise) {
      pendingMediaPromise.then((resolvedMedia) => {
        if (!resolvedMedia) {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, mediaGenerating: undefined } : m))
          );
          return;
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  media: resolvedMedia,
                  mediaGenerating: undefined
                }
              : m
          )
        );
      });
    }
  };

  // Quick WhatsApp Dispatch
  const handleDispatchQuickWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = [
      `*Namaste MyTravelExpert Bagdogra Operations Desk!*`,
      `I have a direct enquiry from your website desk:`,
      waName ? `• *Customer Name:* ${waName}` : null,
      `• *Destination / Circuit:* ${waDestination}`,
      waNote ? `• *Enquiry Details:* ${waNote}` : null,
      ``,
      `Please connect with me and share verified travel options.`
    ].filter(Boolean);

    const url = buildDirectWhatsAppUrl(lines.join('\n'));
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Email Dispatch
  const handleDispatchEmail = (e: React.FormEvent) => {
    e.preventDefault();
    const formatted = formatGeneralContact({
      fullName: emailName || 'Himalayan Traveller',
      email: emailAddress || 'Not provided',
      subject: emailSubject,
      message: emailBody || 'Please send itinerary details and permit guidance.'
    });

    window.location.href = formatted.mailtoUrl;
  };

  return (
    <>
      <style>{`
        @keyframes mteConciergeFade { from { opacity: 0 } to { opacity: 1 } }
        @keyframes mteConciergeRise { from { opacity: 0; transform: translate3d(0,18px,0) scale(.985) } to { opacity: 1; transform: translate3d(0,0,0) scale(1) } }
        @keyframes mteConciergeFadeOut { to { opacity: 0 } }
        @keyframes mteConciergeDrop { to { opacity: 0; transform: translate3d(0,14px,0) scale(.985) } }
        .mte-concierge-backdrop { animation: mteConciergeFade .22s ease-out both; }
        .mte-concierge-dialog { animation: mteConciergeRise .36s cubic-bezier(.2,.8,.2,1) both; }
        .mte-concierge-backdrop.mte-concierge-leaving { animation: mteConciergeFadeOut .22s ease-in both; pointer-events: none; }
        .mte-concierge-dialog.mte-concierge-dialog-leaving { animation: mteConciergeDrop .22s ease-in both; }
        .mte-concierge-message { animation: mteConciergeRise .32s cubic-bezier(.2,.8,.2,1) both; }
        .mte-concierge-composer:focus-within { box-shadow: 0 0 0 3px rgba(184,139,74,.14), 0 12px 30px rgba(22,38,32,.08); border-color: rgba(184,139,74,.8); }
        .mte-concierge-composer { transition: box-shadow .24s ease, border-color .24s ease; }
        @media (prefers-reduced-motion: reduce) {
          .mte-concierge-backdrop, .mte-concierge-dialog, .mte-concierge-message { animation: none !important; }
          .mte-concierge-backdrop.mte-concierge-leaving { display: none !important; }
        }
      `}</style>
      {/* Floating Mountain Desk AI Concierge Trigger */}
      <div className="fixed bottom-20 lg:bottom-5 right-4 lg:right-5 z-40 flex items-center gap-2 group">
        {!isOpen && (
          <div className="hidden xl:group-hover:flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#162620]/95 text-[#FAF8F3] text-xs font-mono shadow-lg border border-[#B88B4A]/45 backdrop-blur-md pointer-events-none">
            <span className="w-2 h-2 rounded-full bg-[#C85A32] animate-pulse" />
            <span>Mountain Desk AI Concierge</span>
          </div>
        )}

        <button
          ref={triggerRef}
          type="button"
          onClick={toggleWidget}
          aria-label={isOpen ? 'Close communication desk' : 'Open MyTravelExpert communication desk'}
          aria-expanded={isOpen}
          className="min-h-[52px] min-w-[52px] w-[52px] h-[52px] p-3 rounded-full bg-[#162620] text-[#FAF8F3] shadow-[0_14px_36px_rgba(14,19,24,0.45)] border border-[#B88B4A]/65 hover:border-[#C85A32] hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
        >
          {isOpen ? (
            <X className="w-5 h-5 text-[#FAF8F3]" />
          ) : (
            <div className="relative">
              <MessageSquare className="w-5 h-5 text-[#B88B4A] group-hover:text-[#FAF8F3] transition-colors" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#C85A32] ring-2 ring-[#162620]" />
            </div>
          )}
        </button>
      </div>

      {/* Mountain Desk AI Concierge Drawer (Cloudline & Cedar) */}
      {(isOpen || isLeaving) && (
        <div className={`mte-concierge-backdrop fixed inset-0 z-[80] flex items-end justify-end bg-[#07110e]/55 backdrop-blur-[3px] sm:p-4 lg:p-5 ${isLeaving ? 'mte-concierge-leaving' : ''}`}>
        <section
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="concierge-heading"
          inert={isLeaving ? true : undefined}
          className={`mte-concierge-dialog relative w-full h-[100dvh] sm:h-[min(800px,calc(100dvh-2rem))] sm:w-[min(560px,calc(100vw-2rem))] bg-[#f7f4ed] sm:rounded-[26px] shadow-[0_28px_100px_rgba(7,17,14,.55)] border border-[#B88B4A]/45 flex flex-col overflow-hidden font-sans ${isLeaving ? 'mte-concierge-dialog-leaving' : ''}`}
        >
          {/* Header */}
          <header className="relative isolate px-4 pt-4 pb-3 sm:px-5 sm:pt-5 bg-[#10231d] text-[#FAF8F3] border-b border-[#B88B4A]/35 shrink-0 overflow-hidden">
            <img
              src="/images/himalayas/darjeeling_kanchenjunga_view.jpg"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 -z-10 h-full w-full object-cover object-center opacity-[.19] mix-blend-luminosity"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#10231d] via-[#10231d]/95 to-[#10231d]/65" />
            <div className="flex items-start justify-between">
              <div>
                <div className="font-mono text-[9px] uppercase tracking-[.24em] text-[#d3b579] mb-1.5">
                  Your mountain desk · Bagdogra IXB
                </div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h2 id="concierge-heading" className="font-serif font-medium text-xl sm:text-2xl tracking-wide text-[#FAF8F3]">
                    Mountain Desk Concierge
                  </h2>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-[#0D1915] text-[#B88B4A] border border-[#B88B4A]/40">
                    <Sparkles className="w-3 h-3 text-[#C85A32]" />
                    AI Concierge
                  </span>
                </div>
                <p className="text-xs text-[#FAF8F3]/80 flex items-center gap-1.5 font-mono">
                  <MapPin className="w-3.5 h-3.5 text-[#B88B4A]" />
                  Routes, permits &amp; considered journeys
                </p>
              </div>

              <div className="flex items-center gap-1">
                {activeTab === 'chat' && (
                  <button
                    type="button"
                    onClick={clearChat}
                    title="Reset conversation"
                    className="p-2 rounded-lg text-[#FAF8F3]/70 hover:text-[#FAF8F3] hover:bg-white/10 transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeWidget}
                  aria-label="Minimize communication desk"
                  title="Minimize"
                  className="min-w-[40px] min-h-[44px] rounded-lg text-[#FAF8F3]/70 hover:text-[#FAF8F3] hover:bg-white/10 transition flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={toggleWidget}
                  aria-label="Close desk dialog"
                  className="min-w-[44px] min-h-[44px] p-2 rounded-lg text-[#FAF8F3]/70 hover:text-[#FAF8F3] hover:bg-white/10 transition flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Context Chip */}
            {currentTripContext.destination && (
              <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs bg-white/10 text-white font-mono">
                <Compass className="w-3.5 h-3.5 text-[#B88B4A]" />
                Planning: <strong>{currentTripContext.destination}</strong>
                {currentTripContext.durationDays ? ` · ${currentTripContext.durationDays} Days` : ''}
              </div>
            )}

            {/* Tab Navigation */}
            <div role="tablist" aria-label="Ways to reach the Mountain Desk" className="flex items-center gap-1.5 mt-3 pt-2 border-t border-white/10 text-xs sm:text-sm font-mono">
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                role="tab"
                aria-selected={activeTab === 'chat'}
                className={`flex-1 py-2 px-2.5 rounded-lg text-center transition cursor-pointer font-medium ${
                  activeTab === 'chat'
                    ? 'bg-[#B88B4A] text-[#162620] font-bold shadow-xs'
                    : 'text-[#FAF8F3]/75 hover:text-[#FAF8F3] hover:bg-white/5'
                }`}
              >
                AI Assistant
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('whatsapp')}
                role="tab"
                aria-selected={activeTab === 'whatsapp'}
                className={`flex-1 py-2 px-2.5 rounded-lg text-center transition cursor-pointer font-medium ${
                  activeTab === 'whatsapp'
                    ? 'bg-[#B88B4A] text-[#162620] font-bold shadow-xs'
                    : 'text-[#FAF8F3]/75 hover:text-[#FAF8F3] hover:bg-white/5'
                }`}
              >
                WhatsApp Desk
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('email')}
                role="tab"
                aria-selected={activeTab === 'email'}
                className={`flex-1 py-2 px-2.5 rounded-lg text-center transition cursor-pointer font-medium ${
                  activeTab === 'email'
                    ? 'bg-[#B88B4A] text-[#162620] font-bold shadow-xs'
                    : 'text-[#FAF8F3]/75 hover:text-[#FAF8F3] hover:bg-white/5'
                }`}
              >
                Email Desk
              </button>
            </div>
          </header>

          {/* TAB 1: AI Chat Assistant */}
          {activeTab === 'chat' && (
            <div className="flex-1 flex flex-col justify-between overflow-hidden bg-[#FAF8F3]">
              {isOfflineEngine && (
                <div role="status" className="mx-4 mt-3 sm:mx-5 rounded-xl border border-[#B88B4A]/35 bg-[#B88B4A]/10 px-3 py-2 text-xs text-[#162620]">
                  Live desk connection is unavailable. Showing local travel guidance; confirm current details with the Bagdogra team.
                </div>
              )}
              {/* Message History */}
              <div
                ref={chatScrollRef}
                onScroll={handleChatScroll}
                role="log"
                aria-live="polite"
                aria-relevant="additions text"
                aria-label="Concierge conversation"
                className="flex-1 px-4 py-5 sm:px-5 overflow-y-auto space-y-4 scroll-smooth"
              >
                {messages.map((m, messageIndex) => (
                  <div
                    key={m.id}
                    style={{ animationDelay: `${Math.min(messageIndex, 5) * 35}ms` }}
                    className={`mte-concierge-message flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    {m.sender === 'assistant' && (
                      <span className="ml-1 mb-1.5 font-mono text-[9px] uppercase tracking-[.18em] text-[#64766e]">
                        Aria · Mountain Desk
                      </span>
                    )}
                    <div
                      className={`max-w-[94%] sm:max-w-[90%] rounded-[20px] p-4 sm:p-[18px] text-[15px] sm:text-[15.5px] leading-[1.7] ${
                        m.sender === 'user'
                          ? 'bg-gradient-to-br from-[#23483b] to-[#142b23] text-[#FAF8F3] rounded-br-[5px] shadow-[0_12px_32px_rgba(18,47,38,.18)]'
                          : 'bg-white text-[#162620] border border-[#162620]/[.08] border-l-2 border-l-[#B88B4A] rounded-bl-[5px] shadow-[0_10px_28px_rgba(18,47,38,.065)]'
                      }`}
                    >
                      {/* 1. Concise Rich-Text Narrative */}
                      <ConciergeRichText text={m.text} isUser={m.sender === 'user'} />

                      {/* 2. Structured ChatGPT-Quality Visual Itinerary Presentation */}
                      {m.sender === 'assistant' && (() => {
                        const parsedItinerary = parseStructuredItinerary(m.text);
                        if (!parsedItinerary) return null;
                        return (
                          <ItineraryCardView
                            data={parsedItinerary}
                            onOpenStudio={() => {
                              window.location.href = `/planner?ctx=${encodeItineraryContext(currentTripContext)}`;
                            }}
                            onWhatsAppQuote={(customMsg) => {
                              window.open(buildConciergeWhatsAppUrl(customMsg), '_blank', 'noopener,noreferrer');
                            }}
                          />
                        );
                      })()}

                      {/* 3. Fallback Visual Destination Strip (When no structured days parsed) */}
                      {m.itineraryThumbnails && m.itineraryThumbnails.length > 0 && !m.media && !parseStructuredItinerary(m.text) && (
                        <div className="mt-2.5 rounded-xl border border-[#162620]/15 bg-[#FAF8F3] overflow-hidden">
                          <div className="px-2.5 py-1 bg-[#162620]/5 border-b border-[#162620]/10 flex items-center justify-between text-[9.5px] font-mono">
                            <span className="inline-flex items-center gap-1 font-bold text-[#162620]">
                              <CheckCircle2 className="w-3 h-3 text-[#B88B4A]" />
                              DESTINATION ARCHIVE PHOTOS
                            </span>
                            <span className="text-[#162620]/60">Verified Regional Library</span>
                          </div>
                          <div className={`grid gap-1.5 p-2 ${m.itineraryThumbnails.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                            {m.itineraryThumbnails.map((thumb) => (
                              <div key={thumb.slug} className="relative rounded-lg overflow-hidden aspect-[16/10] bg-slate-900">
                                <img
                                  src={thumb.url}
                                  alt={thumb.name}
                                  loading="lazy"
                                  className="w-full h-full object-cover"
                                />
                                <div className="absolute bottom-1 left-1 right-1 bg-black/60 backdrop-blur-xs text-white text-[9px] px-1.5 py-0.5 rounded font-mono truncate">
                                  {thumb.name}
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="px-2 py-1.5 bg-white border-t border-[#162620]/10 flex flex-wrap items-center justify-between gap-1.5 text-[10.5px]">
                            <button
                              type="button"
                              onClick={() => handleSendMessage(undefined, 'Show me the full detailed itinerary')}
                              className="px-2 py-1 rounded bg-[#B88B4A]/10 hover:bg-[#B88B4A]/20 text-[#162620] font-semibold transition cursor-pointer"
                            >
                              View Full Itinerary
                            </button>
                            <div className="flex items-center gap-1.5">
                              <a
                                href={`/planner?ctx=${encodeItineraryContext(currentTripContext)}`}
                                className="px-2 py-1 rounded hover:bg-[#B88B4A]/10 text-[#162620] font-semibold inline-flex items-center gap-1 transition"
                              >
                                <ExternalLink className="w-3 h-3 text-[#B88B4A]" /> Studio
                              </a>
                              <a
                                href={buildConciergeWhatsAppUrl('Hello MyTravelExpert! Please share details for this Himalayan itinerary.')}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2 py-1 rounded bg-[#162620] text-white hover:bg-[#20362e] font-semibold transition"
                              >
                                WhatsApp
                              </a>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Active Asynchronous Visual Generation Shimmer */}
                      {m.mediaGenerating && (
                        <div className="mt-2.5 rounded-xl border border-[#B88B4A]/30 bg-[#B88B4A]/10 p-2.5 space-y-2 animate-pulse">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-[#162620]">
                            <span className="inline-flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5 animate-spin text-[#C85A32]" />
                              Synthesizing Visual Concept…
                            </span>
                            <span className="text-[9px] font-mono bg-white/60 px-1.5 py-0.5 rounded text-[#162620]">
                              {m.mediaGenerating.destinationName}
                            </span>
                          </div>
                          <div className="relative h-20 w-full rounded-lg overflow-hidden bg-gradient-to-r from-[#B88B4A]/10 via-[#B88B4A]/20 to-[#B88B4A]/10 flex flex-col items-center justify-center text-center p-2">
                            <span className="text-[10px] font-medium text-[#162620]">
                              Synthesizing mountain horizons & regional alpenglow…
                            </span>
                            <span className="text-[9px] text-[#162620]/60 font-mono mt-0.5">
                              Asynchronous neural generation · Live chat responsive
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Completed In-Chat Visual Media Card */}
                      {m.media && (
                        <div className="mt-2.5 rounded-xl border border-[#162620]/15 bg-white shadow-xs overflow-hidden group">
                          {/* Badge Header Strip */}
                          <div className="px-2.5 py-1.5 bg-[#FAF8F3] border-b border-[#162620]/10 flex items-center justify-between text-[9.5px] font-mono">
                            <span
                              className={`inline-flex items-center gap-1 font-bold ${
                                m.media.type === 'neural-concept'
                                  ? 'text-[#C85A32]'
                                  : m.media.type === 'archive-photo'
                                  ? 'text-[#162620]'
                                  : 'text-[#B88B4A]'
                              }`}
                            >
                              {m.media.type === 'neural-concept' && <Sparkles className="w-3 h-3 text-[#C85A32]" />}
                              {m.media.type === 'archive-photo' && <CheckCircle2 className="w-3 h-3 text-[#B88B4A]" />}
                              {m.media.type === 'procedural-illustration' && <Compass className="w-3 h-3 text-[#B88B4A]" />}
                              {m.media.badge}
                            </span>
                            <span className="text-[#162620]/60 font-medium">
                              {m.media.cached
                                ? '⚡ Cached'
                                : m.media.generationMs !== undefined
                                ? `⚡ ${(m.media.generationMs / 1000).toFixed(2)}s`
                                : 'Instant'}
                            </span>
                          </div>

                          {/* Image Display */}
                          <button
                            type="button"
                            aria-label={`View ${m.media.destinationName} image fullscreen`}
                            className="relative block w-full overflow-hidden cursor-pointer bg-slate-900 group focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B88B4A]"
                            onClick={() => setSelectedModalMedia(m.media || null)}
                          >
                            <img
                              src={m.media.url}
                              alt={m.media.caption}
                              loading="lazy"
                              className="w-full h-auto max-h-48 object-cover transition-transform duration-300 group-hover:scale-102"
                            />
                            <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-white text-xs font-semibold">
                              <Maximize2 className="w-3.5 h-3.5" /> Fullscreen
                            </span>
                            <span className="absolute bottom-1.5 left-1.5 bg-black/60 backdrop-blur-xs text-white text-[9px] px-1.5 py-0.5 rounded font-mono">
                              {m.media.destinationName}
                            </span>
                          </button>

                          {/* Truthful Attribution & Disclaimer Banner */}
                          <div className="px-2.5 py-1.5 bg-[#FAF8F3] border-t border-[#162620]/10 text-[9.5px] text-[#162620]/80 leading-tight">
                            <p>{m.media.disclaimer}</p>
                          </div>

                          {/* Actions Toolbar */}
                          <div className="px-2 py-1.5 bg-white border-t border-[#162620]/10 flex items-center justify-between text-[10.5px]">
                            <button
                              type="button"
                              onClick={() => setSelectedModalMedia(m.media || null)}
                              className="px-2 py-1 rounded hover:bg-[#B88B4A]/10 text-[#162620] font-semibold flex items-center gap-1 transition cursor-pointer"
                            >
                              <Eye className="w-3 h-3 text-[#B88B4A]" /> View
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownloadMedia(m.media!)}
                              className="px-2 py-1 rounded hover:bg-[#B88B4A]/10 text-[#162620] font-semibold flex items-center gap-1 transition cursor-pointer"
                            >
                              <Download className="w-3 h-3 text-[#B88B4A]" /> Download
                            </button>
                            <a
                              href={`/planner?dest=${encodeURIComponent(m.media.destinationName)}`}
                              className="px-2 py-1 rounded hover:bg-[#B88B4A]/10 text-[#162620] font-semibold flex items-center gap-1 transition"
                            >
                              <ExternalLink className="w-3 h-3 text-[#B88B4A]" /> Studio
                            </a>
                          </div>
                        </div>
                      )}

                      <span className={`block text-xs mt-1.5 ${m.sender === 'user' ? 'text-white/70' : 'text-[#162620]/60'} font-mono`}>
                        {m.timestamp}
                      </span>
                    </div>

                    {/* Action Pills */}
                    {m.suggestedActions && m.suggestedActions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2 max-w-[90%]">
                        {m.suggestedActions.map((act, aIdx) => (
                          <button
                            key={`act-${aIdx}`}
                            type="button"
                            onClick={() => handleActionClick(act)}
                            className="px-3 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold bg-white border border-[#B88B4A]/40 text-[#162620] hover:bg-[#B88B4A] hover:text-[#162620] transition shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            {act.actionType === 'planner' && <Compass className="w-3.5 h-3.5 text-[#B88B4A]" />}
                            {act.actionType === 'whatsapp' && <MessageSquare className="w-3.5 h-3.5 text-[#25D366]" />}
                            {act.actionType === 'email' && <Mail className="w-3.5 h-3.5 text-[#C85A32]" />}
                            {act.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {messages.length === 1 && !isTyping && (
                  <section aria-label="Explore a Himalayan journey" className="mte-concierge-pathways -mx-1">
                    <div className="flex items-end justify-between gap-3 px-1 mb-2.5">
                      <div>
                        <p className="font-mono text-[9px] uppercase tracking-[.2em] text-[#9a7946]">A good place to begin</p>
                        <h3 className="mt-0.5 font-serif text-lg text-[#162620]">Choose your first horizon</h3>
                      </div>
                      <span className="pb-1 text-[10px] font-mono text-[#162620]/55">Swipe to explore</span>
                    </div>
                    <div className="flex gap-2.5 overflow-x-auto snap-x snap-mandatory scroll-px-1 px-1 pb-2">
                      {CONCIERGE_PATHWAYS.map((pathway) => (
                        <button
                          key={pathway.title}
                          type="button"
                          onClick={() => handleSendMessage(undefined, pathway.prompt)}
                          className="mte-concierge-pathway group relative isolate min-h-[144px] w-[72%] max-w-[238px] shrink-0 snap-start overflow-hidden rounded-2xl border border-[#B88B4A]/30 text-left shadow-[0_8px_24px_rgba(22,38,32,.12)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88B4A]"
                        >
                          <img src={pathway.image} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                          <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0b1713]/95 via-[#0b1713]/28 to-transparent" />
                          <span className="absolute right-3 top-3 rounded-full border border-white/35 bg-[#10231d]/55 px-2 py-1 font-mono text-[8px] uppercase tracking-wider text-white backdrop-blur-sm">Explore</span>
                          <span className="absolute inset-x-3 bottom-3">
                            <span className="block font-serif text-xl leading-tight text-white">{pathway.title}</span>
                            <span className="mt-1 block text-[10px] tracking-wide text-white/78">{pathway.note}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {isTyping && (
                  <div role="status" aria-label="Aria is composing a response" className="flex items-center gap-2 p-3.5 rounded-2xl rounded-bl-[5px] bg-white border border-[#162620]/10 w-fit text-[#66766f] shadow-xs">
                    <span className="w-2 h-2 rounded-full bg-[#B88B4A] animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-[#B88B4A] animate-bounce [animation-delay:0.2s]" />
                    <span className="w-2 h-2 rounded-full bg-[#B88B4A] animate-bounce [animation-delay:0.4s]" />
                    <span className="ml-1 font-mono text-[10px] uppercase tracking-widest">Considering your route</span>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input & Toolbar */}
              <div className="p-3 sm:px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-white border-t border-[#162620]/10 shrink-0 space-y-2">
                {messages.length <= 2 && (
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 text-xs">
                    {[
                      '5-Day Sikkim & Nathula',
                      'Darjeeling Sunrise Itinerary',
                      'Zuluk Silk Route',
                      'Bhutan SDF & Permit Rules',
                      'Innova Crysta to Gangtok'
                    ].map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => {
                          setInputMessage(prompt);
                          inputRef.current?.focus();
                        }}
                        className="px-2.5 py-1 rounded-full bg-[#FAF8F3] hover:bg-[#F4F0E8] border border-[#162620]/14 text-[#162620] whitespace-nowrap cursor-pointer transition font-mono text-[11px]"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                )}
                <form onSubmit={handleSendMessage} className="flex items-end gap-2">
                  <label className="sr-only" htmlFor="concierge-message">Message the Mountain Desk Concierge</label>
                  <input
                    id="concierge-message"
                    ref={inputRef}
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Ask about a route, permit or journey…"
                    className="mte-concierge-composer flex-1 min-h-[50px] rounded-2xl border border-[#162620]/15 px-4 text-sm sm:text-base text-[#162620] bg-[#f7f4ed] placeholder:text-sm sm:placeholder:text-base placeholder:text-[#162620]/55 focus:outline-none focus:ring-2 focus:ring-[#B88B4A] focus:border-transparent"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    disabled={!inputMessage.trim() || isTyping}
                    className="min-h-[50px] min-w-[50px] rounded-2xl bg-[#162620] text-[#FAF8F3] hover:bg-[#20362e] disabled:opacity-40 transition flex items-center justify-center cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88B4A]"
                  >
                    <Send className="w-4 h-4 text-[#B88B4A]" />
                  </button>
                </form>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#162620]/72 font-mono px-1 pt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#B88B4A]" />
                    Bespoke Desk · Zero-Price Policy
                  </span>
                  <div className="flex items-center gap-3">
                    <a
                      href="/contact"
                      className="text-[#162620] hover:text-[#C85A32] hover:underline font-semibold"
                    >
                      Contact Form
                    </a>
                    <a
                      href={`/planner?ctx=${encodeItineraryContext(currentTripContext)}`}
                      className="text-[#B88B4A] hover:underline inline-flex items-center gap-1 font-semibold"
                    >
                      Studio <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: WhatsApp Desk */}
          {activeTab === 'whatsapp' && (
            <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#FAF8F3]">
              <div className="p-3.5 rounded-xl bg-[#B88B4A]/10 border border-[#B88B4A]/25 text-sm text-[#162620]">
                <strong className="block text-[#162620] mb-1 font-semibold">Direct Operational WhatsApp Desk</strong>
                Chat directly with our senior mountain coordinators at Bagdogra Airport: <strong>+91 8001247778</strong>.
              </div>

              <form onSubmit={handleDispatchQuickWhatsApp} className="space-y-3.5 text-sm">
                <div>
                  <label className="font-semibold text-[#162620] block mb-1.5 text-sm">Your Name</label>
                  <input
                    type="text"
                    value={waName}
                    onChange={(e) => setWaName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full min-h-[44px] rounded-lg border border-[#162620]/20 px-3.5 bg-white text-sm sm:text-base text-[#162620] focus:outline-none focus:border-[#B88B4A]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#162620] block mb-1.5 text-sm">Destination / Circuit</label>
                  <select
                    value={waDestination}
                    onChange={(e) => setWaDestination(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-[#162620]/20 px-3.5 bg-white text-sm sm:text-base text-[#162620] focus:outline-none focus:border-[#B88B4A]"
                  >
                    <option value="Sikkim & Darjeeling">Sikkim &amp; Darjeeling</option>
                    <option value="North Sikkim (Lachung/Gurudongmar)">North Sikkim</option>
                    <option value="Bhutan Cultural Circuit">Kingdom of Bhutan</option>
                    <option value="Old Silk Route & Zuluk">Old Silk Route &amp; Zuluk</option>
                    <option value="Dooars Wildlife & Tea Safari">Dooars Wildlife</option>
                    <option value="Northeast (Assam/Meghalaya/Arunachal)">Northeast India</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-[#162620] block mb-1.5 text-sm">Enquiry Notes / Travel Dates</label>
                  <textarea
                    rows={3}
                    value={waNote}
                    onChange={(e) => setWaNote(e.target.value)}
                    placeholder="e.g. Travel dates, number of guests, cab requirements"
                    className="w-full rounded-lg border border-[#162620]/20 p-3 bg-white resize-none text-sm sm:text-base text-[#162620] focus:outline-none focus:border-[#B88B4A]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[46px] rounded-xl bg-[#B88B4A] text-[#162620] font-bold uppercase tracking-wider text-sm hover:bg-[#c99a55] transition flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <MessageSquare className="w-4 h-4" /> Start WhatsApp Chat
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: Email Desk */}
          {activeTab === 'email' && (
            <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#FAF8F3]">
              <div className="p-3.5 rounded-xl bg-[#162620]/5 border border-[#162620]/15 text-sm text-[#162620]">
                <strong className="block text-[#162620] mb-1 font-semibold">Official Written Quotation Request</strong>
                Sent directly to: <strong>infomytravelexpert4306@gmail.com</strong>.
              </div>

              <form onSubmit={handleDispatchEmail} className="space-y-3.5 text-sm">
                <div>
                  <label className="font-semibold text-[#162620] block mb-1.5 text-sm">Your Name</label>
                  <input
                    type="text"
                    value={emailName}
                    onChange={(e) => setEmailName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full min-h-[44px] rounded-lg border border-[#162620]/20 px-3.5 bg-white text-sm sm:text-base text-[#162620] focus:outline-none focus:border-[#B88B4A]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#162620] block mb-1.5 text-sm">Your Email</label>
                  <input
                    type="email"
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    placeholder="e.g. yourname@example.com"
                    className="w-full min-h-[44px] rounded-lg border border-[#162620]/20 px-3.5 bg-white text-sm sm:text-base text-[#162620] focus:outline-none focus:border-[#B88B4A]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#162620] block mb-1.5 text-sm">Subject</label>
                  <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-[#162620]/20 px-3.5 bg-white text-sm sm:text-base text-[#162620] focus:outline-none focus:border-[#B88B4A]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#162620] block mb-1.5 text-sm">Message</label>
                  <textarea
                    rows={3}
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    placeholder="Specify dates, party size, and requirements..."
                    className="w-full rounded-lg border border-[#162620]/20 p-3 bg-white resize-none text-sm sm:text-base text-[#162620] focus:outline-none focus:border-[#B88B4A]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[46px] rounded-xl bg-[#162620] text-white font-bold uppercase tracking-wider text-sm hover:bg-[#20362e] transition flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <Mail className="w-4 h-4 text-[#B88B4A]" /> Launch Email Client
                </button>
              </form>
            </div>
          )}
        </section>
        </div>
      )}

      {/* Fullscreen Media Modal Viewer */}
      {selectedModalMedia && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-sm"
          onClick={() => setSelectedModalMedia(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#162620] text-[#FAF8F3] rounded-2xl overflow-hidden shadow-2xl border border-[#B88B4A]/30 flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-4 py-3 bg-[#0D1915] flex items-center justify-between border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2">
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                    selectedModalMedia.type === 'neural-concept'
                      ? 'bg-[#C85A32]/25 text-[#C85A32] border border-[#C85A32]/30'
                      : selectedModalMedia.type === 'archive-photo'
                      ? 'bg-[#B88B4A]/25 text-[#B88B4A] border border-[#B88B4A]/30'
                      : 'bg-white/20 text-white border border-white/30'
                  }`}
                >
                  {selectedModalMedia.badge}
                </span>
                <span className="text-xs font-semibold text-white/90 truncate">
                  {selectedModalMedia.destinationName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedModalMedia(null)}
                aria-label="Close image viewer"
                className="p-1.5 rounded-lg hover:bg-white/10 text-white/70 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Visual Canvas Container */}
            <div className="flex-1 min-h-0 flex items-center justify-center bg-black/60 p-3 overflow-hidden">
              <img
                src={selectedModalMedia.url}
                alt={selectedModalMedia.caption}
                className="max-h-[60vh] w-auto max-w-full object-contain rounded-lg shadow-lg"
              />
            </div>

            {/* Modal Footer with Attribution & Controls */}
            <div className="p-4 bg-[#162620] border-t border-white/10 space-y-2.5 shrink-0">
              <p className="text-xs text-white/85 leading-relaxed">
                {selectedModalMedia.disclaimer}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
                <span className="text-[11px] font-mono text-white/60">
                  {selectedModalMedia.type === 'archive-photo'
                    ? 'MyTravelExpert Regional Himalayan Archives'
                    : `Provider: ${selectedModalMedia.provider} · Render: ${
                        selectedModalMedia.generationMs ? (selectedModalMedia.generationMs / 1000).toFixed(2) : 0
                      }s`}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadMedia(selectedModalMedia)}
                    className="px-3 py-1.5 rounded-lg bg-[#B88B4A] hover:bg-[#c99a55] text-[#162620] font-semibold flex items-center gap-1.5 transition text-xs cursor-pointer shadow"
                  >
                    <Download className="w-3.5 h-3.5" /> Download Visual
                  </button>
                  <a
                    href={`/planner?dest=${encodeURIComponent(selectedModalMedia.destinationName)}`}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold flex items-center gap-1.5 transition text-xs"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#B88B4A]" /> Open in Studio
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
