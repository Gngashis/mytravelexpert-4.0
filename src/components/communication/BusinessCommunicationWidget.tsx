import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Mail,
  X,
  Send,
  ExternalLink,
  ShieldCheck,
  MapPin,
  Bot,
  User,
  Sparkles,
  CheckCircle2,
  Trash2,
  Compass
} from 'lucide-react';
import {
  VERIFIED_BUSINESS_CONTACT,
  buildDirectWhatsAppUrl,
  formatGeneralContact
} from '../../services/businessCommunication';
import { sanitizeChatbotResponse } from '../../api/communicationContracts';
import {
  sendConciergeMessage,
  sendConciergeMessageStream,
  buildConciergeWhatsAppUrl,
  buildConciergeEmailUrl,
  encodeItineraryContext,
  ConciergeTripContext
} from '../../services/aiConciergeService';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  suggestedActions?: Array<{
    label: string;
    actionType: 'whatsapp' | 'email' | 'planner';
    message?: string;
  }>;
}

export const BusinessCommunicationWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'whatsapp' | 'email'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'assistant',
      text:
        'Namaste! Welcome to MyTravelExpert Bagdogra Operations Desk. I am Aria, your AI Himalayan Concierge. How may I assist you with your holiday planning across Sikkim, Darjeeling, Bhutan, and the Northeast?',
      timestamp: 'Just now',
      suggestedActions: [
        { label: 'Plan 5-Day Circuit', actionType: 'planner' },
        { label: 'Sikkim & Nathula Permits', actionType: 'whatsapp', message: 'Hello MyTravelExpert! Please guide me on Sikkim & Nathula permits.' }
      ]
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentTripContext, setCurrentTripContext] = useState<ConciergeTripContext>({});
  const [isOfflineEngine, setIsOfflineEngine] = useState(false);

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
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (activeTab === 'chat' && isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, activeTab, isOpen]);

  useEffect(() => {
    if (isOpen && activeTab === 'chat') {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, activeTab]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const toggleWidget = () => setIsOpen((prev) => !prev);

  const clearChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'assistant',
        text: 'Conversation reset. Welcome back! Which Himalayan destination or circuit are you looking to explore?',
        timestamp: 'Just now',
        suggestedActions: [
          { label: 'Open Itinerary Studio', actionType: 'planner' },
          { label: 'Connect on WhatsApp', actionType: 'whatsapp', message: 'Hello MyTravelExpert! I would like to plan a Himalayan journey.' }
        ]
      }
    ]);
    setCurrentTripContext({});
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
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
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

      const finalMsg: ChatMessage = {
        id: assistantId,
        sender: 'assistant',
        text: res.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedActions: res.actions
      };

      setMessages((prev) =>
        hasInsertedStreamMsg
          ? prev.map((m) => (m.id === assistantId ? finalMsg : m))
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
        ]
      };
      setMessages((prev) =>
        hasInsertedStreamMsg
          ? prev.map((m) => (m.id === assistantId ? fallbackMsg : m))
          : [...prev, fallbackMsg]
      );
    } finally {
      setIsTyping(false);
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
      {/* Floating Action Button */}
      <div className="fixed bottom-20 lg:bottom-4 right-3.5 lg:right-4 z-40 flex items-center gap-2 group">
        {!isOpen && (
          <div className="hidden xl:group-hover:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0F2922]/95 text-[#FBF9F4] text-xs font-mono-tech shadow-md border border-[#0D7A6F]/40 backdrop-blur-sm animate-fadeIn pointer-events-none">
            <span className="w-2 h-2 rounded-full bg-[#D96B27] animate-pulse" />
            <span>Bagdogra Desk Online</span>
          </div>
        )}

        <button
          type="button"
          onClick={toggleWidget}
          aria-label={isOpen ? 'Close communication desk' : 'Open MyTravelExpert communication desk'}
          aria-expanded={isOpen}
          className="min-h-[48px] min-w-[48px] w-12 h-12 p-3 rounded-full bg-[#0F2922]/95 text-[#FBF9F4] shadow-xl border-2 border-[#0D7A6F] hover:bg-[#153D35] hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
        >
          {isOpen ? (
            <X className="w-5 h-5 text-[#FBF9F4]" />
          ) : (
            <div className="relative">
              <MessageSquare className="w-5 h-5 text-[#D96B27] group-hover:text-[#FBF9F4] transition-colors" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#D96B27] ring-2 ring-[#0F2922]" />
            </div>
          )}
        </button>
      </div>

      {/* Slide-out Communication Desk Modal (Responsive: Fullscreen on mobile, anchored on desktop) */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="MyTravelExpert Business Communication Desk"
          className="fixed inset-0 sm:inset-auto sm:bottom-20 sm:right-5 z-50 w-full sm:w-[460px] max-w-full sm:max-w-[480px] h-full sm:h-[620px] sm:max-h-[84vh] bg-[#FBF9F4] sm:rounded-2xl shadow-2xl border border-[#0D7A6F]/30 flex flex-col overflow-hidden animate-slideUp font-sans"
        >
          {/* Header */}
          <header className="p-4 bg-[#0F2922] text-[#FBF9F4] border-b border-[#0D7A6F]/40 shrink-0">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-serif-display font-bold text-base sm:text-lg tracking-wide text-[#FBF9F4]">
                    MyTravelExpert Desk
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono-tech bg-[#0D7A6F]/40 text-[#FBF9F4] border border-[#0D7A6F]/50">
                    <Sparkles className="w-3 h-3 text-[#D96B27]" />
                    AI Concierge
                  </span>
                </div>
                <p className="text-xs sm:text-[13px] text-[#FBF9F4]/80 flex items-center gap-1.5 font-mono-tech">
                  <MapPin className="w-3.5 h-3.5 text-[#D96B27]" />
                  Bagdogra Airport (IXB) Operations Desk
                </p>
              </div>

              <div className="flex items-center gap-1">
                {activeTab === 'chat' && (
                  <button
                    type="button"
                    onClick={clearChat}
                    title="Reset conversation"
                    className="p-2 rounded-lg text-[#FBF9F4]/70 hover:text-[#FBF9F4] hover:bg-white/10 transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={toggleWidget}
                  aria-label="Close desk dialog"
                  className="min-w-[44px] min-h-[44px] p-2 rounded-lg text-[#FBF9F4]/70 hover:text-[#FBF9F4] hover:bg-white/10 transition flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Context Chip */}
            {currentTripContext.destination && (
              <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs bg-white/10 text-white font-mono-tech">
                <Compass className="w-3.5 h-3.5 text-[#D96B27]" />
                Planning: <strong>{currentTripContext.destination}</strong>
                {currentTripContext.durationDays ? ` · ${currentTripContext.durationDays} Days` : ''}
              </div>
            )}

            {/* Tab Navigation */}
            <div className="flex items-center gap-1.5 mt-3 pt-2 border-t border-[#0D7A6F]/30 text-xs sm:text-sm font-mono-tech">
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                className={`flex-1 py-2 px-2.5 rounded-lg text-center transition cursor-pointer font-medium ${
                  activeTab === 'chat'
                    ? 'bg-[#0D7A6F] text-[#FBF9F4] font-bold'
                    : 'text-[#FBF9F4]/75 hover:text-[#FBF9F4] hover:bg-white/5'
                }`}
              >
                AI Assistant
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('whatsapp')}
                className={`flex-1 py-2 px-2.5 rounded-lg text-center transition cursor-pointer font-medium ${
                  activeTab === 'whatsapp'
                    ? 'bg-[#0D7A6F] text-[#FBF9F4] font-bold'
                    : 'text-[#FBF9F4]/75 hover:text-[#FBF9F4] hover:bg-white/5'
                }`}
              >
                WhatsApp Desk
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('email')}
                className={`flex-1 py-2 px-2.5 rounded-lg text-center transition cursor-pointer font-medium ${
                  activeTab === 'email'
                    ? 'bg-[#0D7A6F] text-[#FBF9F4] font-bold'
                    : 'text-[#FBF9F4]/75 hover:text-[#FBF9F4] hover:bg-white/5'
                }`}
              >
                Email Desk
              </button>
            </div>
          </header>

          {/* TAB 1: AI Chat Assistant */}
          {activeTab === 'chat' && (
            <div className="flex-1 flex flex-col justify-between overflow-hidden bg-[#FBF9F4]">
              {/* Message History */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3.5">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl p-4 text-[15px] sm:text-base leading-relaxed ${
                        m.sender === 'user'
                          ? 'bg-[#0D7A6F] text-white rounded-br-none shadow-sm'
                          : 'bg-white text-[#0F2922] border border-[#0F2922]/10 rounded-bl-none shadow-sm'
                      }`}
                    >
                      <p className="whitespace-pre-line">{m.text}</p>
                      <span className={`block text-xs mt-1.5 ${m.sender === 'user' ? 'text-white/75' : 'text-[#0F2922]/60'} font-mono-tech`}>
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
                            className="px-3 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold bg-white border border-[#0D7A6F]/30 text-[#0D7A6F] hover:bg-[#0D7A6F] hover:text-white transition shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            {act.actionType === 'planner' && <Compass className="w-3.5 h-3.5 text-[#D96B27]" />}
                            {act.actionType === 'whatsapp' && <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />}
                            {act.actionType === 'email' && <Mail className="w-3.5 h-3.5 text-blue-600" />}
                            {act.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {isTyping && (
                  <div className="flex items-center gap-1.5 p-3 rounded-2xl bg-white border border-[#0F2922]/10 w-24 text-[#0D7A6F]">
                    <span className="w-2 h-2 rounded-full bg-[#0D7A6F] animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-[#0D7A6F] animate-bounce [animation-delay:0.2s]" />
                    <span className="w-2 h-2 rounded-full bg-[#0D7A6F] animate-bounce [animation-delay:0.4s]" />
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input & Toolbar */}
              <div className="p-3 bg-white border-t border-[#0F2922]/10 shrink-0 space-y-2">
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Ask about Sikkim, Darjeeling, permits, routes..."
                    className="flex-1 min-h-[46px] rounded-xl border border-[#0F2922]/20 px-4 text-sm sm:text-base text-[#0F2922] bg-[#FBF9F4] placeholder:text-sm sm:placeholder:text-base placeholder:text-[#0F2922]/55 focus:outline-none focus:ring-2 focus:ring-[#0D7A6F]"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    disabled={!inputMessage.trim() || isTyping}
                    className="min-h-[46px] min-w-[46px] rounded-xl bg-[#0F2922] text-[#FBF9F4] hover:bg-[#153D35] disabled:opacity-40 transition flex items-center justify-center cursor-pointer"
                  >
                    <Send className="w-4 h-4 text-[#D96B27]" />
                  </button>
                </form>

                <div className="flex items-center justify-between text-xs text-[#0F2922]/70 font-mono-tech px-1">
                  <span>Zero-price policy enforced</span>
                  <a
                    href={`/planner?ctx=${encodeItineraryContext(currentTripContext)}`}
                    className="text-[#0D7A6F] hover:underline inline-flex items-center gap-1 font-semibold"
                  >
                    Open in Studio <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: WhatsApp Desk */}
          {activeTab === 'whatsapp' && (
            <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#FBF9F4]">
              <div className="p-3.5 rounded-xl bg-[#0D7A6F]/10 border border-[#0D7A6F]/20 text-sm text-[#0F2922]">
                <strong className="block text-[#0D7A6F] mb-1 font-semibold">Direct Operational WhatsApp Desk</strong>
                Chat directly with our senior mountain coordinators at Bagdogra Airport: <strong>+91 8001247778</strong>.
              </div>

              <form onSubmit={handleDispatchQuickWhatsApp} className="space-y-3.5 text-sm">
                <div>
                  <label className="font-semibold text-[#0F2922] block mb-1.5 text-sm">Your Name</label>
                  <input
                    type="text"
                    value={waName}
                    onChange={(e) => setWaName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full min-h-[44px] rounded-lg border border-[#0F2922]/20 px-3.5 bg-white text-sm sm:text-base text-[#0F2922]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#0F2922] block mb-1.5 text-sm">Destination / Circuit</label>
                  <select
                    value={waDestination}
                    onChange={(e) => setWaDestination(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-[#0F2922]/20 px-3.5 bg-white text-sm sm:text-base text-[#0F2922]"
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
                  <label className="font-semibold text-[#0F2922] block mb-1.5 text-sm">Enquiry Notes / Travel Dates</label>
                  <textarea
                    rows={3}
                    value={waNote}
                    onChange={(e) => setWaNote(e.target.value)}
                    placeholder="e.g. Travel dates, number of guests, cab requirements"
                    className="w-full rounded-lg border border-[#0F2922]/20 p-3 bg-white resize-none text-sm sm:text-base text-[#0F2922]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[46px] rounded-xl bg-[#D96B27] text-white font-bold uppercase tracking-wider text-sm hover:bg-[#b85619] transition flex items-center justify-center gap-2 cursor-pointer shadow"
                >
                  <MessageSquare className="w-4 h-4" /> Start WhatsApp Chat
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: Email Desk */}
          {activeTab === 'email' && (
            <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#FBF9F4]">
              <div className="p-3.5 rounded-xl bg-[#0F2922]/10 border border-[#0F2922]/20 text-sm text-[#0F2922]">
                <strong className="block text-[#0F2922] mb-1 font-semibold">Official Written Quotation Request</strong>
                Sent directly to: <strong>infomytravelexpert4306@gmail.com</strong>.
              </div>

              <form onSubmit={handleDispatchEmail} className="space-y-3.5 text-sm">
                <div>
                  <label className="font-semibold text-[#0F2922] block mb-1.5 text-sm">Your Name</label>
                  <input
                    type="text"
                    value={emailName}
                    onChange={(e) => setEmailName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full min-h-[44px] rounded-lg border border-[#0F2922]/20 px-3.5 bg-white text-sm sm:text-base text-[#0F2922]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#0F2922] block mb-1.5 text-sm">Your Email</label>
                  <input
                    type="email"
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    placeholder="e.g. yourname@example.com"
                    className="w-full min-h-[44px] rounded-lg border border-[#0F2922]/20 px-3.5 bg-white text-sm sm:text-base text-[#0F2922]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#0F2922] block mb-1.5 text-sm">Subject</label>
                  <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-[#0F2922]/20 px-3.5 bg-white text-sm sm:text-base text-[#0F2922]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#0F2922] block mb-1.5 text-sm">Message</label>
                  <textarea
                    rows={3}
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    placeholder="Specify dates, party size, and requirements..."
                    className="w-full rounded-lg border border-[#0F2922]/20 p-3 bg-white resize-none text-sm sm:text-base text-[#0F2922]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[46px] rounded-xl bg-[#0F2922] text-white font-bold uppercase tracking-wider text-sm hover:bg-[#153D35] transition flex items-center justify-center gap-2 cursor-pointer shadow"
                >
                  <Mail className="w-4 h-4 text-[#D96B27]" /> Launch Email Client
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </>
  );
};
