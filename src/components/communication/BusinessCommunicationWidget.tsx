import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Mail,
  PhoneCall,
  X,
  Send,
  ExternalLink,
  ShieldCheck,
  Clock,
  MapPin,
  Bot,
  User,
  Sparkles,
  CheckCircle2,
  Compass
} from 'lucide-react';
import {
  VERIFIED_BUSINESS_CONTACT,
  buildDirectWhatsAppUrl,
  buildBusinessEmailMailto,
  formatGeneralContact
} from '../../services/businessCommunication';
import { sanitizeChatbotResponse } from '../../api/communicationContracts';
import {
  sendConciergeMessage,
  encodeItineraryContext,
  ConciergeTripContext
} from '../../services/aiConciergeService';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  providerUsed?: string;
  suggestedAction?: {
    label: string;
    actionType: 'whatsapp' | 'email';
    message: string;
  };
  suggestedActions?: Array<{
    label: string;
    actionType: 'whatsapp' | 'email' | 'planner';
    message?: string;
    targetUrl?: string;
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
        'Namaste! Welcome to MyTravelExpert Bagdogra Operations Desk. I can assist you with Himalayan destinations (Darjeeling, Sikkim, Dooars, Bhutan), permit guidance (Sikkim ILP, Nathula, Bhutan SDF), weather, and mountain vehicle transfers. How may I help you plan your journey?',
      timestamp: 'Just now'
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Quick WhatsApp enquiry form state
  const [waName, setWaName] = useState('');
  const [waDestination, setWaDestination] = useState('Sikkim & Darjeeling');
  const [waNote, setWaNote] = useState('');

  // Email form state
  const [emailName, setEmailName] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [emailSubject, setEmailSubject] = useState('Himalayan Tour Enquiry');
  const [emailBody, setEmailBody] = useState('');

  // Trip context for continuity and Travel Studio handoff
  const [tripContext, setTripContext] = useState<ConciergeTripContext>({});

  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (activeTab === 'chat' && isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, activeTab, isOpen]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && activeTab === 'chat') {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, activeTab]);

  // Handle ESC key to close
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

  // Knowledge base for assistant responses
  const generateAssistantReply = (userText: string): { reply: string; action?: ChatMessage['suggestedAction'] } => {
    const lower = userText.toLowerCase();

    // STRICT CHECK: Package prices or costs
    if (
      lower.includes('price') ||
      lower.includes('cost') ||
      lower.includes('rate') ||
      lower.includes('tariff') ||
      lower.includes('how much') ||
      lower.includes('budget') ||
      lower.includes('fee')
    ) {
      return {
        reply: sanitizeChatbotResponse(
          'All tour package and taxi quotations at MyTravelExpert are customized transparently by our Bagdogra operations desk based on your specific travel dates, group size, vehicle preference, and seasonal permit verification. We do not provide automated package prices in chat. Please connect directly with our desk on WhatsApp or email for an official itemized quotation.'
        ),
        action: {
          label: 'Request Official Quote on WhatsApp',
          actionType: 'whatsapp',
          message: `Hello MyTravelExpert! I would like to request an official quotation for my upcoming Himalayan holiday. Please advise on requirements.`
        }
      };
    }

    // Permits (Sikkim, Nathula, Bhutan)
    if (lower.includes('permit') || lower.includes('ilp') || lower.includes('nathula') || lower.includes('pass')) {
      return {
        reply:
          'Permit Guidelines:\n• Sikkim Inner Line Permit (ILP): Free for Indian nationals; foreign nationals require valid passport & Indian visa. We assist with hassle-free issuance.\n• Nathula Pass: Strictly for Indian citizens only. Requires voter ID/passport & 2 passport photos, processed 24–48 hours prior at Gangtok (closed Mon & Tue).\n• Bhutan Sustainable Development Fee (SDF): Handled via verified tourism entry permits.',
        action: {
          label: 'Enquire About Permits on WhatsApp',
          actionType: 'whatsapp',
          message:
            'Hello MyTravelExpert! I need guidance and permit coordination for Sikkim / Nathula Pass / Bhutan.'
        }
      };
    }

    // Weather / Best time to visit
    if (lower.includes('weather') || lower.includes('best time') || lower.includes('season') || lower.includes('month') || lower.includes('snow')) {
      return {
        reply:
          'Best Seasons in Eastern Himalayas:\n• Spring (March – May): Mild temperatures, blooming rhododendrons and orchids across Darjeeling and Yumthang Valley.\n• Autumn (October – December): Crystal-clear Himalayan views of Mount Kanchenjunga and festive mountain weather.\n• Winter (December – February): Snow in North Sikkim (Lachung, Lachen, Zero Point) and crisp cold in Darjeeling.',
        action: {
          label: 'Plan by Season on WhatsApp',
          actionType: 'whatsapp',
          message:
            'Hello MyTravelExpert! Please suggest the best itinerary circuit for my travel dates.'
        }
      };
    }

    // Taxi / Fleet / Pickups
    if (lower.includes('taxi') || lower.includes('cab') || lower.includes('car') || lower.includes('pickup') || lower.includes('airport') || lower.includes('ixb') || lower.includes('njp')) {
      return {
        reply:
          'Mountain Fleet & Gateways:\nOur dedicated transport desk operates out of Bagdogra Airport (IXB) and New Jalpaiguri Railway Station (NJP). Fleet includes high-clearance 4x4 and mountain vehicles: Toyota Innova, Mahindra Scorpio, Xylo, and Bolero with verified hill-licensed syndicate drivers.',
        action: {
          label: 'Request Cab Dispatch on WhatsApp',
          actionType: 'whatsapp',
          message:
            'Hello MyTravelExpert! I would like to book a mountain cab transfer from Bagdogra / NJP.'
        }
      };
    }

    // Hotels / Partner Stays
    if (lower.includes('hotel') || lower.includes('stay') || lower.includes('resort') || lower.includes('room')) {
      return {
        reply:
          'Partner Stays Transparency:\nWe partner with hand-picked hotels and mountain resorts across Gangtok, Darjeeling, Pelling, Lachung, and Dooars. We share authentic, real-time room photography and bathroom inspection videos directly via WhatsApp before you confirm any booking.',
        action: {
          label: 'Ask for Room Photos on WhatsApp',
          actionType: 'whatsapp',
          message:
            'Hello MyTravelExpert! Please share partner hotel options and authentic room photos for my dates.'
        }
      };
    }

    // General default reply
    return {
      reply:
        'Thank you for reaching out to MyTravelExpert! Our Bagdogra operations desk specializes in Darjeeling, Sikkim, Dooars, Zuluk Old Silk Route, and Bhutan holidays. For personalized assistance, you can message our local operations team directly on WhatsApp or email us.',
      action: {
        label: 'Connect with Local Travel Expert',
        actionType: 'whatsapp',
        message: `Hello MyTravelExpert! I am planning a holiday and would like to speak to a local travel specialist.`
      }
    };
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputMessage.trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputMessage('');
    setIsTyping(true);

    try {
      const history = updatedMessages.map((m) => ({
        id: m.id,
        sender: m.sender,
        text: m.text,
        timestamp: m.timestamp
      }));

      const res = await sendConciergeMessage(history, text, tripContext);
      if (res.tripContext) {
        setTripContext((prev) => ({ ...prev, ...res.tripContext }));
      }

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text: res.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        providerUsed: res.providerUsed,
        suggestedActions: res.actions
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      const { reply, action } = generateAssistantReply(text);
      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedAction: action
      };
      setMessages((prev) => [...prev, assistantMsg]);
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
      <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2">
        {!isOpen && (
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0F2922]/90 text-[#FBF9F4] text-xs font-mono-tech shadow-md border border-[#0D7A6F]/40 backdrop-blur-sm animate-fadeIn pointer-events-none">
            <span className="w-2 h-2 rounded-full bg-[#D96B27] animate-pulse" />
            <span>Bagdogra Desk Online</span>
          </div>
        )}

        <button
          type="button"
          onClick={toggleWidget}
          aria-label={isOpen ? 'Close communication desk' : 'Open MyTravelExpert communication desk'}
          aria-expanded={isOpen}
          className="min-h-[50px] min-w-[50px] p-3.5 rounded-full bg-[#0F2922] text-[#FBF9F4] shadow-2xl border-2 border-[#0D7A6F] hover:bg-[#153D35] hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer group"
        >
          {isOpen ? (
            <X className="w-6 h-6 text-[#FBF9F4]" />
          ) : (
            <div className="relative">
              <MessageSquare className="w-6 h-6 text-[#D96B27] group-hover:text-[#FBF9F4] transition-colors" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#D96B27] ring-2 ring-[#0F2922]" />
            </div>
          )}
        </button>
      </div>

      {/* Slide-out Communication Desk Modal */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="MyTravelExpert Business Communication Desk"
          className="fixed bottom-20 right-3 sm:right-6 z-50 w-[94vw] sm:w-[420px] max-w-[440px] h-[580px] max-h-[85vh] bg-[#FBF9F4] rounded-2xl shadow-2xl border border-[#0D7A6F]/30 flex flex-col overflow-hidden animate-slideUp font-sans"
        >
          {/* Header */}
          <header className="p-4 bg-[#0F2922] text-[#FBF9F4] border-b border-[#0D7A6F]/40">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-serif-display font-bold text-base tracking-wide text-[#FBF9F4]">
                    MyTravelExpert Desk
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono-tech bg-[#0D7A6F]/40 text-[#FBF9F4] border border-[#0D7A6F]/50">
                    <ShieldCheck className="w-3 h-3 text-[#D96B27]" />
                    Verified Local Support
                  </span>
                </div>
                <p className="text-xs text-[#FBF9F4]/75 flex items-center gap-1.5 font-mono-tech">
                  <MapPin className="w-3 h-3 text-[#D96B27]" />
                  Bagdogra (IXB) Operations Desk
                </p>
              </div>
              <button
                type="button"
                onClick={toggleWidget}
                aria-label="Close desk dialog"
                className="p-1 rounded-lg text-[#FBF9F4]/70 hover:text-[#FBF9F4] hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Operating Hours Strip */}
            <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] font-mono-tech text-[#FBF9F4]/80">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#D96B27]" />
                Mon–Sat: {VERIFIED_BUSINESS_CONTACT.operatingHours.monSat}
              </span>
              <span className="text-[#D96B27] font-semibold">Sunday Closed</span>
            </div>
          </header>

          {/* Navigation Tabs */}
          <nav className="flex border-b border-[#14211D]/10 bg-[#F3EFE6] p-1 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`flex-1 py-2 px-2 rounded-xl text-xs font-mono-tech font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                activeTab === 'chat'
                  ? 'bg-[#0F2922] text-[#FBF9F4] shadow-sm'
                  : 'text-[#14211D]/75 hover:text-[#0F2922] hover:bg-[#FBF9F4]'
              }`}
            >
              <Bot className="w-3.5 h-3.5 text-[#D96B27]" />
              <span>Assistant</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('whatsapp')}
              className={`flex-1 py-2 px-2 rounded-xl text-xs font-mono-tech font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                activeTab === 'whatsapp'
                  ? 'bg-[#0F2922] text-[#FBF9F4] shadow-sm'
                  : 'text-[#14211D]/75 hover:text-[#0F2922] hover:bg-[#FBF9F4]'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#0D7A6F]" />
              <span>WhatsApp Desk</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('email')}
              className={`flex-1 py-2 px-2 rounded-xl text-xs font-mono-tech font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                activeTab === 'email'
                  ? 'bg-[#0F2922] text-[#FBF9F4] shadow-sm'
                  : 'text-[#14211D]/75 hover:text-[#0F2922] hover:bg-[#FBF9F4]'
              }`}
            >
              <Mail className="w-3.5 h-3.5 text-[#D96B27]" />
              <span>Email Desk</span>
            </button>
          </nav>

          {/* Tab 1: Assistant / Chat */}
          {activeTab === 'chat' && (
            <div className="flex-1 flex flex-col min-h-0 bg-[#FBF9F4]">
              {/* Message History */}
              <div className="flex-1 p-3.5 overflow-y-auto space-y-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.sender === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed shadow-sm ${
                        msg.sender === 'user'
                          ? 'bg-[#0D7A6F] text-[#FBF9F4] rounded-br-sm'
                          : 'bg-white text-[#14211D] border border-[#14211D]/10 rounded-bl-sm'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-1 font-mono-tech text-[10px] opacity-70">
                        {msg.sender === 'user' ? (
                          <>
                            <span>You</span>
                            <User className="w-2.5 h-2.5" />
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-2.5 h-2.5 text-[#D96B27]" />
                            <span>Himalayan Desk Assistant</span>
                          </>
                        )}
                        <span>· {msg.timestamp}</span>
                      </div>
                      <p className="whitespace-pre-line">{msg.text}</p>

                      {/* Suggested actions / Handoff buttons */}
                      {msg.suggestedActions && msg.suggestedActions.length > 0 ? (
                        <div className="mt-2.5 pt-2 border-t border-[#14211D]/10 flex flex-wrap gap-1.5">
                          {msg.suggestedActions.map((act, idx) => {
                            if (act.actionType === 'planner') {
                              const plannerUrl = tripContext && Object.keys(tripContext).length > 0
                                ? `/planner?ctx=${encodeItineraryContext(tripContext)}`
                                : '/planner';
                              return (
                                <a
                                  key={`action-${idx}`}
                                  href={plannerUrl}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#D96B27] text-[#FBF9F4] text-[10px] font-mono-tech hover:bg-[#b85419] transition shadow-xs"
                                >
                                  <Compass className="w-3 h-3" />
                                  <span>{act.label}</span>
                                </a>
                              );
                            }
                            const href = act.actionType === 'whatsapp'
                              ? buildDirectWhatsAppUrl(act.message || 'Hello MyTravelExpert! I would like to plan a Himalayan tour.')
                              : buildBusinessEmailMailto({
                                  subject: 'Himalayan Travel Enquiry',
                                  body: act.message || 'Hello MyTravelExpert! Please send details.'
                                });
                            return (
                              <a
                                key={`action-${idx}`}
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#0F2922] text-[#FBF9F4] text-[10px] font-mono-tech hover:bg-[#153D35] transition shadow-xs"
                              >
                                {act.actionType === 'whatsapp' ? (
                                  <MessageSquare className="w-3 h-3 text-[#25D366]" />
                                ) : (
                                  <Mail className="w-3 h-3 text-[#D96B27]" />
                                )}
                                <span>{act.label}</span>
                                <ExternalLink className="w-2.5 h-2.5 opacity-70" />
                              </a>
                            );
                          })}
                        </div>
                      ) : msg.suggestedAction ? (
                        <div className="mt-2.5 pt-2 border-t border-[#14211D]/10">
                          <a
                            href={
                              msg.suggestedAction.actionType === 'whatsapp'
                                ? buildDirectWhatsAppUrl(msg.suggestedAction.message)
                                : buildBusinessEmailMailto({
                                    subject: 'Himalayan Travel Enquiry',
                                    body: msg.suggestedAction.message
                                  })
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0F2922] text-[#FBF9F4] text-[11px] font-mono-tech hover:bg-[#153D35] transition"
                          >
                            <MessageSquare className="w-3 h-3 text-[#D96B27]" />
                            <span>{msg.suggestedAction.label}</span>
                            <ExternalLink className="w-2.5 h-2.5 opacity-70" />
                          </a>
                        </div>
                      ) : null}
                    </div>
                  </div>
                ))}

                {isTyping && (
                  <div className="flex items-center gap-1.5 text-xs text-[#0F2922]/70 font-mono-tech py-1 px-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0D7A6F] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0D7A6F] animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0D7A6F] animate-bounce [animation-delay:0.4s]" />
                    <span>Desk assistant is preparing information...</span>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input */}
              <form
                onSubmit={handleSendMessage}
                className="p-2.5 bg-white border-t border-[#14211D]/10 flex items-center gap-2"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Ask about Sikkim ILP, Nathula, weather, cabs..."
                  aria-label="Ask about permits, weather, transfers"
                  className="flex-1 min-h-[42px] px-3.5 py-2 text-xs rounded-xl bg-[#FBF9F4] border border-[#14211D]/15 focus:outline-none focus:border-[#0D7A6F] text-[#14211D]"
                />
                <button
                  type="submit"
                  disabled={!inputMessage.trim()}
                  aria-label="Send query"
                  className="min-h-[42px] min-w-[42px] rounded-xl bg-[#0F2922] text-[#FBF9F4] hover:bg-[#153D35] disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center justify-center cursor-pointer"
                >
                  <Send className="w-4 h-4 text-[#D96B27]" />
                </button>
              </form>
            </div>
          )}

          {/* Tab 2: Direct WhatsApp Desk */}
          {activeTab === 'whatsapp' && (
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-[#FBF9F4]">
              <div className="p-3 rounded-xl bg-white border border-[#0D7A6F]/30 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-mono-tech font-bold text-[#0F2922]">
                  <MessageSquare className="w-4 h-4 text-[#0D7A6F]" />
                  <span>Direct WhatsApp Channel</span>
                </div>
                <p className="text-xs text-[#14211D]/80 leading-relaxed">
                  Chat directly with our Bagdogra operations team at{' '}
                  <span className="font-mono-tech font-semibold text-[#0F2922]">
                    {VERIFIED_BUSINESS_CONTACT.phoneDisplay}
                  </span>
                  . Real-time assistance for custom itineraries, hotel videos, and mountain cab dispatch.
                </p>
              </div>

              <form onSubmit={handleDispatchQuickWhatsApp} className="space-y-3">
                <div>
                  <label htmlFor="wa-input-name" className="block text-[11px] font-mono-tech uppercase tracking-wider text-[#0F2922]/80 font-bold mb-1">
                    Your Name
                  </label>
                  <input
                    id="wa-input-name"
                    type="text"
                    value={waName}
                    onChange={(e) => setWaName(e.target.value)}
                    placeholder="e.g. Arun Kumar"
                    className="w-full min-h-[40px] px-3 py-2 text-xs rounded-xl bg-white border border-[#14211D]/15 focus:outline-none focus:border-[#0D7A6F]"
                  />
                </div>

                <div>
                  <label htmlFor="wa-select-dest" className="block text-[11px] font-mono-tech uppercase tracking-wider text-[#0F2922]/80 font-bold mb-1">
                    Circuit / Region
                  </label>
                  <select
                    id="wa-select-dest"
                    value={waDestination}
                    onChange={(e) => setWaDestination(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-2 text-xs rounded-xl bg-white border border-[#14211D]/15 focus:outline-none focus:border-[#0D7A6F]"
                  >
                    <option value="Sikkim & Darjeeling">Sikkim &amp; Darjeeling</option>
                    <option value="North Sikkim (Lachung & Lachen)">North Sikkim (Lachung, Lachen, Zero Point)</option>
                    <option value="Dooars Wildlife Circuit">Dooars Wildlife Circuit (Lataguri, Jaldapara)</option>
                    <option value="Bhutan Cultural Gateway">Bhutan Cultural Gateway (Phuentsholing, Thimphu, Paro)</option>
                    <option value="Zuluk Old Silk Route">Zuluk Old Silk Route</option>
                    <option value="Bagdogra / NJP Cab Transfer">Bagdogra (IXB) / NJP Cab Transfer</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="wa-input-note" className="block text-[11px] font-mono-tech uppercase tracking-wider text-[#0F2922]/80 font-bold mb-1">
                    Enquiry Details / Dates
                  </label>
                  <textarea
                    id="wa-input-note"
                    rows={3}
                    value={waNote}
                    onChange={(e) => setWaNote(e.target.value)}
                    placeholder="e.g. 4 adults travelling in late November, need Innova cab from IXB and permit guidance."
                    className="w-full p-3 text-xs rounded-xl bg-white border border-[#14211D]/15 focus:outline-none focus:border-[#0D7A6F]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-[#0D7A6F] text-[#FBF9F4] font-mono-tech text-xs uppercase tracking-wider font-bold hover:bg-[#0F2922] transition flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <MessageSquare className="w-4 h-4 text-[#D96B27]" />
                  <span>Open WhatsApp &amp; Send Enquiry</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </button>
              </form>

              <div className="pt-2 border-t border-[#14211D]/10">
                <a
                  href={`tel:${VERIFIED_BUSINESS_CONTACT.phonePrimary}`}
                  className="w-full min-h-[40px] px-4 py-2 rounded-full bg-white border border-[#14211D]/20 text-[#0F2922] font-mono-tech text-xs font-semibold hover:border-[#0D7A6F] transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-[#0D7A6F]" />
                  <span>Call Desk: {VERIFIED_BUSINESS_CONTACT.phoneDisplay}</span>
                </a>
              </div>
            </div>
          )}

          {/* Tab 3: Email Desk */}
          {activeTab === 'email' && (
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-[#FBF9F4]">
              <div className="p-3 rounded-xl bg-white border border-[#0D7A6F]/30 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-mono-tech font-bold text-[#0F2922]">
                  <Mail className="w-4 h-4 text-[#D96B27]" />
                  <span>Official Business Email</span>
                </div>
                <p className="text-xs text-[#14211D]/80 leading-relaxed">
                  Send your enquiry directly to{' '}
                  <span className="font-mono-tech font-semibold text-[#0F2922] break-all">
                    {VERIFIED_BUSINESS_CONTACT.businessEmail}
                  </span>
                  . Our operations team reviews all incoming itinerary requests within 24 hours.
                </p>
              </div>

              <form onSubmit={handleDispatchEmail} className="space-y-3">
                <div>
                  <label htmlFor="email-input-name" className="block text-[11px] font-mono-tech uppercase tracking-wider text-[#0F2922]/80 font-bold mb-1">
                    Full Name *
                  </label>
                  <input
                    id="email-input-name"
                    type="text"
                    required
                    value={emailName}
                    onChange={(e) => setEmailName(e.target.value)}
                    placeholder="e.g. Arun Kumar"
                    className="w-full min-h-[40px] px-3 py-2 text-xs rounded-xl bg-white border border-[#14211D]/15 focus:outline-none focus:border-[#0D7A6F]"
                  />
                </div>

                <div>
                  <label htmlFor="email-input-address" className="block text-[11px] font-mono-tech uppercase tracking-wider text-[#0F2922]/80 font-bold mb-1">
                    Your Email *
                  </label>
                  <input
                    id="email-input-address"
                    type="email"
                    required
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    placeholder="e.g. name@domain.com"
                    className="w-full min-h-[40px] px-3 py-2 text-xs rounded-xl bg-white border border-[#14211D]/15 focus:outline-none focus:border-[#0D7A6F]"
                  />
                </div>

                <div>
                  <label htmlFor="email-input-subject" className="block text-[11px] font-mono-tech uppercase tracking-wider text-[#0F2922]/80 font-bold mb-1">
                    Subject
                  </label>
                  <input
                    id="email-input-subject"
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-2 text-xs rounded-xl bg-white border border-[#14211D]/15 focus:outline-none focus:border-[#0D7A6F]"
                  />
                </div>

                <div>
                  <label htmlFor="email-input-body" className="block text-[11px] font-mono-tech uppercase tracking-wider text-[#0F2922]/80 font-bold mb-1">
                    Message / Travel Requirements *
                  </label>
                  <textarea
                    id="email-input-body"
                    required
                    rows={3}
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    placeholder="Mention destination, dates, adults/children, pickup requirements..."
                    className="w-full p-3 text-xs rounded-xl bg-white border border-[#14211D]/15 focus:outline-none focus:border-[#0D7A6F]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-[#0F2922] text-[#FBF9F4] font-mono-tech text-xs uppercase tracking-wider font-bold hover:bg-[#153D35] transition flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <Mail className="w-4 h-4 text-[#D96B27]" />
                  <span>Draft &amp; Send to Business Email</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </button>
              </form>
            </div>
          )}

          {/* Footer Notice */}
          <footer className="p-2.5 bg-[#F3EFE6] border-t border-[#14211D]/10 text-center">
            <p className="text-[10px] text-[#14211D]/70 font-mono-tech">
              MyTravelExpert Corporate Office · Bagdogra Bhujiapani, WB 734014
            </p>
          </footer>
        </div>
      )}
    </>
  );
};

// Re-export as LiveChatWidget for backwards compatibility
export const LiveChatWidget: React.FC = () => {
  return <BusinessCommunicationWidget />;
};
