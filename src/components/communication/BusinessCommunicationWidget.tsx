import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  MessageSquare,
  Mail,
  X,
  Send,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Trash2,
  Compass,
  Download,
  Eye,
  Maximize2,
  Minimize2,
  Copy,
  Check,
  ArrowUpRight,
  FileText
} from 'lucide-react';
import {
  buildDirectWhatsAppUrl,
  formatGeneralContact
} from '../../services/businessCommunication';
import {
  sendConciergeMessageStream,
  buildConciergeWhatsAppUrl,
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
import { JourneyStudioView } from './concierge/JourneyStudioView';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { lockBodyScroll } from '../../utils/scrollLock';
import './AriaConcierge.css';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  providerUsed?: string;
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
  retryText?: string;
}

const CONCIERGE_STORAGE_KEY = 'mte:concierge-session:v1';

const WELCOME_INSPIRATIONS = [
  {
    kicker: 'Darjeeling & Sikkim · 5N/6D',
    altitude: '2,042 m — 3,780 m',
    title: 'Kanchenjunga Dawn & Tea Ridges',
    subtitle: 'Tiger Hill, Toy Train heritage, Gangtok & Tsomgo glacial lake',
    image: '/images/himalayas/darjeeling_kanchenjunga_view.jpg',
    prompt: 'Plan a 5N/6D Sikkim & Darjeeling Circuit with Tiger Hill, Gangtok, and Tsomgo Lake'
  },
  {
    kicker: 'North Sikkim · High Passes',
    altitude: '2,700 m — 5,425 m',
    title: 'Glacial Valleys of Lachung & Lachen',
    subtitle: 'Yumthang Valley of Flowers, acclimatised pacing & 4x4 mountain fleet',
    image: '/images/himalayas/sikkim.jpg',
    prompt: 'Plan a 6N/7D North Sikkim expedition to Lachung, Yumthang Valley, and Lachen with acclimatization pacing'
  },
  {
    kicker: 'Kingdom of Bhutan · Overland',
    altitude: '2,334 m — 3,120 m',
    title: 'Paro Taktsang & Royal Dzongs',
    subtitle: 'Bagdogra to Phuentsholing, Thimphu, Dochula Pass & Tiger’s Nest',
    image: '/images/himalayas/bhutan.jpg',
    prompt: 'Plan a 5N/6D Kingdom of Bhutan cultural journey covering Phuentsholing, Thimphu, and Paro Taktsang'
  }
] as const;

const createWelcomeMessage = (): ChatMessage => ({
  id: 'welcome-1',
  sender: 'assistant',
  text:
    'Namaste! Welcome to MyTravelExpert Bagdogra Operations Desk. I am Aria, your senior AI Himalayan Concierge. How may I assist you with your holiday planning across Sikkim, Darjeeling, Bhutan, and the Northeast?',
  timestamp: 'Just now',
  suggestedActions: [
    { label: 'Plan 5N/6D Circuit', actionType: 'planner' },
    {
      label: 'Sikkim & Nathula Permits',
      actionType: 'whatsapp',
      message: 'Hello MyTravelExpert! Please guide me on Sikkim & Nathula permits and documents required.'
    }
  ]
});

function readStoredConversation(): ChatMessage[] {
  if (typeof window === 'undefined') return [createWelcomeMessage()];
  try {
    const stored = JSON.parse(window.localStorage.getItem(CONCIERGE_STORAGE_KEY) || 'null');
    if (!Array.isArray(stored?.messages) || stored.messages.length === 0) return [createWelcomeMessage()];
    return stored.messages
      .filter((message: unknown): message is ChatMessage => {
        if (!message || typeof message !== 'object') return false;
        const candidate = message as Partial<ChatMessage>;
        return (
          (candidate.sender === 'user' || candidate.sender === 'assistant') &&
          typeof candidate.text === 'string' &&
          typeof candidate.timestamp === 'string'
        );
      })
      .slice(-30)
      .map((message: ChatMessage) => ({
        ...message,
        media: undefined,
        mediaGenerating: undefined
      }));
  } catch {
    return [createWelcomeMessage()];
  }
}

function readStoredTripContext(): ConciergeTripContext {
  if (typeof window === 'undefined') return {};
  try {
    const stored = JSON.parse(window.localStorage.getItem(CONCIERGE_STORAGE_KEY) || 'null');
    return stored?.context && typeof stored.context === 'object' ? stored.context : {};
  } catch {
    return {};
  }
}

