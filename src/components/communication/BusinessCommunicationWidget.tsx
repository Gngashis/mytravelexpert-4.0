import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  MessageSquare,
  Mail,
  X,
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
  Minus,
  Mountain,
  ArrowUpRight,
  Route,
  Wind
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
import './AriaConcierge.css';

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
    'Namaste. I’m Aria — your Himalayan journey companion. Tell me what kind of mountain feeling you’re looking for, and I’ll help shape a thoughtful route from our Bagdogra desk.',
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
  const [isMaximized, setIsMaximized] = useState(false);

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
    if (activeTab !== 'chat' || !isOpen) return;
    const isFirstOpen =
      messages.length === 1 &&
      messages[0]?.sender === 'assistant' &&
      messages[0]?.id.startsWith('welcome-') &&
      !isTyping;
    if (isFirstOpen) {
      if (chatScrollRef.current) chatScrollRef.current.scrollTop = 0;
      return;
    }
    if (shouldAutoScrollRef.current) chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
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

      // Add verified archive context whenever the response names a known destination,
      // not only for full itineraries. Simple answers remain text-only when no match exists.
      const itineraryThumbnails =
        !mediaIntent.hasIntent ? getItineraryArchiveThumbnails(res.text).slice(0, 3) : undefined;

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
        @keyframes mteConciergeFadeOut { to { opacity: 0 } }
        @keyframes mteConciergeDrop { to { opacity: 0; transform: translate3d(0,14px,0) scale(.985) } }
        .mte-concierge-backdrop.mte-concierge-leaving { animation: mteConciergeFadeOut .22s ease-in both; pointer-events: none; }
        .mte-concierge-dialog.mte-concierge-dialog-leaving { animation: mteConciergeDrop .22s ease-in both; }
        @media (prefers-reduced-motion: reduce) {
          .mte-concierge-backdrop.mte-concierge-leaving { display: none !important; }
        }
      `}</style>
      {/* Floating Mountain Desk AI Concierge Trigger */}
      <div className="fixed bottom-20 lg:bottom-5 right-4 lg:right-5 z-40 flex items-center gap-2 group">
        {!isOpen && (
          <div className="hidden xl:group-hover:flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0b1915]/94 text-[#FAF8F3] text-xs font-mono shadow-[0_12px_40px_rgba(8,20,16,.28)] border border-[#B88B4A]/35 backdrop-blur-xl pointer-events-none">
            <span className="w-1.5 h-1.5 rounded-full bg-[#d5a65c] shadow-[0_0_12px_#d5a65c]" />
            <span>Ask Aria · Himalayan Concierge</span>
          </div>
        )}

        <button
          ref={triggerRef}
          type="button"
          onClick={toggleWidget}
          aria-label={isOpen ? 'Close communication desk' : 'Open MyTravelExpert communication desk'}
          aria-expanded={isOpen}
          className="aria-trigger aria-trigger-mark relative min-h-[58px] min-w-[58px] w-[58px] h-[58px] p-3 rounded-full text-[#FAF8F3] shadow-[0_18px_46px_rgba(8,24,18,.42)] border border-[#E9D7B7]/55 hover:border-[#FAF8F3] hover:scale-[1.04] active:scale-95 transition-all flex items-center justify-center cursor-pointer"
        >
          {isOpen ? (
            <X className="w-5 h-5 text-[#FAF8F3]" />
          ) : (
            <div className="relative">
              <Mountain className="w-5 h-5 text-[#FAF8F3]" strokeWidth={1.65} />
              <span className="absolute -top-1.5 -right-1.5 w-2.5 h-2.5 rounded-full bg-[#d5a65c] ring-2 ring-[#10231d] shadow-[0_0_10px_#d5a65c]" />
            </div>
          )}
        </button>
      </div>

      {/* Mountain Desk AI Concierge Drawer (Cloudline & Cedar) */}
      {(isOpen || isLeaving) && (
        <div className={`mte-concierge-backdrop fixed inset-0 z-[80] flex items-end justify-end bg-[#06110d]/68 backdrop-blur-[8px] sm:p-4 lg:p-5 ${isLeaving ? 'mte-concierge-leaving' : ''}`}>
        <section
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="concierge-heading"
          inert={isLeaving ? true : undefined}
          className={`aria-shell mte-concierge-dialog relative w-full h-[100dvh] ${isMaximized ? 'sm:h-[calc(100dvh-2rem)] sm:w-[min(1040px,calc(100vw-2rem))]' : 'sm:h-[min(840px,calc(100dvh-2rem))] sm:w-[min(720px,calc(100vw-2rem))]'} bg-[#f5f0e7] sm:rounded-[30px] shadow-[0_32px_120px_rgba(3,14,10,.62)] border border-[#E9D7B7]/40 flex flex-col overflow-hidden font-sans transition-[width,height] duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${isLeaving ? 'mte-concierge-dialog-leaving' : ''}`}
        >
          {/* Aria atmospheric command header */}
          <header className="relative isolate px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3 sm:px-6 sm:pt-5 bg-[#0b1b16] text-[#FAF8F3] border-b border-[#E9D7B7]/20 shrink-0 overflow-hidden">
            <img
              src="/images/himalayas/darjeeling_kanchenjunga_view.jpg"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 -z-20 h-full w-full object-cover object-[center_42%] opacity-[.30] saturate-[.72]"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#081712] via-[#0b1b16]/95 to-[#17352a]/78" />
            <svg className="aria-header-contour absolute inset-x-0 bottom-0 -z-[5] h-14 w-full opacity-30" viewBox="0 0 720 80" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 63 C72 52 103 66 165 43 S274 18 330 45 S439 65 493 36 S608 15 720 48" fill="none" stroke="#e9d7b7" strokeWidth="1" />
              <path d="M0 73 C92 60 139 76 215 53 S331 32 389 57 S509 74 576 46 S665 34 720 56" fill="none" stroke="#b88b4a" strokeWidth=".7" />
            </svg>
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="aria-avatar relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-[#E9D7B7]/30">
                  <Mountain className="h-5 w-5 text-[#E9D7B7]" strokeWidth={1.5} />
                  <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-[#0b1b16] bg-[#d5a65c]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 id="concierge-heading" className="font-serif-display text-[26px] leading-none tracking-[-.02em] text-[#FAF8F3]">
                      Aria
                    </h2>
                    <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[#E9D7B7]/25 bg-white/[.07] px-2 py-1 font-mono text-[8px] uppercase tracking-[.18em] text-[#E9D7B7] backdrop-blur-md">
                      <Wind className="h-2.5 w-2.5" /> Himalayan intelligence
                    </span>
                  </div>
                  <p className="mt-1 truncate font-mono text-[9px] uppercase tracking-[.19em] text-white/62">
                    Journey companion · Bagdogra IXB
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {activeTab === 'chat' && (
                  <button
                    type="button"
                    onClick={clearChat}
                    title="Reset conversation"
                    aria-label="Reset conversation"
                    className="grid min-h-11 min-w-11 place-items-center rounded-xl text-[#FAF8F3]/60 hover:text-[#FAF8F3] hover:bg-white/10 transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsMaximized((value) => !value)}
                  aria-label={isMaximized ? 'Restore concierge window' : 'Maximize concierge window'}
                  title={isMaximized ? 'Restore' : 'Maximize'}
                  className="hidden sm:grid min-h-11 min-w-11 place-items-center rounded-xl text-[#FAF8F3]/60 hover:text-[#FAF8F3] hover:bg-white/10 transition cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={closeWidget}
                  aria-label="Minimize communication desk"
                  title="Minimize"
                    className="min-w-[44px] min-h-[44px] rounded-xl text-[#FAF8F3]/60 hover:text-[#FAF8F3] hover:bg-white/10 transition flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={toggleWidget}
                  aria-label="Close desk dialog"
                    className="min-w-[44px] min-h-[44px] p-2 rounded-xl text-[#FAF8F3]/60 hover:text-[#FAF8F3] hover:bg-white/10 transition flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="mt-3 flex items-center gap-2">
              <div role="tablist" aria-label="Ways to reach the Mountain Desk" className="flex flex-1 items-center gap-1 rounded-2xl border border-white/10 bg-black/15 p-1 text-[10px] sm:text-xs font-mono backdrop-blur-md">
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                role="tab"
                aria-selected={activeTab === 'chat'}
                className={`flex-1 min-h-[44px] py-2.5 px-2.5 rounded-xl text-center transition cursor-pointer font-medium flex items-center justify-center ${
                  activeTab === 'chat'
                    ? 'bg-[#E9D7B7] text-[#10231d] font-bold shadow-[0_5px_18px_rgba(0,0,0,.2)]'
                    : 'text-[#FAF8F3]/75 hover:text-[#FAF8F3] hover:bg-white/5'
                }`}
              >
                Conversation
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('whatsapp')}
                role="tab"
                aria-selected={activeTab === 'whatsapp'}
                className={`flex-1 min-h-[44px] py-2.5 px-2.5 rounded-xl text-center transition cursor-pointer font-medium flex items-center justify-center ${
                  activeTab === 'whatsapp'
                    ? 'bg-[#E9D7B7] text-[#10231d] font-bold shadow-[0_5px_18px_rgba(0,0,0,.2)]'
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
                className={`flex-1 min-h-[44px] py-2.5 px-2.5 rounded-xl text-center transition cursor-pointer font-medium flex items-center justify-center ${
                  activeTab === 'email'
                    ? 'bg-[#E9D7B7] text-[#10231d] font-bold shadow-[0_5px_18px_rgba(0,0,0,.2)]'
                    : 'text-[#FAF8F3]/75 hover:text-[#FAF8F3] hover:bg-white/5'
                }`}
              >
                Email Desk
              </button>
              </div>
              {currentTripContext.destination && (
                <div className="hidden md:inline-flex max-w-[190px] items-center gap-1.5 rounded-xl border border-[#E9D7B7]/25 bg-white/[.07] px-3 py-2 text-[9px] text-white/80 font-mono">
                  <Route className="w-3 h-3 shrink-0 text-[#E9D7B7]" />
                  <span className="truncate">{currentTripContext.destination}</span>
                  {currentTripContext.durationDays ? <strong>· {currentTripContext.durationDays}D</strong> : ''}
                </div>
              )}
            </div>
          </header>

          {/* TAB 1: AI Chat Assistant */}
          {activeTab === 'chat' && (
            <div className="aria-ambient flex-1 flex flex-col justify-between overflow-hidden">
              {isOfflineEngine && (
                <div role="status" className="mx-4 mt-3 sm:mx-6 rounded-2xl border border-[#B88B4A]/30 bg-[#fffaf0]/90 px-4 py-3 text-xs text-[#162620] shadow-sm">
                  <strong className="block font-mono text-[9px] uppercase tracking-[.16em] text-[#9a6b2f]">Field connection paused</strong>
                  <span className="mt-1 block text-[#162620]/72">Aria can still share local guidance. Confirm changing details with the Bagdogra team.</span>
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
                className="flex-1 px-4 py-5 sm:px-6 sm:py-6 overflow-y-auto space-y-5 scroll-smooth overscroll-contain"
              >
                {messages.map((m, messageIndex) => (
                  <div
                    key={m.id}
                    style={{ animationDelay: `${Math.min(messageIndex, 5) * 35}ms` }}
                    className={`mte-concierge-message flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    {m.sender === 'assistant' && m.id.startsWith('welcome-') ? (
                      <section className="aria-welcome relative isolate w-full overflow-hidden rounded-[26px] border border-[#E9D7B7]/25 text-white">
                        <img
                          src="/images/himalayas/kanchenjunga_sunrise.jpg"
                          alt=""
                          aria-hidden="true"
                          className="aria-welcome-image absolute inset-x-0 top-0 -z-20 h-[62%] w-full object-cover object-[center_42%] opacity-75"
                        />
                        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-[#10231d]/15 via-[#10231d]/70 to-[#10231d]" />
                        <div className="flex min-h-[292px] flex-col justify-end p-5 sm:min-h-[310px] sm:p-6">
                          <div className="mb-auto flex items-center justify-between gap-3">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#0b1b16]/45 px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[.2em] text-white/85 backdrop-blur-md">
                              <MapPin className="h-3 w-3 text-[#E9D7B7]" /> Eastern Himalayas · Live field desk
                            </span>
                            <span className="font-mono text-[9px] tracking-[.16em] text-white/65">26.6986° N</span>
                          </div>
                          <div className="max-w-[490px]">
                            <p className="font-mono text-[9px] uppercase tracking-[.25em] text-[#E9D7B7]">A journey begins with a feeling</p>
                            <h3 className="mt-2 font-serif-display text-[32px] leading-[.98] tracking-[-.025em] sm:text-[39px]">
                              Where should the mountains <em className="text-[#E9D7B7]">take you?</em>
                            </h3>
                            <p className="mt-3 max-w-md text-[13px] leading-relaxed text-white/76 sm:text-sm">
                              I can compare regions, shape an unhurried itinerary, explain verified permit guidance, or find the right sanctuary for your route.
                            </p>
                          </div>
                          <div className="mt-5 grid grid-cols-3 gap-2">
                            {[
                              { icon: Compass, label: 'Shape a route', prompt: 'Help me shape a relaxed 5-day Himalayan route from Bagdogra.' },
                              { icon: Mountain, label: 'Find my region', prompt: 'Compare Sikkim, Darjeeling and Bhutan for my first Himalayan journey.' },
                              { icon: Sparkles, label: 'Surprise me', prompt: 'Suggest an inspiring, unhurried Himalayan journey with beautiful mountain light.' }
                            ].map((action) => (
                              <button
                                key={action.label}
                                type="button"
                                onClick={() => handleSendMessage(undefined, action.prompt)}
                                className="group flex min-h-[70px] flex-col items-start justify-between rounded-2xl border border-white/14 bg-white/[.07] p-3 text-left backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#E9D7B7]/55 hover:bg-white/[.12] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E9D7B7]"
                              >
                                <action.icon className="h-4 w-4 text-[#E9D7B7]" strokeWidth={1.6} />
                                <span className="mt-2 text-[10px] font-semibold leading-tight text-white sm:text-[11px]">{action.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </section>
                    ) : (
                    <>
                    {m.sender === 'assistant' && (
                      <div className="mb-1.5 ml-1 flex items-center gap-2">
                        <span className="aria-avatar grid h-6 w-6 place-items-center rounded-lg">
                          <Mountain className="h-3 w-3 text-[#E9D7B7]" strokeWidth={1.5} />
                        </span>
                        <span className="font-mono text-[8px] uppercase tracking-[.2em] text-[#64766e]">Aria · Himalayan field desk</span>
                      </div>
                    )}
                    <div
                      className={`max-w-[94%] sm:max-w-[88%] rounded-[22px] p-4 sm:p-[18px] text-[15px] sm:text-[15.5px] leading-[1.7] ${
                        m.sender === 'user'
                          ? 'aria-message-user text-[#FAF8F3] rounded-br-[6px]'
                          : 'aria-message-assistant text-[#162620] border border-[#162620]/[.07] rounded-bl-[6px]'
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
                        <div className="mt-4 rounded-[18px] border border-[#162620]/10 bg-[#FAF8F3] overflow-hidden shadow-sm">
                          <div className="px-3 py-2 bg-[#162620]/[.04] border-b border-[#162620]/[.07] flex items-center justify-between text-[8px] font-mono uppercase tracking-[.12em]">
                            <span className="inline-flex items-center gap-1 font-bold text-[#162620]">
                              <CheckCircle2 className="w-3 h-3 text-[#B88B4A]" />
                              Places in this answer
                            </span>
                            <span className="text-[#162620]/45">Regional archive</span>
                          </div>
                          <div className={`grid gap-1 p-1 ${m.itineraryThumbnails.length > 1 ? 'grid-cols-2' : 'grid-cols-1'} ${m.itineraryThumbnails.length === 3 ? 'grid-rows-2' : ''}`}>
                            {m.itineraryThumbnails.map((thumb) => (
                              <div key={thumb.slug} className={`group relative rounded-[13px] overflow-hidden bg-slate-900 ${m.itineraryThumbnails?.length === 3 ? 'first:row-span-2 first:min-h-[190px]' : 'aspect-[16/10]'}`}>
                                <img
                                  src={thumb.url}
                                  alt={thumb.name}
                                  loading="lazy"
                                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                                <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                                <div className="absolute bottom-2 left-2 right-2 text-white text-[9px] font-mono uppercase tracking-[.08em] truncate">{thumb.name}</div>
                              </div>
                            ))}
                          </div>
                          <div className="p-2.5 bg-white border-t border-[#162620]/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <button
                              type="button"
                              onClick={() => handleSendMessage(undefined, 'Show me the full detailed itinerary')}
                              className="min-h-[44px] shrink-0 px-3.5 py-2.5 rounded-xl bg-[#B88B4A]/15 hover:bg-[#B88B4A]/25 text-[#162620] font-semibold transition cursor-pointer flex items-center"
                            >
                              View Full Itinerary
                            </button>
                            <div className="flex items-center gap-2">
                              <a
                                href={`/planner?ctx=${encodeItineraryContext(currentTripContext)}`}
                                className="min-h-[44px] shrink-0 px-3 py-2.5 rounded-xl hover:bg-[#B88B4A]/10 text-[#162620] font-semibold inline-flex items-center gap-1.5 transition"
                              >
                                <ExternalLink className="w-3.5 h-3.5 text-[#B88B4A]" /> Studio
                              </a>
                              <a
                                href={buildConciergeWhatsAppUrl('Hello MyTravelExpert! Please share details for this Himalayan itinerary.')}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="min-h-[44px] shrink-0 px-3.5 py-2.5 rounded-xl bg-[#162620] text-white hover:bg-[#20362e] font-semibold transition flex items-center"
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
                          <div className="p-2.5 bg-white border-t border-[#162620]/10 flex items-center justify-between gap-2 text-xs">
                            <button
                              type="button"
                              onClick={() => setSelectedModalMedia(m.media || null)}
                              className="min-h-[44px] shrink-0 px-3.5 py-2.5 rounded-xl hover:bg-[#B88B4A]/10 text-[#162620] font-semibold flex items-center gap-1.5 transition cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5 text-[#B88B4A]" /> View
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownloadMedia(m.media!)}
                              className="min-h-[44px] shrink-0 px-3.5 py-2.5 rounded-xl hover:bg-[#B88B4A]/10 text-[#162620] font-semibold flex items-center gap-1.5 transition cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5 text-[#B88B4A]" /> Download
                            </button>
                            <a
                              href={`/planner?dest=${encodeURIComponent(m.media.destinationName)}`}
                              className="min-h-[44px] shrink-0 px-3.5 py-2.5 rounded-xl hover:bg-[#B88B4A]/10 text-[#162620] font-semibold flex items-center gap-1.5 transition"
                            >
                              <ExternalLink className="w-3.5 h-3.5 text-[#B88B4A]" /> Studio
                            </a>
                          </div>
                        </div>
                      )}

                      <span className={`block text-[9px] mt-2 ${m.sender === 'user' ? 'text-white/55' : 'text-[#162620]/42'} font-mono uppercase tracking-[.12em]`}>
                        {m.timestamp}
                      </span>
                    </div>

                    {/* Action Pills */}
                    {m.suggestedActions && m.suggestedActions.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2.5 max-w-[92%]">
                        {m.suggestedActions.map((act, aIdx) => (
                          <button
                            key={`act-${aIdx}`}
                            type="button"
                            onClick={() => handleActionClick(act)}
                            className="min-h-[44px] px-4 py-2.5 rounded-full text-[11px] sm:text-xs font-semibold bg-white/85 border border-[#B88B4A]/35 text-[#162620] hover:bg-[#162620] hover:text-white hover:border-[#162620] transition shadow-sm inline-flex items-center gap-1.5 cursor-pointer backdrop-blur-md"
                          >
                            {act.actionType === 'planner' && <Compass className="w-3.5 h-3.5 text-[#B88B4A]" />}
                            {act.actionType === 'whatsapp' && <MessageSquare className="w-3.5 h-3.5 text-[#25D366]" />}
                            {act.actionType === 'email' && <Mail className="w-3.5 h-3.5 text-[#C85A32]" />}
                            {act.label}
                          </button>
                        ))}
                      </div>
                    )}
                    </>
                    )}
                  </div>
                ))}

                {messages.length === 1 && !isTyping && (
                  <section aria-label="Explore a Himalayan journey" className="mte-concierge-pathways">
                    <div className="flex items-end justify-between gap-3 mb-3">
                      <div>
                        <p className="font-mono text-[8px] uppercase tracking-[.22em] text-[#9a7946]">Photographic field notes</p>
                        <h3 className="mt-1 font-serif-display text-xl text-[#162620]">Or follow a horizon</h3>
                      </div>
                      <span className="pb-1 text-[9px] font-mono uppercase tracking-wider text-[#162620]/45">Tap to begin</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {CONCIERGE_PATHWAYS.map((pathway) => (
                        <button
                          key={pathway.title}
                          type="button"
                          onClick={() => handleSendMessage(undefined, pathway.prompt)}
                          className="aria-path-card mte-concierge-pathway group relative isolate min-h-[132px] overflow-hidden rounded-[20px] border border-[#B88B4A]/20 text-left shadow-[0_10px_28px_rgba(22,38,32,.12)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88B4A]"
                        >
                          <img src={pathway.image} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                          <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0b1713]/95 via-[#0b1713]/28 to-transparent" />
                          <span className="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full border border-white/25 bg-[#10231d]/45 text-white backdrop-blur-sm"><ArrowUpRight className="h-3 w-3" /></span>
                          <span className="absolute inset-x-3 bottom-3">
                            <span className="block font-serif-display text-lg leading-tight text-white sm:text-xl">{pathway.title}</span>
                            <span className="mt-1 block font-mono text-[8px] uppercase tracking-[.1em] text-white/68">{pathway.note}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {isTyping && (
                  <div role="status" aria-label="Aria is composing a response" className="flex items-center gap-3 p-3.5 pr-5 rounded-[20px] rounded-bl-[6px] bg-white/85 border border-[#162620]/[.07] w-fit text-[#66766f] shadow-[0_10px_28px_rgba(18,47,38,.07)] backdrop-blur-md">
                    <span className="aria-avatar grid h-8 w-8 place-items-center rounded-xl"><Mountain className="h-3.5 w-3.5 text-[#E9D7B7]" /></span>
                    <span className="flex gap-1">
                      <span className="aria-typing-dot w-1.5 h-1.5 rounded-full bg-[#B88B4A]" />
                      <span className="aria-typing-dot w-1.5 h-1.5 rounded-full bg-[#B88B4A]" />
                      <span className="aria-typing-dot w-1.5 h-1.5 rounded-full bg-[#B88B4A]" />
                    </span>
                    <span className="font-mono text-[8px] uppercase tracking-[.2em]">Tracing the route</span>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input & Toolbar */}
              <div className="aria-composer-wrap p-3 sm:px-5 sm:pt-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-[#fbf8f2]/95 border-t border-[#162620]/[.07] shrink-0 space-y-2 backdrop-blur-xl">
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
                        className="min-h-[44px] shrink-0 px-3.5 py-2.5 rounded-full bg-white hover:bg-[#162620] hover:text-white border border-[#162620]/10 text-[#162620] whitespace-nowrap cursor-pointer transition font-mono text-[9px] uppercase tracking-[.08em] shadow-sm flex items-center"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                )}
                <form onSubmit={handleSendMessage} className="aria-composer flex items-center gap-2 rounded-[22px] bg-white p-1.5 transition">
                  <label className="sr-only" htmlFor="concierge-message">Message the Mountain Desk Concierge</label>
                  <input
                    id="concierge-message"
                    ref={inputRef}
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Where would you like the mountains to take you?"
                    className="mte-concierge-composer flex-1 min-h-[48px] min-w-0 border-0 bg-transparent px-3 text-sm sm:text-[15px] text-[#162620] placeholder:text-[13px] sm:placeholder:text-sm placeholder:text-[#162620]/42 focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    disabled={!inputMessage.trim() || isTyping}
                    className="min-h-[46px] min-w-[46px] rounded-[17px] bg-[#162620] text-[#FAF8F3] hover:bg-[#B88B4A] hover:text-[#162620] disabled:opacity-30 transition flex items-center justify-center cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88B4A]"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </form>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[9px] text-[#162620]/55 font-mono px-1 pt-0.5 uppercase tracking-[.08em]">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#B88B4A]" />
                    Bespoke Desk · Zero-Price Policy
                  </span>
                  <div className="flex items-center gap-1">
                    <a
                      href="/contact"
                      className="min-h-[44px] px-2.5 py-2 inline-flex items-center text-[#162620] hover:text-[#C85A32] hover:bg-black/5 rounded-lg font-semibold transition"
                    >
                      Contact Form
                    </a>
                    <a
                      href={`/planner?ctx=${encodeItineraryContext(currentTripContext)}`}
                      className="min-h-[44px] px-2.5 py-2 inline-flex items-center text-[#B88B4A] hover:bg-black/5 rounded-lg gap-1 font-semibold transition"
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
            <div className="aria-ambient flex-1 p-5 sm:p-7 overflow-y-auto space-y-5">
              <div className="relative overflow-hidden rounded-[24px] border border-[#B88B4A]/25 bg-[#10231d] p-5 text-white shadow-xl">
                <img src="/images/himalayas/gangtok_ridge.jpg" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-20" />
                <div className="relative">
                  <span className="font-mono text-[8px] uppercase tracking-[.2em] text-[#E9D7B7]">Human handoff · Bagdogra operations</span>
                  <strong className="mt-2 block font-serif-display text-2xl font-normal">Continue with the mountain desk</strong>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-white/72">Prepare a concise message for our coordinators. Opening WhatsApp does not confirm availability or a booking.</p>
                  <span className="mt-3 inline-flex rounded-full border border-white/15 bg-white/[.06] px-3 py-1.5 font-mono text-[9px] text-white/75">+91 8001247778</span>
                </div>
              </div>

              <form onSubmit={handleDispatchQuickWhatsApp} className="space-y-4 rounded-[24px] border border-[#162620]/[.08] bg-white/80 p-5 text-sm shadow-[0_16px_42px_rgba(22,38,32,.07)]">
                <div>
                  <label className="font-semibold text-[#162620] block mb-1.5 text-sm">Your Name</label>
                  <input
                    type="text"
                    value={waName}
                    onChange={(e) => setWaName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full min-h-[48px] rounded-xl border border-[#162620]/12 px-4 bg-[#faf7f0] text-sm sm:text-base text-[#162620] focus:outline-none focus:border-[#B88B4A] focus:ring-4 focus:ring-[#B88B4A]/10"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#162620] block mb-1.5 text-sm">Destination / Circuit</label>
                  <select
                    value={waDestination}
                    onChange={(e) => setWaDestination(e.target.value)}
                    className="w-full min-h-[48px] rounded-xl border border-[#162620]/12 px-4 bg-[#faf7f0] text-sm sm:text-base text-[#162620] focus:outline-none focus:border-[#B88B4A] focus:ring-4 focus:ring-[#B88B4A]/10"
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
                    className="w-full rounded-xl border border-[#162620]/12 p-4 bg-[#faf7f0] resize-none text-sm sm:text-base text-[#162620] focus:outline-none focus:border-[#B88B4A] focus:ring-4 focus:ring-[#B88B4A]/10"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[50px] rounded-2xl bg-[#162620] text-white font-semibold text-sm hover:bg-[#24483b] transition flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <MessageSquare className="w-4 h-4" /> Start WhatsApp Chat
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: Email Desk */}
          {activeTab === 'email' && (
            <div className="aria-ambient flex-1 p-5 sm:p-7 overflow-y-auto space-y-5">
              <div className="relative overflow-hidden rounded-[24px] border border-[#B88B4A]/25 bg-[#10231d] p-5 text-white shadow-xl">
                <div className="relative">
                  <span className="font-mono text-[8px] uppercase tracking-[.2em] text-[#E9D7B7]">Written field note · Official desk</span>
                  <strong className="mt-2 block font-serif-display text-2xl font-normal">Request a considered itinerary</strong>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-white/72">This prepares an email in your device’s mail client. Delivery is only complete after you send it.</p>
                  <span className="mt-3 inline-flex rounded-full border border-white/15 bg-white/[.06] px-3 py-1.5 font-mono text-[9px] text-white/75">infomytravelexpert4306@gmail.com</span>
                </div>
              </div>

              <form onSubmit={handleDispatchEmail} className="space-y-4 rounded-[24px] border border-[#162620]/[.08] bg-white/80 p-5 text-sm shadow-[0_16px_42px_rgba(22,38,32,.07)]">
                <div>
                  <label className="font-semibold text-[#162620] block mb-1.5 text-sm">Your Name</label>
                  <input
                    type="text"
                    value={emailName}
                    onChange={(e) => setEmailName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full min-h-[48px] rounded-xl border border-[#162620]/12 px-4 bg-[#faf7f0] text-sm sm:text-base text-[#162620] focus:outline-none focus:border-[#B88B4A] focus:ring-4 focus:ring-[#B88B4A]/10"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#162620] block mb-1.5 text-sm">Your Email</label>
                  <input
                    type="email"
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    placeholder="e.g. yourname@example.com"
                    className="w-full min-h-[48px] rounded-xl border border-[#162620]/12 px-4 bg-[#faf7f0] text-sm sm:text-base text-[#162620] focus:outline-none focus:border-[#B88B4A] focus:ring-4 focus:ring-[#B88B4A]/10"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#162620] block mb-1.5 text-sm">Subject</label>
                  <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className="w-full min-h-[48px] rounded-xl border border-[#162620]/12 px-4 bg-[#faf7f0] text-sm sm:text-base text-[#162620] focus:outline-none focus:border-[#B88B4A] focus:ring-4 focus:ring-[#B88B4A]/10"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#162620] block mb-1.5 text-sm">Message</label>
                  <textarea
                    rows={3}
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    placeholder="Specify dates, party size, and requirements..."
                    className="w-full rounded-xl border border-[#162620]/12 p-4 bg-[#faf7f0] resize-none text-sm sm:text-base text-[#162620] focus:outline-none focus:border-[#B88B4A] focus:ring-4 focus:ring-[#B88B4A]/10"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[50px] rounded-2xl bg-[#162620] text-white font-semibold text-sm hover:bg-[#24483b] transition flex items-center justify-center gap-2 cursor-pointer shadow-lg"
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