export const BusinessCommunicationWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpandedWindow, setIsExpandedWindow] = useState(true);
  const [activeTab, setActiveTab] = useState<'chat' | 'whatsapp' | 'email'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>(readStoredConversation);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentTripContext, setCurrentTripContext] = useState<ConciergeTripContext>(readStoredTripContext);
  const [isOfflineEngine, setIsOfflineEngine] = useState(false);
  const [selectedModalMedia, setSelectedModalMedia] = useState<ConciergeMediaItem | null>(null);

  const { latestItinerary, latestItineraryMessageId, latestItineraryMessageIndex } = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      if (m.sender === 'assistant' && m.text) {
        const parsed = parseStructuredItinerary(m.text);
        if (parsed) {
          return {
            latestItinerary: parsed,
            latestItineraryMessageId: m.id,
            latestItineraryMessageIndex: i
          };
        }
      }
    }
    return {
      latestItinerary: null,
      latestItineraryMessageId: null,
      latestItineraryMessageIndex: -1
    };
  }, [messages]);

  const [waName, setWaName] = useState('');
  const [waPhone, setWaPhone] = useState('');
  const [waDestination, setWaDestination] = useState('Sikkim & Darjeeling');
  const [waNote, setWaNote] = useState('');
  const [copiedWaMessage, setCopiedWaMessage] = useState(false);

  const [emailName, setEmailName] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [emailSubject, setEmailSubject] = useState('Himalayan Tour Enquiry');
  const [emailBody, setEmailBody] = useState('');
  const [emailPartySize, setEmailPartySize] = useState('2-4 Travellers');
  const [emailVehiclePref, setEmailVehiclePref] = useState('Innova Crysta / Luxury SUV');

  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const shouldAutoScrollRef = useRef<boolean>(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastOpenedViaEventRef = useRef<number>(0);
  const touchStartYRef = useRef<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const salonRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartYRef.current !== null) {
      const deltaY = e.changedTouches[0].clientY - touchStartYRef.current;
      if (deltaY > 60) {
        setIsOpen(false);
      }
      touchStartYRef.current = null;
    }
  };

  const [showScrollBottomPill, setShowScrollBottomPill] = useState(false);

  useEffect(() => {
    if (currentTripContext.destination) {
      setWaDestination(currentTripContext.destination);
      setEmailSubject(`Himalayan Tour Enquiry — ${currentTripContext.destination}`);
    }
  }, [currentTripContext.destination]);

  useEffect(() => {
    try {
      const persistedMessages = messages.slice(-30).map(({ media, mediaGenerating, ...message }) => message);
      window.localStorage.setItem(
        CONCIERGE_STORAGE_KEY,
        JSON.stringify({ messages: persistedMessages, context: currentTripContext, savedAt: new Date().toISOString() })
      );
    } catch {
      // Private browsing and quota limits must never interrupt the conversation.
    }
  }, [messages, currentTripContext]);

  const handleChatScroll = () => {
    const el = chatScrollRef.current;
    if (!el) return;
    const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    shouldAutoScrollRef.current = isNearBottom;
    setShowScrollBottomPill(!isNearBottom);
  };

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    setShowScrollBottomPill(false);
    shouldAutoScrollRef.current = true;
  };

  useEffect(() => {
    if (activeTab === 'chat' && isOpen) {
      if (messages.length <= 1) {
        if (chatScrollRef.current) {
          chatScrollRef.current.scrollTop = 0;
        }
      } else if (shouldAutoScrollRef.current) {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [messages, isTyping, activeTab, isOpen]);

  useEffect(() => {
    if (isOpen && activeTab === 'chat') {
      setTimeout(() => inputRef.current?.focus(), 180);
    }
  }, [isOpen, activeTab]);

  // Body scroll-lock (nesting-safe via shared counter), focus return to the
  // trigger on close, and cleanup on unmount.
  useEffect(() => {
    if (!isOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        triggerRef.current?.focus({ preventScroll: true });
      }
      return;
    }
    wasOpenRef.current = true;
    const unlock = lockBodyScroll();
    return unlock;
  }, [isOpen]);

  // Note: the lock effect above also releases the lock on unmount, because
  // React runs effect cleanups when the component unmounts.

  // True when an overlay stacked ABOVE the concierge salon (INDEX drawer,
  // shortlist, quick-enquiry, search, gallery) is currently open. Escape must
  // dismiss only the topmost overlay, so the salon stays open in that case.
  const higherOverlayOpen = (): boolean => {
    const drawer = document.getElementById('global-navigation-index');
    if (drawer) {
      const cs = getComputedStyle(drawer);
      if (cs.pointerEvents !== 'none' && parseFloat(cs.opacity || '0') > 0.5) return true;
    }
    const closeShortlist = document.querySelector('button[aria-label="Close shortlist drawer"]');
    if (closeShortlist && (closeShortlist as HTMLElement).offsetParent !== null) return true;
    if (document.querySelector('[aria-labelledby="quick-enquiry-title"]')) return true;
    if (document.querySelector('[aria-label="Search Himalayan Atlas"]')) return true;
    if (document.querySelector('button[aria-label="Close fullscreen gallery"]')) return true;
    return false;
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedModalMedia) {
          setSelectedModalMedia(null);
        } else if (isOpen && !higherOverlayOpen()) {
          setIsOpen(false);
        }
        return;
      }
      // Tab focus-trap while the salon is open (skipped when the media
      // lightbox is on top, it manages its own focus).
      if (e.key === 'Tab' && isOpen && !selectedModalMedia && salonRef.current) {
        const focusable = salonRef.current.querySelectorAll<HTMLElement>(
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
    // Capture phase: runs before other overlays' bubble-phase handlers so the
    // DOM still shows any higher overlay as open when we check it.
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen, selectedModalMedia]);

  useEffect(() => {
    const handleExternalOpen = () => {
      lastOpenedViaEventRef.current = Date.now();
      setIsOpen(true);
      setActiveTab('chat');
    };
    window.addEventListener('mte-open-concierge', handleExternalOpen);
    return () => window.removeEventListener('mte-open-concierge', handleExternalOpen);
  }, []);

  const toggleWidget = () => {
    if (Date.now() - lastOpenedViaEventRef.current < 350) {
      return;
    }
    setIsOpen((prev) => !prev);
  };

  const clearChat = () => {
    setMessages([
      {
        ...createWelcomeMessage(),
        id: `welcome-${Date.now()}`,
        text: 'Conversation reset. Welcome back! Which Himalayan destination or circuit are you looking to explore?'
      }
    ]);
    setCurrentTripContext({});
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = 0;
    }
    try {
      window.localStorage.removeItem(CONCIERGE_STORAGE_KEY);
    } catch {}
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
      setActiveTab('email');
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
      setIsOfflineEngine(
        res.providerUsed === 'client-fallback' ||
        res.providerUsed === 'local-fallback' ||
        res.providerUsed === 'local-expert-engine'
      );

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
        mediaGenerating: initialMediaGenerating,
        providerUsed: res.providerUsed
      };

      setMessages((prev) =>
        hasInsertedStreamMsg
          ? prev.map((m) =>
              m.id === assistantId
                ? { ...finalMsg, media: m.media, mediaGenerating: m.media ? undefined : m.mediaGenerating }
                : m
            )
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
            label: 'Connect on WhatsApp (+91 8001247778)',
            actionType: 'whatsapp',
            message: `Hello MyTravelExpert! I am enquiring about: "${text.slice(0, 80)}". Please guide me directly from the Bagdogra desk.`
          },
          {
            label: 'Request Itemized Proposal (Email Desk)',
            actionType: 'email'
          }
        ],
        retryText: text,
        mediaGenerating: initialMediaGenerating,
        providerUsed: 'client-fallback'
      };
      setMessages((prev) =>
        hasInsertedStreamMsg
          ? prev.map((m) =>
              m.id === assistantId
                ? { ...fallbackMsg, media: m.media, mediaGenerating: m.media ? undefined : m.mediaGenerating }
                : m
            )
          : [...prev, fallbackMsg]
      );
    } finally {
      setIsTyping(false);
    }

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

  const generateWhatsAppText = () => {
    return [
      `*Namaste MyTravelExpert Bagdogra Operations Desk!*`,
      `I have an enquiry from your Private Travel Atelier:`,
      waName ? `• *Customer Name:* ${waName}` : null,
      waPhone ? `• *Contact Phone:* ${waPhone}` : null,
      `• *Destination / Corridor:* ${waDestination}`,
      currentTripContext.durationDays ? `• *Planned Duration:* ${currentTripContext.durationDays} Days` : null,
      waNote ? `• *Enquiry Notes:* ${waNote}` : null,
      ``,
      `Please connect with me and share verified travel options and vehicle availability.`
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleDispatchQuickWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    const formatted = generateWhatsAppText();
    const url = buildDirectWhatsAppUrl(formatted);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopyWhatsAppMessage = () => {
    const formatted = generateWhatsAppText();
    navigator.clipboard.writeText(formatted).then(() => {
      setCopiedWaMessage(true);
      setTimeout(() => setCopiedWaMessage(false), 2200);
    });
  };

  const handleDispatchEmail = (e: React.FormEvent) => {
    e.preventDefault();
    const bodyContent = [
      `Traveller Name: ${emailName || 'Himalayan Traveller'}`,
      `Email: ${emailAddress || 'Not provided'}`,
      `Party Size: ${emailPartySize}`,
      `Vehicle Preference: ${emailVehiclePref}`,
      currentTripContext.destination ? `Active Corridor: ${currentTripContext.destination}` : null,
      currentTripContext.durationDays ? `Duration: ${currentTripContext.durationDays} Days` : null,
      ``,
      `Requirements / Specific Notes:`,
      emailBody || 'Please share an itemized itinerary quote, verified partner stays, and permit guidance.'
    ]
      .filter(Boolean)
      .join('\n');

    const formatted = formatGeneralContact({
      fullName: emailName || 'Himalayan Traveller',
      email: emailAddress || 'Not provided',
      subject: emailSubject,
      message: bodyContent
    });

    window.location.href = formatted.mailtoUrl;
  };

  const handleOpenFullEnquiryStudio = () => {
    openQuickEnquiry({
      type: 'custom',
      title: 'Bespoke Himalayan Expedition',
      defaultDestination: currentTripContext.destination || waDestination,
      defaultDuration: currentTripContext.durationDays ? `${currentTripContext.durationDays} Days` : undefined,
      notes: waNote || emailBody || 'Enquiry initiated via Aria AI Concierge.'
    });
  };

  const isFreshWelcome = messages.length <= 1;
  const showDualPaneStudio = isExpandedWindow && Boolean(latestItinerary);

  return (
    <>
      {/* ========================================================================= */}
      {/* 1. HAUTE-HORLOGERIE FLOATING ATELIER PORTAL                               */}
      {/* ========================================================================= */}
      <div className="fixed bottom-20 lg:bottom-6 right-3.5 sm:right-6 z-65 flex items-center gap-3">
        {!isOpen && (
          <button
            type="button"
            onClick={toggleWidget}
            className="hidden md:flex items-center gap-3 pl-4 pr-3 py-2.5 rounded-full bg-[#070A09]/92 text-[#F8F7F4] shadow-[0_20px_50px_-12px_rgba(7,10,9,0.85)] border border-[#C89B54]/45 backdrop-blur-xl cursor-pointer transition-all duration-300 hover:border-[#E2B974] hover:-translate-y-0.5 select-none"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E2B974] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#C89B54]" />
            </span>
            <span className="ml-serif text-base tracking-wide text-[#F8F7F4]">
              Aria <em className="italic text-[#E2B974] font-light">Atelier</em>
            </span>
            <span className="ml-mono text-[10px] uppercase tracking-[0.16em] text-[#F8F7F4]/70 border-l border-white/15 pl-2.5">
              IXB Desk
            </span>
          </button>
        )}

        <button
          type="button"
          ref={triggerRef}
          onClick={toggleWidget}
          aria-label={
            isOpen
              ? 'Close MyTravelExpert communication desk (Private Travel Salon)'
              : 'Open MyTravelExpert communication desk (Private Travel Salon)'
          }
          aria-expanded={isOpen}
          className="aria-trigger ml-touch-press min-h-[58px] min-w-[58px] w-[58px] h-[58px] rounded-full bg-[#070A09] text-[#F8F7F4] shadow-[0_20px_48px_-8px_rgba(7,10,9,0.85),0_0_28px_rgba(200,155,84,0.32)] border border-[#C89B54] hover:border-[#E2B974] hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2B974] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070A09] transition-all duration-300 flex items-center justify-center cursor-pointer relative"
        >
          {isOpen ? (
            <X className="w-5 h-5 text-[#F8F7F4]" />
          ) : (
            <div className="relative flex items-center justify-center">
              <div className="w-9 h-9 rounded-full border border-[#C89B54]/65 flex items-center justify-center bg-gradient-to-br from-[#16201C] to-[#070A09]">
                <span className="ml-serif text-xl font-medium text-[#E2B974] leading-none select-none">A</span>
              </div>
              <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 ring-2 ring-[#070A09]" />
              </span>
            </div>
          )}
        </button>
      </div>

      {/* ========================================================================= */}
      {/* 2. PRIVATE HIMALAYAN EXPEDITION ATELIER (FULL-CANVAS STUDIO + SHEET)      */}
      {/* ========================================================================= */}
      {isOpen && (
        <>
          {/* Atmospheric Obsidian Scrim Backdrop */}
          <div
            aria-hidden="true"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-75 bg-[#070A09]/68 backdrop-blur-md atelier-backdrop-in"
          />

          <div
            ref={salonRef}
            role="dialog"
            aria-modal="true"
            aria-label="MyTravelExpert Private Travel Salon"
            className={`fixed z-80 bg-[#F8F7F4] flex flex-col overflow-hidden font-sans shadow-[0_40px_120px_-20px_rgba(0,0,0,0.92)] border border-[#C89B54]/30 transition-all duration-300 atelier-salon-in inset-x-0 bottom-0 h-[95dvh] rounded-t-[28px] sm:rounded-[28px] ${
              isExpandedWindow
                ? showDualPaneStudio
                  ? 'sm:inset-5 lg:inset-7 xl:inset-9 sm:h-auto sm:max-w-[1380px] sm:mx-auto'
                  : 'sm:inset-y-6 lg:inset-y-8 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-[92vw] sm:max-w-[920px] sm:h-auto'
                : 'sm:inset-auto sm:bottom-24 sm:right-6 sm:w-[540px] sm:h-[760px] sm:max-h-[86vh]'
            }`}
          >
            {/* Mobile Tactile Drag Handle */}
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="sm:hidden flex items-center justify-center pt-2.5 pb-1.5 bg-[#070A09] shrink-0 cursor-grab active:cursor-grabbing select-none"
              title="Swipe down to close"
              aria-label="Swipe down to dismiss"
            >
              <div className="w-11 h-1 rounded-full bg-white/30" />
            </div>

            {/* --------------------------------------------------------------------- */}
            {/* ARCHITECTURAL MINIMALIST ATELIER HEADER                               */}
            {/* --------------------------------------------------------------------- */}
            <header className="px-4 sm:px-6 py-3 sm:py-3.5 bg-[#070A09] text-[#F8F7F4] border-b border-white/10 shrink-0 flex flex-wrap items-center justify-between gap-3">
              {/* Left Identity */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1C2722] to-[#0B100E] border border-[#C89B54]/70 flex items-center justify-center text-[#E2B974] ml-serif text-lg shrink-0">
                  A
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="ml-serif text-lg sm:text-xl tracking-wide text-[#F8F7F4] truncate">
                      Aria <em className="italic text-[#E2B974] font-light">Atelier</em>
                    </span>
                    <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full ml-mono text-[9.5px] uppercase tracking-[0.14em] bg-white/8 text-[#E2B974] border border-white/10">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      {isOfflineEngine ? 'Desk Archive' : 'IXB Live'}
                    </span>
                  </div>
                  <p className="ml-mono text-[10px] uppercase tracking-[0.14em] text-[#F8F7F4]/58 truncate">
                    {currentTripContext.destination
                      ? `${currentTripContext.destination}${currentTripContext.durationDays ? ` · ${currentTripContext.durationDays} Days` : ''}`
                      : 'MyTravelExpert · Bagdogra (IXB) Private Salon'}
                  </p>
                </div>
              </div>

              {/* Center Segmented Mode Switcher */}
              <nav
                aria-label="Concierge channels"
                className="order-3 sm:order-2 w-full sm:w-auto flex items-center p-1 rounded-full bg-white/6 border border-white/10 ml-mono text-[11px]"
              >
                <button
                  type="button"
                  onClick={() => setActiveTab('chat')}
                  className={`flex-1 sm:flex-initial min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-full transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === 'chat'
                      ? 'bg-[#C89B54] text-[#070A09] font-bold shadow-xs'
                      : 'text-[#F8F7F4]/75 hover:text-[#F8F7F4]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Atelier</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('whatsapp')}
                  className={`flex-1 sm:flex-initial min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-full transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === 'whatsapp'
                      ? 'bg-[#C89B54] text-[#070A09] font-bold shadow-xs'
                      : 'text-[#F8F7F4]/75 hover:text-[#F8F7F4]'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('email')}
                  className={`flex-1 sm:flex-initial min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-full transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === 'email'
                      ? 'bg-[#C89B54] text-[#070A09] font-bold shadow-xs'
                      : 'text-[#F8F7F4]/75 hover:text-[#F8F7F4]'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Proposal</span>
                </button>
              </nav>

              {/* Right Controls */}
              <div className="order-2 sm:order-3 flex items-center gap-1">
                {activeTab === 'chat' && messages.length > 1 && (
                  <button
                    type="button"
                    onClick={clearChat}
                    title="Reset conversation"
                    aria-label="Reset conversation"
                    className="min-w-[44px] min-h-[44px] rounded-full text-[#F8F7F4]/65 hover:text-[#F8F7F4] hover:bg-white/10 transition flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsExpandedWindow((prev) => !prev)}
                  title={isExpandedWindow ? 'Switch to compact window' : 'Expand to full atelier studio'}
                  aria-label={isExpandedWindow ? 'Switch to compact window' : 'Expand to full atelier studio'}
                  className="hidden sm:flex min-w-[44px] min-h-[44px] rounded-full text-[#F8F7F4]/65 hover:text-[#F8F7F4] hover:bg-white/10 transition items-center justify-center cursor-pointer"
                >
                  {isExpandedWindow ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={toggleWidget}
                  aria-label="Close salon dialog"
                  className="min-w-[44px] min-h-[44px] rounded-full text-[#F8F7F4]/70 hover:text-[#F8F7F4] hover:bg-white/10 transition flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </header>

            {/* --------------------------------------------------------------------- */}
            {/* TAB 1: ARIA CONCIERGE ATELIER & SPLIT-CANVAS JOURNEY STUDIO           */}
            {/* --------------------------------------------------------------------- */}
            {activeTab === 'chat' && (
              <div className="flex-1 flex flex-row overflow-hidden relative">
                {/* Left / Main Editorial Conversation Column */}
                <div
                  className={`flex flex-col justify-between overflow-hidden bg-[#F8F7F4] relative transition-all duration-300 ${
                    showDualPaneStudio
                      ? 'w-full lg:w-[440px] xl:w-[480px] lg:border-r lg:border-[#0B0F0E]/10 shrink-0'
                      : 'flex-1'
                  }`}
                >
                  {/* Scrollable Stage */}
                  <div
                    ref={chatScrollRef}
                    onScroll={handleChatScroll}
                    className="flex-1 overflow-y-auto"
                    role="log"
                    aria-live="polite"
                    aria-relevant="additions text"
                    aria-label="Conversation with Aria, senior travel concierge"
                  >
                    {/* IMMERSIVE PHOTOGRAPHIC WELCOME SALON (Fresh Session) */}
                    {isFreshWelcome ? (
                      <div className="pb-6">
                        {/* Full-Bleed Himalayan Cinema Masthead */}
                        <div className="relative min-h-[220px] sm:min-h-[260px] h-auto w-full bg-[#070A09] overflow-hidden flex flex-col justify-end p-5 sm:p-8 aria-masthead">
                          <img
                            src="/images/himalayas/kanchenjunga_sunrise.jpg"
                            alt="Alpenglow across Mount Kanchenjunga at sunrise"
                            className="absolute inset-0 w-full h-full object-cover object-[60%_30%] opacity-60 atelier-ken-burns pointer-events-none"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#070A09] via-[#070A09]/55 to-[#070A09]/30 pointer-events-none" />

                          <div className="relative z-10 max-w-2xl space-y-2 py-1">
                            <span className="ml-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#E2B974] block">
                              27.7025° N · 88.1475° E · Private Expedition Atelier
                            </span>
                            <h2 className="ml-serif text-2xl sm:text-4xl lg:text-5xl text-[#F8F7F4] leading-[1.08] sm:leading-[0.98] font-light">
                              Where shall we <em className="italic text-[#E2B974]">ascend?</em>
                            </h2>
                            <p className="text-xs sm:text-sm text-[#F8F7F4]/80 font-light max-w-xl leading-relaxed">
                              I am Aria, stationed with our Bagdogra (IXB) operations desk. Tell me your travel dates,
                              pace, or preferred Himalayan valley—I’ll craft a verified day-by-day expedition.
                            </p>
                          </div>
                        </div>

                        {/* Curated Photographic Inspirations */}
                        <div className="px-4 sm:px-8 pt-6 space-y-5">
                          <div className="flex items-center justify-between">
                            <span className="ml-mono text-[10.5px] uppercase tracking-[0.2em] text-[#8A6A38] font-semibold">
                              Signature Starting Circuits
                            </span>
                            <span className="ml-mono text-[10px] text-[#0B0F0E]/50">
                              Tap to craft live itinerary
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                            {WELCOME_INSPIRATIONS.map((item) => (
                              <button
                                key={item.title}
                                type="button"
                                onClick={() => handleSendMessage(undefined, item.prompt)}
                                className="ml-touch-press group relative rounded-2xl overflow-hidden bg-[#070A09] text-left aspect-[16/10] sm:aspect-[4/5] min-h-[140px] flex flex-col justify-between p-4 shadow-md border border-[#0B0F0E]/12 hover:border-[#C89B54] transition-all cursor-pointer"
                              >
                                <img
                                  src={item.image}
                                  alt={item.title}
                                  loading="lazy"
                                  className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-700"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#070A09] via-[#070A09]/40 to-[#070A09]/20 pointer-events-none" />

                                <div className="relative z-10 flex items-center justify-between gap-2">
                                  <span className="px-2.5 py-0.5 rounded-full bg-[#070A09]/70 backdrop-blur-md border border-white/15 ml-mono text-[9.5px] uppercase tracking-[0.14em] text-[#E2B974]">
                                    {item.altitude}
                                  </span>
                                  <span className="w-7 h-7 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center text-[#F8F7F4] group-hover:bg-[#C89B54] group-hover:text-[#070A09] transition-colors">
                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                  </span>
                                </div>

                                <div className="relative z-10 space-y-1">
                                  <span className="ml-mono text-[9.5px] uppercase tracking-[0.16em] text-[#E2B974]/90 block">
                                    {item.kicker}
                                  </span>
                                  <h3 className="ml-serif text-xl sm:text-2xl text-[#F8F7F4] leading-tight">
                                    {item.title}
                                  </h3>
                                  <p className="text-[11.5px] text-[#F8F7F4]/78 font-light line-clamp-2 leading-snug">
                                    {item.subtitle}
                                  </p>
                                </div>
                              </button>
                            ))}
                          </div>

                          {/* Quiet Concierge Inquiries */}
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {[
                              'What permits are required for Nathula Pass?',
                              'Recommend boutique tea estate stays in Darjeeling',
                              'Best 4x4 fleet vehicle for North Sikkim roads'
                            ].map((q) => (
                              <button
                                key={q}
                                type="button"
                                onClick={() => handleSendMessage(undefined, q)}
                                className="ml-touch-press min-h-[44px] px-3.5 py-2 rounded-full bg-[#FFFFFF] hover:bg-[#070A09] text-[#0B0F0E] hover:text-[#F8F7F4] border border-[#0B0F0E]/12 hover:border-[#C89B54] text-xs transition-all cursor-pointer shadow-2xs flex items-center"
                              >
                                {q}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* EDITORIAL CONVERSATION STREAM */
                      <div className="px-4 sm:px-7 py-5 sm:py-6 space-y-6 max-w-3xl mx-auto">
                        {messages.map((m, mIdx) => (
                          <div
                            key={m.id}
                            className={`flex flex-col atelier-msg-in ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                          >
                            {m.sender === 'user' ? (
                              <div className="max-w-[88%] sm:max-w-[78%] rounded-[22px] rounded-br-md px-4 sm:px-5 py-3 sm:py-3.5 bg-[#070A09] text-[#F8F7F4] shadow-md text-[14.5px] sm:text-[15.5px] leading-relaxed">
                                <ConciergeRichText text={m.text} isUser={true} />
                                <span
                                  aria-hidden="true"
                                  className="block text-[10px] mt-1.5 ml-mono text-[#F8F7F4]/50 text-right"
                                >
                                  {m.timestamp}
                                </span>
                              </div>
                            ) : (
                              <div className="w-full space-y-2.5">
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="w-5 h-5 rounded-full bg-[#070A09] border border-[#C89B54]/70 flex items-center justify-center text-[#E2B974] ml-serif text-[11px]">
                                      A
                                    </span>
                                    <span className="ml-mono text-[10.5px] uppercase tracking-[0.16em] text-[#8A6A38] font-semibold">
                                      Aria · Bagdogra Desk
                                    </span>
                                    <span className="ml-mono text-[10px] text-[#0B0F0E]/40">
                                      {m.timestamp}
                                    </span>
                                  </div>
                                  {m.providerUsed && (
                                    <span className="ml-mono text-[9.5px] uppercase tracking-[0.12em] text-[#0B0F0E]/50">
                                      {m.providerUsed === 'local-expert-engine' ||
                                      m.providerUsed === 'client-fallback' ||
                                      m.providerUsed === 'local-fallback'
                                        ? 'Verified Desk Archive'
                                        : 'Live Atelier'}
                                    </span>
                                  )}
                                </div>

                                <div className="pl-3.5 sm:pl-4 border-l-2 border-[#C89B54]/45 text-[15px] sm:text-[15.5px] text-[#0B0F0E] leading-[1.7] space-y-3">
                                  <div className="relative">
                                    <ConciergeRichText text={m.text} isUser={false} />
                                    {isTyping && mIdx === messages.length - 1 && (
                                      <span className="concierge-streaming-cursor" aria-hidden="true" />
                                    )}
                                  </div>

                                  {(() => {
                                    const parsedItinerary = parseStructuredItinerary(m.text);
                                    if (!parsedItinerary) return null;
                                    const isLatest = m.id === latestItineraryMessageId;
                                    const hasNewer = !isLatest && mIdx < latestItineraryMessageIndex;
                                    return (
                                      <ItineraryCardView
                                        data={parsedItinerary}
                                        isLatestRevision={isLatest}
                                        hasNewerRevision={hasNewer}
                                        onJumpToLatest={scrollToBottom}
                                        onOpenStudio={() => {
                                          const ctx: ConciergeTripContext = {
                                            ...currentTripContext,
                                            destination: parsedItinerary.routeSummary || currentTripContext.destination,
                                            durationDays: parsedItinerary.daysCount || currentTripContext.durationDays
                                          };
                                          window.location.href = `/planner?ctx=${encodeItineraryContext(ctx)}`;
                                        }}
                                        onWhatsAppQuote={(customMsg) => {
                                          window.open(buildConciergeWhatsAppUrl(customMsg), '_blank', 'noopener,noreferrer');
                                        }}
                                        onRequestQuote={(details) => {
                                          if (details) {
                                            setEmailSubject(`Official Quotation Request — ${details.title} (${details.durationLabel})`);
                                            setEmailBody(
                                              `Circuit: ${details.title}\nCorridor: ${details.routeSummary}\nDuration: ${details.durationLabel}${
                                                details.activeDay ? `\nFocus Chapter: Day ${details.activeDay.day} (${details.activeDay.title})` : ''
                                              }\n\nPlease share itemized options, vehicle pacing, and hotel availability.`
                                            );
                                            setWaDestination(details.routeSummary);
                                            setWaNote(`Enquiry for ${details.title} (${details.durationLabel})`);
                                          }
                                          setActiveTab('email');
                                        }}
                                      />
                                    );
                                  })()}

                                  {m.itineraryThumbnails && m.itineraryThumbnails.length > 0 && !m.media && !parseStructuredItinerary(m.text) && (
                                    <div className="mt-3 rounded-2xl border border-[#0B0F0E]/12 bg-[#FFFFFF] overflow-hidden shadow-xs">
                                      <div className="px-3.5 py-2 bg-[#F8F7F4] border-b border-[#0B0F0E]/10 flex items-center justify-between ml-mono text-[10px] uppercase tracking-[0.14em]">
                                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#8A6A38]">
                                          <CheckCircle2 className="w-3.5 h-3.5 text-[#C89B54]" />
                                          Authentic Regional Archive
                                        </span>
                                      </div>
                                      <div className={`grid gap-2 p-2.5 ${m.itineraryThumbnails.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                                        {m.itineraryThumbnails.map((thumb) => (
                                          <div key={thumb.slug} className="relative rounded-xl overflow-hidden aspect-[16/10] bg-[#070A09]">
                                            <img
                                              src={thumb.url}
                                              alt={thumb.name}
                                              loading="lazy"
                                              className="w-full h-full object-cover"
                                            />
                                            <div className="absolute bottom-2 left-2 right-2 bg-[#070A09]/75 backdrop-blur-md text-[#F8F7F4] text-[10px] px-2.5 py-0.5 rounded-full ml-mono truncate">
                                              {thumb.name}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                      <div className="px-3.5 py-2.5 bg-[#FFFFFF] border-t border-[#0B0F0E]/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                                        <button
                                          type="button"
                                          onClick={() => handleSendMessage(undefined, 'Show me the full detailed itinerary')}
                                          className="ml-btn-quiet text-[11px] min-h-[38px]"
                                        >
                                          View Full Itinerary
                                        </button>
                                        <div className="flex items-center gap-2">
                                          <a
                                            href={`/planner?ctx=${encodeItineraryContext(currentTripContext)}`}
                                            className="px-3 py-1.5 rounded-full hover:bg-[#0B0F0E]/5 text-[#0B0F0E] ml-mono text-[11px] font-semibold inline-flex items-center gap-1 transition"
                                          >
                                            <ExternalLink className="w-3.5 h-3.5 text-[#8E672B]" /> Studio
                                          </a>
                                          <a
                                            href={buildConciergeWhatsAppUrl('Hello MyTravelExpert! Please share details for this Himalayan itinerary.')}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-3.5 py-1.5 rounded-full bg-[#070A09] text-[#F8F7F4] hover:bg-[#C89B54] hover:text-[#070A09] ml-mono text-[11px] font-semibold transition"
                                          >
                                            WhatsApp
                                          </a>
                                        </div>
                                      </div>
                                    </div>
                                  )}

                                  {m.mediaGenerating && (
                                    <div className="mt-3 rounded-2xl border border-[#C89B54]/35 bg-[#FFFFFF] p-4 space-y-2.5 animate-pulse shadow-xs">
                                      <div className="flex items-center justify-between ml-mono text-[11px] font-semibold text-[#8E672B]">
                                        <span className="inline-flex items-center gap-2">
                                          <Sparkles className="w-3.5 h-3.5 animate-spin text-[#C89B54]" />
                                          Synthesizing Himalayan Concept…
                                        </span>
                                        <span className="text-[#0B0F0E]/60">{m.mediaGenerating.destinationName}</span>
                                      </div>
                                      <div className="h-24 w-full rounded-xl bg-gradient-to-r from-[#F8F7F4] via-[#EEEDE8] to-[#F8F7F4] flex items-center justify-center text-xs text-[#0B0F0E]/65 ml-mono">
                                        Rendering mountain light &amp; atmosphere…
                                      </div>
                                    </div>
                                  )}

                                  {m.media && (
                                    <div className="mt-3 rounded-2xl border border-[#0B0F0E]/12 bg-[#FFFFFF] shadow-sm overflow-hidden group">
                                      <div className="px-3.5 py-2 bg-[#F8F7F4] border-b border-[#0B0F0E]/10 flex items-center justify-between ml-mono text-[10px] uppercase tracking-[0.14em]">
                                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#8A6A38]">
                                          {m.media.type === 'neural-concept' && <Sparkles className="w-3.5 h-3.5 text-[#C89B54]" />}
                                          {m.media.type === 'archive-photo' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                                          {m.media.type === 'procedural-illustration' && <Compass className="w-3.5 h-3.5 text-teal-600" />}
                                          {m.media.badge}
                                        </span>
                                        <span className="text-[#0B0F0E]/55">
                                          {m.media.cached
                                            ? 'Instant'
                                            : m.media.generationMs !== undefined
                                            ? `${(m.media.generationMs / 1000).toFixed(2)}s`
                                            : 'Verified'}
                                        </span>
                                      </div>

                                      <div
                                        className="relative overflow-hidden cursor-pointer bg-[#070A09]"
                                        onClick={() => setSelectedModalMedia(m.media || null)}
                                      >
                                        <img
                                          src={m.media.url}
                                          alt={m.media.caption}
                                          loading="lazy"
                                          className="w-full h-auto max-h-60 object-cover transition-transform duration-700 group-hover:scale-103"
                                        />
                                        <div className="absolute inset-0 bg-[#070A09]/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-[#F8F7F4] ml-mono text-xs uppercase tracking-[0.14em]">
                                          <Maximize2 className="w-4 h-4" /> Expand Plate
                                        </div>
                                        <div className="absolute bottom-2.5 left-2.5 bg-[#070A09]/75 backdrop-blur-md text-[#F8F7F4] text-[10px] px-2.5 py-0.5 rounded-full ml-mono">
                                          {m.media.destinationName}
                                        </div>
                                      </div>

                                      <div className="px-3.5 py-2 bg-[#F8F7F4]/80 border-t border-[#0B0F0E]/8 text-[11px] text-[#0B0F0E]/70 leading-snug">
                                        {m.media.disclaimer}
                                      </div>

                                      <div className="px-3.5 py-2 bg-[#FFFFFF] border-t border-[#0B0F0E]/10 flex items-center justify-between text-xs ml-mono">
                                        <button
                                          type="button"
                                          onClick={() => setSelectedModalMedia(m.media || null)}
                                          className="px-2.5 py-1.5 rounded-full hover:bg-[#0B0F0E]/5 text-[#0B0F0E] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                                        >
                                          <Eye className="w-3.5 h-3.5 text-[#8E672B]" /> View
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleDownloadMedia(m.media!)}
                                          className="px-2.5 py-1.5 rounded-full hover:bg-[#0B0F0E]/5 text-[#0B0F0E] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                                        >
                                          <Download className="w-3.5 h-3.5 text-[#8E672B]" /> Download
                                        </button>
                                        <a
                                          href={`/planner?dest=${encodeURIComponent(m.media.destinationName)}`}
                                          className="px-2.5 py-1.5 rounded-full hover:bg-[#0B0F0E]/5 text-[#8E672B] font-semibold inline-flex items-center gap-1.5"
                                        >
                                          <ExternalLink className="w-3.5 h-3.5" /> Studio
                                        </a>
                                      </div>
                                    </div>
                                  )}
                                </div>

                                {m.suggestedActions && m.suggestedActions.length > 0 && (
                                  <div className="flex flex-wrap gap-2 pl-4 pt-1">
                                    {m.suggestedActions.map((act, aIdx) => (
                                      <button
                                        key={`act-${aIdx}`}
                                        type="button"
                                        onClick={() => handleActionClick(act)}
                                        className="ml-touch-press px-3.5 py-2 min-h-[44px] rounded-full text-xs font-medium bg-[#FFFFFF] border border-[#0B0F0E]/14 text-[#0B0F0E] hover:bg-[#070A09] hover:text-[#F8F7F4] hover:border-[#C89B54] transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                                      >
                                        {act.actionType === 'planner' && <Compass className="w-3.5 h-3.5 text-[#C89B54]" />}
                                        {act.actionType === 'whatsapp' && <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />}
                                        {act.actionType === 'email' && <Mail className="w-3.5 h-3.5 text-[#8E672B]" />}
                                        <span>{act.label}</span>
                                      </button>
                                    ))}
                                  </div>
                                )}

                                {m.retryText && (
                                  <div className="pl-4">
                                    <button
                                      type="button"
                                      onClick={() => handleSendMessage(undefined, m.retryText)}
                                      aria-label="Retry the last concierge request"
                                      className="min-h-[40px] px-4 py-2 rounded-full border border-[#C89B54]/50 bg-[#FFFFFF] text-[#0B0F0E] text-xs font-semibold hover:bg-[#070A09] hover:text-[#F8F7F4] transition cursor-pointer"
                                    >
                                      Try that request again
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ))}

                        {isTyping && (
                          <div
                            role="status"
                            aria-label="Aria is preparing a response"
                            className="flex items-center gap-3 px-4 py-3 rounded-full bg-[#070A09] border border-[#C89B54]/40 w-fit text-[#F8F7F4] shadow-lg atelier-msg-in"
                          >
                            <span className="relative flex h-2.5 w-2.5">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E2B974] opacity-75" />
                              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#C89B54]" />
                            </span>
                            <span className="ml-mono text-[11px] uppercase tracking-[0.14em] text-[#E2B974]">
                              Composing route pacing &amp; sanctuaries…
                            </span>
                          </div>
                        )}
                        <div ref={chatEndRef} />
                      </div>
                    )}
                  </div>

                  {showScrollBottomPill && !isFreshWelcome && (
                    <button
                      type="button"
                      onClick={scrollToBottom}
                      className="absolute bottom-28 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-full bg-[#070A09] text-[#F8F7F4] ml-mono text-[11px] uppercase tracking-[0.12em] shadow-xl border border-[#C89B54]/45 hover:bg-[#C89B54] hover:text-[#070A09] transition cursor-pointer"
                    >
                      ↓ Latest
                    </button>
                  )}

                  {/* Floating Atelier Composer Dock */}
                  <div className="px-3.5 sm:px-6 pt-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] bg-gradient-to-t from-[#F8F7F4] via-[#F8F7F4] to-[#F8F7F4]/90 border-t border-[#0B0F0E]/10 shrink-0">
                    <form
                      onSubmit={handleSendMessage}
                      className="max-w-3xl mx-auto flex items-center gap-2 p-1.5 pl-4 rounded-full bg-[#FFFFFF] border border-[#0B0F0E]/15 focus-within:border-[#C89B54] focus-within:ring-2 focus-within:ring-[#C89B54]/20 shadow-[0_10px_30px_-12px_rgba(7,10,9,0.16)] transition-all"
                    >
                      <input
                        ref={inputRef}
                        type="text"
                        aria-label="Message the travel concierge"
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        placeholder="Describe your Himalayan journey, dates, or permits…"
                        className="flex-1 min-w-0 min-h-[44px] bg-transparent text-[16px] sm:text-[15px] text-[#0B0F0E] placeholder:text-[#0B0F0E]/45 focus:outline-none"
                      />
                      <button
                        type="submit"
                        aria-label="Send message to concierge"
                        disabled={!inputMessage.trim() || isTyping}
                        className="ml-touch-press min-h-[44px] min-w-[44px] px-4 rounded-full bg-[#070A09] hover:bg-[#C89B54] text-[#E2B974] hover:text-[#070A09] disabled:opacity-30 transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Send className="w-4 h-4" />
                        <span className="hidden sm:inline ml-mono text-[11px] uppercase tracking-[0.14em] font-bold">
                          Send
                        </span>
                      </button>
                    </form>

                    <div className="max-w-3xl mx-auto flex items-center justify-between text-[11px] text-[#0B0F0E]/60 ml-mono px-2 pt-2">
                      <span className="flex items-center gap-1.5 truncate">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#8E672B] shrink-0" />
                        <span className="truncate">Bagdogra (IXB) Desk · Zero Published Tariffs</span>
                      </span>
                      <a
                        href={`/planner?ctx=${encodeItineraryContext(currentTripContext)}`}
                        className="text-[#8E672B] hover:text-[#0B0F0E] inline-flex items-center gap-1 font-semibold shrink-0 ml-3 min-h-[44px] py-2"
                      >
                        <span>Travel Studio</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Right Desktop Split-Canvas Journey Studio */}
                {showDualPaneStudio && latestItinerary && (
                  <div className="hidden lg:flex flex-1 overflow-hidden bg-[#F8F7F4]">
                    <JourneyStudioView
                      data={latestItinerary}
                      isDualPaneCompanion={true}
                      onOpenStudio={() => {
                        const ctx: ConciergeTripContext = {
                          ...currentTripContext,
                          destination: latestItinerary.routeSummary || currentTripContext.destination,
                          durationDays: latestItinerary.daysCount || currentTripContext.durationDays
                        };
                        window.location.href = `/planner?ctx=${encodeItineraryContext(ctx)}`;
                      }}
                      onWhatsAppQuote={(customMsg) => {
                        window.open(buildConciergeWhatsAppUrl(customMsg), '_blank', 'noopener,noreferrer');
                      }}
                      onRequestQuote={(details) => {
                        if (details) {
                          setEmailSubject(`Official Quotation Request — ${details.title} (${details.durationLabel})`);
                          setEmailBody(
                            `Circuit: ${details.title}\nCorridor: ${details.routeSummary}\nDuration: ${details.durationLabel}${
                              details.activeDay ? `\nFocus Chapter: Day ${details.activeDay.day} (${details.activeDay.title})` : ''
                            }\n\nPlease share itemized options, vehicle pacing, and hotel availability.`
                          );
                          setWaDestination(details.routeSummary);
                          setWaNote(`Enquiry for ${details.title} (${details.durationLabel})`);
                        }
                        setActiveTab('email');
                      }}
                    />
                  </div>
                )}
              </div>
            )}

            {/* --------------------------------------------------------------------- */}
            {/* TAB 2: WHATSAPP DESK                                                  */}
            {/* --------------------------------------------------------------------- */}
            {activeTab === 'whatsapp' && (
              <div className="flex-1 p-5 sm:p-8 overflow-y-auto bg-[#F8F7F4] pb-[max(2rem,env(safe-area-inset-bottom))] atelier-panel-in">
                <div className="max-w-2xl mx-auto space-y-5">
                  {latestItinerary && (
                    <div className="px-4 py-3 rounded-2xl bg-[#FFFFFF] border border-[#C89B54]/40 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
                      <div className="min-w-0">
                        <span className="ml-mono text-[9.5px] uppercase tracking-[0.16em] text-[#8A6A38] block">Active Atelier Dossier Attached</span>
                        <span className="ml-serif text-base text-[#070A09] truncate block">{latestItinerary.title} · {latestItinerary.durationLabel}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('chat')}
                        className="ml-mono text-[10.5px] uppercase tracking-[0.14em] text-[#8E672B] hover:text-[#070A09] font-semibold cursor-pointer"
                      >
                        ← Return to Atelier
                      </button>
                    </div>
                  )}
                  <div className="p-5 sm:p-6 rounded-2xl bg-[#070A09] text-[#F8F7F4] border border-[#C89B54]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="ml-kicker-dark block mb-1">Bagdogra (IXB) Operations Desk</span>
                      <h3 className="ml-serif text-2xl sm:text-3xl text-[#F8F7F4]">
                        Direct WhatsApp Dispatch
                      </h3>
                      <p className="text-xs sm:text-sm text-[#F8F7F4]/75 mt-1 font-light">
                        Speak directly with local route coordinators at <strong className="ml-mono text-[#E2B974]">+91 8001247778</strong>.
                      </p>
                    </div>
                    <span className="self-start sm:self-center ml-mono text-[10px] uppercase tracking-[0.14em] bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full inline-flex items-center gap-1.5 shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Mon–Sat · 8AM–8PM IST
                    </span>
                  </div>

                  <form onSubmit={handleDispatchQuickWhatsApp} className="space-y-4 bg-[#FFFFFF] p-5 sm:p-6 rounded-2xl border border-[#0B0F0E]/12 shadow-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="ml-mono text-[11px] uppercase tracking-[0.14em] text-[#0B0F0E]/75 font-semibold block mb-1.5">
                          Your Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={waName}
                          onChange={(e) => setWaName(e.target.value)}
                          placeholder="Enter full name"
                          className="w-full min-h-[46px] rounded-xl border border-[#0B0F0E]/15 px-3.5 bg-[#F8F7F4] text-sm text-[#0B0F0E] focus:outline-none focus:border-[#C89B54] focus:bg-[#FFFFFF] transition"
                        />
                      </div>
                      <div>
                        <label className="ml-mono text-[11px] uppercase tracking-[0.14em] text-[#0B0F0E]/75 font-semibold block mb-1.5">
                          Phone Number (Optional)
                        </label>
                        <input
                          type="tel"
                          value={waPhone}
                          onChange={(e) => setWaPhone(e.target.value)}
                          placeholder="+91 98765 43210"
                          className="w-full min-h-[46px] rounded-xl border border-[#0B0F0E]/15 px-3.5 bg-[#F8F7F4] text-sm text-[#0B0F0E] focus:outline-none focus:border-[#C89B54] focus:bg-[#FFFFFF] transition"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="ml-mono text-[11px] uppercase tracking-[0.14em] text-[#0B0F0E]/75 font-semibold block mb-1.5">
                        Destination / Circuit Corridor
                      </label>
                      <select
                        value={waDestination}
                        onChange={(e) => setWaDestination(e.target.value)}
                        className="w-full min-h-[46px] rounded-xl border border-[#0B0F0E]/15 px-3.5 bg-[#F8F7F4] text-sm text-[#0B0F0E] focus:outline-none focus:border-[#C89B54] focus:bg-[#FFFFFF] transition cursor-pointer"
                      >
                        <option value="Sikkim & Darjeeling">Sikkim &amp; Darjeeling Classic Circuit</option>
                        <option value="North Sikkim (Lachung/Gurudongmar)">North Sikkim High Altitude Expedition</option>
                        <option value="Bhutan Cultural Circuit">Kingdom of Bhutan (Paro / Thimphu / Punakha)</option>
                        <option value="Old Silk Route & Zuluk">Old Silk Route &amp; Zuluk (32 Loops)</option>
                        <option value="Dooars Wildlife & Tea Safari">Dooars Wildlife &amp; Tea Estates</option>
                        <option value="Northeast (Assam/Meghalaya/Arunachal)">Northeast Frontier India</option>
                      </select>
                    </div>

                    <div>
                      <label className="ml-mono text-[11px] uppercase tracking-[0.14em] text-[#0B0F0E]/75 font-semibold block mb-1.5">
                        Dates, Party Size &amp; Notes
                      </label>
                      <textarea
                        rows={3}
                        value={waNote}
                        onChange={(e) => setWaNote(e.target.value)}
                        placeholder="Approximate dates, guest count, vehicle preference (Innova Crysta), or permit questions…"
                        className="w-full rounded-xl border border-[#0B0F0E]/15 p-3.5 bg-[#F8F7F4] resize-none text-sm text-[#0B0F0E] focus:outline-none focus:border-[#C89B54] focus:bg-[#FFFFFF] transition"
                      />
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#0B0F0E]/10 space-y-1.5">
                      <div className="flex items-center justify-between ml-mono text-[10.5px] uppercase tracking-[0.14em]">
                        <span className="text-[#8A6A38] font-semibold">Dispatch Preview</span>
                        <button
                          type="button"
                          onClick={handleCopyWhatsAppMessage}
                          className="inline-flex items-center gap-1 text-[#0B0F0E]/75 hover:text-[#8E672B] font-semibold cursor-pointer"
                        >
                          {copiedWaMessage ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedWaMessage ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <pre className="text-xs text-[#0B0F0E]/80 ml-mono whitespace-pre-wrap leading-relaxed select-all">
                        {generateWhatsAppText()}
                      </pre>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                      <button
                        type="submit"
                        className="ml-touch-press flex-1 min-h-[48px] px-5 rounded-full bg-[#070A09] hover:bg-[#C89B54] text-[#F8F7F4] hover:text-[#070A09] ml-mono text-xs uppercase tracking-[0.14em] font-bold transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>Open WhatsApp Desk</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleOpenFullEnquiryStudio}
                        className="ml-touch-press min-h-[48px] px-5 rounded-full bg-[#F8F7F4] hover:bg-[#EEEDE8] text-[#0B0F0E] border border-[#0B0F0E]/15 ml-mono text-xs uppercase tracking-[0.12em] font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#8E672B]" />
                        <span>Official Enquiry Modal</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* --------------------------------------------------------------------- */}
            {/* TAB 3: WRITTEN PROPOSAL DESK (EMAIL)                                  */}
            {/* --------------------------------------------------------------------- */}
            {activeTab === 'email' && (
              <div className="flex-1 p-5 sm:p-8 overflow-y-auto bg-[#F8F7F4] pb-[max(2rem,env(safe-area-inset-bottom))] atelier-panel-in">
                <div className="max-w-2xl mx-auto space-y-5">
                  {latestItinerary && (
                    <div className="px-4 py-3 rounded-2xl bg-[#FFFFFF] border border-[#C89B54]/40 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
                      <div className="min-w-0">
                        <span className="ml-mono text-[9.5px] uppercase tracking-[0.16em] text-[#8A6A38] block">Active Atelier Dossier Attached</span>
                        <span className="ml-serif text-base text-[#070A09] truncate block">{latestItinerary.title} · {latestItinerary.durationLabel}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('chat')}
                        className="ml-mono text-[10.5px] uppercase tracking-[0.14em] text-[#8E672B] hover:text-[#070A09] font-semibold cursor-pointer"
                      >
                        ← Return to Atelier
                      </button>
                    </div>
                  )}
                  <div className="p-5 sm:p-6 rounded-2xl bg-[#070A09] text-[#F8F7F4] border border-[#C89B54]/30">
                    <span className="ml-kicker-dark block mb-1">Written Expedition Proposal</span>
                    <h3 className="ml-serif text-2xl sm:text-3xl text-[#F8F7F4]">
                      Official Itemized Quotation Desk
                    </h3>
                    <p className="text-xs sm:text-sm text-[#F8F7F4]/75 mt-1 font-light">
                      Delivered directly to <strong className="ml-mono text-[#E2B974]">infomytravelexpert4306@gmail.com</strong> for itemized stays, permits, and private fleet proposals.
                    </p>
                  </div>

                  <form onSubmit={handleDispatchEmail} className="space-y-4 bg-[#FFFFFF] p-5 sm:p-6 rounded-2xl border border-[#0B0F0E]/12 shadow-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="ml-mono text-[11px] uppercase tracking-[0.14em] text-[#0B0F0E]/75 font-semibold block mb-1.5">
                          Your Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={emailName}
                          onChange={(e) => setEmailName(e.target.value)}
                          placeholder="Enter full name"
                          className="w-full min-h-[46px] rounded-xl border border-[#0B0F0E]/15 px-3.5 bg-[#F8F7F4] text-sm text-[#0B0F0E] focus:outline-none focus:border-[#C89B54] focus:bg-[#FFFFFF] transition"
                        />
                      </div>
                      <div>
                        <label className="ml-mono text-[11px] uppercase tracking-[0.14em] text-[#0B0F0E]/75 font-semibold block mb-1.5">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={emailAddress}
                          onChange={(e) => setEmailAddress(e.target.value)}
                          placeholder="yourname@example.com"
                          className="w-full min-h-[46px] rounded-xl border border-[#0B0F0E]/15 px-3.5 bg-[#F8F7F4] text-sm text-[#0B0F0E] focus:outline-none focus:border-[#C89B54] focus:bg-[#FFFFFF] transition"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="ml-mono text-[11px] uppercase tracking-[0.14em] text-[#0B0F0E]/75 font-semibold block mb-1.5">
                          Party Size
                        </label>
                        <select
                          value={emailPartySize}
                          onChange={(e) => setEmailPartySize(e.target.value)}
                          className="w-full min-h-[46px] rounded-xl border border-[#0B0F0E]/15 px-3.5 bg-[#F8F7F4] text-sm text-[#0B0F0E] focus:outline-none focus:border-[#C89B54] focus:bg-[#FFFFFF] transition cursor-pointer"
                        >
                          <option value="Solo Traveller">Solo Traveller</option>
                          <option value="Couple (2 Guests)">Couple (2 Guests)</option>
                          <option value="Family (3-5 Guests)">Family (3-5 Guests)</option>
                          <option value="Private Group (6-12 Guests)">Private Group (6-12 Guests)</option>
                        </select>
                      </div>
                      <div>
                        <label className="ml-mono text-[11px] uppercase tracking-[0.14em] text-[#0B0F0E]/75 font-semibold block mb-1.5">
                          Vehicle Preference
                        </label>
                        <select
                          value={emailVehiclePref}
                          onChange={(e) => setEmailVehiclePref(e.target.value)}
                          className="w-full min-h-[46px] rounded-xl border border-[#0B0F0E]/15 px-3.5 bg-[#F8F7F4] text-sm text-[#0B0F0E] focus:outline-none focus:border-[#C89B54] focus:bg-[#FFFFFF] transition cursor-pointer"
                        >
                          <option value="Innova Crysta / Luxury SUV">Innova Crysta / Luxury SUV</option>
                          <option value="Scorpio / 4x4 Mountain Fleet">Scorpio / 4x4 Mountain Fleet</option>
                          <option value="Swift Dzire / Sedan">Swift Dzire / Premium Sedan</option>
                          <option value="Tempo Traveller (Groups)">Tempo Traveller (Groups)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="ml-mono text-[11px] uppercase tracking-[0.14em] text-[#0B0F0E]/75 font-semibold block mb-1.5">
                        Subject
                      </label>
                      <input
                        type="text"
                        value={emailSubject}
                        onChange={(e) => setEmailSubject(e.target.value)}
                        className="w-full min-h-[46px] rounded-xl border border-[#0B0F0E]/15 px-3.5 bg-[#F8F7F4] text-sm text-[#0B0F0E] focus:outline-none focus:border-[#C89B54] focus:bg-[#FFFFFF] transition"
                      />
                    </div>

                    <div>
                      <label className="ml-mono text-[11px] uppercase tracking-[0.14em] text-[#0B0F0E]/75 font-semibold block mb-1.5">
                        Enquiry Details &amp; Custom Requests
                      </label>
                      <textarea
                        rows={4}
                        value={emailBody}
                        onChange={(e) => setEmailBody(e.target.value)}
                        placeholder="Target dates, stay tier (Heritage/Boutique/Luxury), altitude considerations, or permits…"
                        className="w-full rounded-xl border border-[#0B0F0E]/15 p-3.5 bg-[#F8F7F4] resize-none text-sm text-[#0B0F0E] focus:outline-none focus:border-[#C89B54] focus:bg-[#FFFFFF] transition"
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                      <button
                        type="submit"
                        className="ml-touch-press flex-1 min-h-[48px] px-5 rounded-full bg-[#070A09] hover:bg-[#C89B54] text-[#F8F7F4] hover:text-[#070A09] ml-mono text-xs uppercase tracking-[0.14em] font-bold transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Mail className="w-4 h-4" />
                        <span>Launch Official Email</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleOpenFullEnquiryStudio}
                        className="ml-touch-press min-h-[48px] px-5 rounded-full bg-[#F8F7F4] hover:bg-[#EEEDE8] text-[#0B0F0E] border border-[#0B0F0E]/15 ml-mono text-xs uppercase tracking-[0.12em] font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#8E672B]" />
                        <span>Official Enquiry Modal</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* ========================================================================= */}
      {/* 3. FULLSCREEN MEDIA MODAL LIGHTBOX                                        */}
      {/* ========================================================================= */}
      {selectedModalMedia && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-90 flex items-center justify-center p-3 sm:p-6 bg-[#070A09]/90 backdrop-blur-lg atelier-backdrop-in"
          onClick={() => setSelectedModalMedia(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#070A09] text-[#F8F7F4] rounded-3xl overflow-hidden shadow-2xl border border-[#C89B54]/35 flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-[#0E1412] flex items-center justify-between border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="ml-mono text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-[0.14em] bg-[#C89B54]/20 text-[#E2B974] border border-[#C89B54]/35">
                  {selectedModalMedia.badge}
                </span>
                <span className="ml-serif text-lg text-[#F8F7F4] truncate">
                  {selectedModalMedia.destinationName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedModalMedia(null)}
                aria-label="Close image viewer"
                className="p-2 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 min-h-0 flex items-center justify-center bg-black/70 p-4 overflow-hidden">
              <img
                src={selectedModalMedia.url}
                alt={selectedModalMedia.caption}
                className="max-h-[62vh] w-auto max-w-full object-contain rounded-xl shadow-2xl"
              />
            </div>

            <div className="p-4 sm:p-5 bg-[#0E1412] border-t border-white/10 space-y-3 shrink-0">
              <p className="text-xs text-[#F8F7F4]/80 leading-relaxed">{selectedModalMedia.disclaimer}</p>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10 text-xs">
                <span className="ml-mono text-[11px] text-[#F8F7F4]/55">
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
                    className="ml-btn-alpenglow text-xs py-2 px-4 min-h-[40px]"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </button>
                  <a
                    href={`/planner?dest=${encodeURIComponent(selectedModalMedia.destinationName)}`}
                    className="ml-btn-outline-dark text-xs py-2 px-4 min-h-[40px]"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#E2B974]" /> Open in Studio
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
