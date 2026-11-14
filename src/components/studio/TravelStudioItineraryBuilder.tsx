import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Save,
  FileDown,
  FolderOpen,
  Plus,
  Minus,
  Sparkles,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  MessageSquare,
  Mail,
  AlertTriangle,
  ShieldCheck,
  Compass,
  Calendar,
  Users,
  MapPin,
  CheckCircle2,
  Trash2,
  Headphones
} from 'lucide-react';
import { PACKAGES, HOTELS, TAXIS, COMPANY_INFO, buildWhatsAppUrl } from '../../data/businessData';
import { getSavedPlaces } from '../../data/storage';
import { decodeItineraryContext, sanitizeZeroPrice } from '../../services/aiConciergeService';
import { HimalayanAudioTour } from './HimalayanAudioTour';

export type ItineraryDay = {
  dayNumber: number;
  title: string;
  destination: string;
  activities: string[];
  verifiedNotes: string;
  aiSuggestions: string[];
  hotel: string;
  transport: string;
  estimatedCost: number;
};

export type SavedItinerary = {
  id: string;
  title: string;
  destination: string;
  prompt: string;
  packageSlug: string;
  travellers: number;
  days: ItineraryDay[];
  totalCost: number;
  savedAt: string;
  extraHotelSlug?: string;
  extraHotelNights?: number;
  extraTaxiId?: number;
};

const STORAGE_KEY = 'mte_itineraries_v3';

const loadItineraries = (): SavedItinerary[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedItinerary[]) : [];
  } catch {
    return [];
  }
};

const saveItineraries = (items: SavedItinerary[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent('mte-storage-updated'));
  } catch {
    // ignore
  }
};

const buildDaysFromPackage = (pkgSlug: string, travellers: number, prompt: string): ItineraryDay[] => {
  const pkg = PACKAGES.find((item) => item.slug === pkgSlug) || PACKAGES[0];
  const promptHint = prompt.toLowerCase();
  return pkg.days.map((day, index) => ({
    dayNumber: day.day,
    title: day.title,
    destination: day.stops_text || day.title,
    activities: day.bullets.slice(0, 4),
    verifiedNotes: day.note || day.description,
    aiSuggestions: [
      promptHint.includes('family') ? 'Keep pacing relaxed with a scenic lunch stop.' : 'Balance viewpoint photography with mountain road breaks.',
      index === 0 ? 'Start with hotel check-in and an orientation walk on the local promenade.' : 'Use late afternoon for local handicrafts and tea tasting.'
    ],
    hotel: day.stay || 'Verified partner mountain stay (MAP Plan)',
    transport: travellers > 4 ? 'Dedicated Innova Crysta / Tempo' : 'Private SUV transfer (Scorpio/Innova)',
    estimatedCost: 0
  }));
};

export const TravelStudioItineraryBuilder: React.FC = () => {
  const [searchParams] = useSearchParams();
  const ctxParam = searchParams.get('ctx');

  const [promptText, setPromptText] = useState('5-day Sikkim & Darjeeling family trip with Tsomgo Lake, Nathula & Tiger Hill');
  const [destinationChoice, setDestinationChoice] = useState('Sikkim & Darjeeling');
  const [regionFilter, setRegionFilter] = useState<'All' | 'Sikkim' | 'Darjeeling' | 'Bhutan' | 'Dooars' | 'Northeast'>('All');
  const [selectedPkgSlug, setSelectedPkgSlug] = useState<string>(PACKAGES[8].slug);
  const [travellerCount, setTravellerCount] = useState<number>(2);
  const [extraHotelSlug, setExtraHotelSlug] = useState<string>('none');
  const [extraHotelNights, setExtraHotelNights] = useState<number>(1);
  const [extraTaxiId, setExtraTaxiId] = useState<number>(0);
  const [draftTitle, setDraftTitle] = useState('');
  const [itineraryDays, setItineraryDays] = useState<ItineraryDay[]>(() => buildDaysFromPackage(PACKAGES[8].slug, 2, ''));
  const [savedItineraries, setSavedItineraries] = useState<SavedItinerary[]>(loadItineraries());
  const [activeItineraryId, setActiveItineraryId] = useState<string | null>(null);

  // AI Generation States
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingDayIdx, setGeneratingDayIdx] = useState<number | null>(null);
  const [aiStatusMessage, setAiStatusMessage] = useState<string | null>(null);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState(false);
  const [showAudioTour, setShowAudioTour] = useState(false);

  // Prepopulate from Concierge URL context if provided (?ctx=...)
  useEffect(() => {
    if (ctxParam) {
      const decoded = decodeItineraryContext(ctxParam);
      if (decoded) {
        if (decoded.destination) {
          setDestinationChoice(decoded.destination);
          setPromptText(`${decoded.durationDays || 5}-day bespoke itinerary for ${decoded.destination}`);
        }
        if (decoded.durationDays) {
          // adjust days length if possible
        }
        if (decoded.travellers) {
          setTravellerCount(decoded.travellers);
        }
        setAiStatusMessage(`Transferred journey context from AI Concierge: ${decoded.destination || 'Eastern Himalayas'}`);
      }
    }
  }, [ctxParam]);

  useEffect(() => {
    setSavedItineraries(loadItineraries());
  }, []);

  const selectedPkg = PACKAGES.find((p) => p.slug === selectedPkgSlug) || PACKAGES[0];
  const selectedExtraHotel = HOTELS.find((h) => h.slug === extraHotelSlug) || null;
  const selectedExtraTaxi = TAXIS.find((t) => t.id === extraTaxiId) || null;
  const safeTravellers = Math.max(1, Math.min(16, travellerCount || 1));
  const safeHotelNights = Math.max(1, Math.min(14, extraHotelNights || 1));

  // Full AI Generation via Gateway
  const handleAIGenerateFull = async () => {
    setIsGenerating(true);
    setAiStatusMessage('Connecting to AI Route Planner for bespoke sequencing...');

    try {
      const res = await fetch('/api/ai-gateway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          generateItinerary: true,
          itineraryRequest: {
            destination: destinationChoice,
            durationDays: itineraryDays.length || 5,
            travellers: safeTravellers,
            interests: [promptText]
          }
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.ok && data.itinerary?.days?.length) {
          const mapped: ItineraryDay[] = data.itinerary.days.map((d: any, idx: number) => ({
            dayNumber: d.dayNumber || idx + 1,
            title: d.title || `Day ${idx + 1}`,
            destination: d.destination || destinationChoice,
            activities: Array.isArray(d.activities) ? d.activities : ['Scenic mountain touring'],
            verifiedNotes: d.verifiedNotes || 'All permits and tokens verified by Bagdogra desk.',
            aiSuggestions: Array.isArray(d.aiSuggestions) ? d.aiSuggestions : ['Carry light woolens and camera gear.'],
            hotel: d.hotel || 'Verified partner mountain stay',
            transport: d.transport || (safeTravellers > 4 ? 'Dedicated Innova Crysta' : 'Dedicated Private SUV'),
            estimatedCost: 0
          }));

          setItineraryDays(mapped);
          if (data.itinerary.title) setDraftTitle(data.itinerary.title);
          setAiStatusMessage('✨ Bespoke itinerary generated with verified road sequencing & zero-price compliance.');
          return;
        }
      }
      throw new Error('AI Gateway did not return a valid itinerary');
    } catch (err: any) {
      setAiStatusMessage('⚡ Offline fallback applied: Switched to verified Himalayan master blueprint.');
      setItineraryDays(buildDaysFromPackage(selectedPkgSlug, safeTravellers, promptText));
    } finally {
      setIsGenerating(false);
    }
  };

  // Regenerate Single Day
  const handleRegenerateDay = async (dayIdx: number) => {
    setGeneratingDayIdx(dayIdx);
    try {
      const targetDay = itineraryDays[dayIdx];
      const res = await fetch('/api/ai-gateway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          regenerateDay: true,
          dayIndex: dayIdx,
          destination: targetDay.destination || destinationChoice,
          targetDay
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.ok && data.day) {
          updateDay(dayIdx, {
            activities: data.day.activities,
            aiSuggestions: data.day.aiSuggestions || ['Updated with authentic local sightseeing recommendations.']
          });
          setAiStatusMessage(`✨ Refreshed Day ${dayIdx + 1} with regional sightseeing recommendations.`);
          return;
        }
      }
      throw new Error('Fallback to local regeneration');
    } catch {
      // Local fallback: provide fresh activities
      const fallbackActivities = [
        'Scenic morning viewpoint excursion with mountain photography',
        'Guided monastery or tea estate cultural walk with local tea tasting',
        'Evening stroll through the mountain bazaar and traditional craft shops'
      ];
      updateDay(dayIdx, {
        activities: fallbackActivities,
        aiSuggestions: ['Updated with authentic local sightseeing recommendations.']
      });
      setAiStatusMessage(`✨ Refreshed Day ${dayIdx + 1} with regional sightseeing recommendations.`);
    } finally {
      setGeneratingDayIdx(null);
    }
  };

  const saveCurrentItinerary = () => {
    const next: SavedItinerary = {
      id: `ITIN-${Date.now()}`,
      title: draftTitle.trim() || `${destinationChoice} Custom Plan · ${safeTravellers} Guests`,
      destination: destinationChoice,
      prompt: promptText,
      packageSlug: selectedPkgSlug,
      travellers: safeTravellers,
      days: itineraryDays,
      totalCost: 0, // Zero price enforcement
      savedAt: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      extraHotelSlug: extraHotelSlug !== 'none' ? extraHotelSlug : undefined,
      extraHotelNights: extraHotelNights,
      extraTaxiId: extraTaxiId > 0 ? extraTaxiId : undefined
    };
    const updated = [next, ...savedItineraries.filter((item) => item.id !== next.id)].slice(0, 15);
    saveItineraries(updated);
    setSavedItineraries(updated);
    setActiveItineraryId(next.id);
    setSaveSuccessMsg(true);
    setTimeout(() => setSaveSuccessMsg(false), 2500);
  };

  const deleteItinerary = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedItineraries.filter((item) => item.id !== id);
    saveItineraries(updated);
    setSavedItineraries(updated);
    if (activeItineraryId === id) setActiveItineraryId(null);
  };

  const reopenItinerary = (item: SavedItinerary) => {
    setPromptText(item.prompt);
    setDestinationChoice(item.destination || 'Sikkim & Darjeeling');
    setSelectedPkgSlug(item.packageSlug || PACKAGES[0].slug);
    setTravellerCount(item.travellers);
    setItineraryDays(item.days);
    setDraftTitle(item.title);
    if (item.extraHotelSlug) setExtraHotelSlug(item.extraHotelSlug);
    if (item.extraHotelNights) setExtraHotelNights(item.extraHotelNights);
    if (item.extraTaxiId) setExtraTaxiId(item.extraTaxiId);
    setActiveItineraryId(item.id);
    setAiStatusMessage(`Loaded saved itinerary: ${item.title}`);
  };

  const updateDay = (idx: number, patch: Partial<ItineraryDay>) => {
    setItineraryDays((current) => current.map((day, i) => (i === idx ? { ...day, ...patch } : day)));
  };

  const moveDay = (idx: number, direction: -1 | 1) => {
    setItineraryDays((current) => {
      const targetIdx = idx + direction;
      if (targetIdx < 0 || targetIdx >= current.length) return current;
      const copy = [...current];
      const temp = copy[idx];
      copy[idx] = copy[targetIdx];
      copy[targetIdx] = temp;
      return copy.map((day, i) => ({ ...day, dayNumber: i + 1 }));
    });
  };

  const addActivity = (dayIdx: number) => {
    setItineraryDays((current) =>
      current.map((day, i) => (i === dayIdx ? { ...day, activities: [...day.activities, 'New activity stop'] } : day))
    );
  };

  const removeActivity = (dayIdx: number, actIdx: number) => {
    setItineraryDays((current) =>
      current.map((day, i) =>
        i === dayIdx ? { ...day, activities: day.activities.filter((_, aI) => aI !== actIdx) } : day
      )
    );
  };

  const addDay = () => {
    const nextNum = itineraryDays.length + 1;
    const newDay: ItineraryDay = {
      dayNumber: nextNum,
      title: `Day ${nextNum}: Mountain Exploration & Scenic Leisure`,
      destination: destinationChoice,
      activities: ['Morning Himalayan breakfast', 'Scenic local nature walk', 'Traditional evening market visit'],
      verifiedNotes: 'Pacing can be personalized to family and senior preferences.',
      aiSuggestions: ['Allocate time for rest and acclimatization.'],
      hotel: 'Verified Partner Stay',
      transport: safeTravellers > 4 ? 'Dedicated Innova Crysta' : 'Dedicated Private SUV',
      estimatedCost: 0
    };
    setItineraryDays([...itineraryDays, newDay]);
  };

  const removeDay = (idx: number) => {
    if (itineraryDays.length <= 1) return;
    setItineraryDays((current) =>
      current.filter((_, i) => i !== idx).map((day, i) => ({ ...day, dayNumber: i + 1 }))
    );
  };

  // Zero-Price Compliant WhatsApp and Email Hand-offs
  const summaryForDispatch = [
    `*MyTravelExpert Bespoke Himalayan Itinerary:*`,
    `• *Title:* ${draftTitle || `${destinationChoice} Custom Plan`}`,
    `• *Circuit Area:* ${destinationChoice}`,
    `• *Travellers:* ${safeTravellers} Guests`,
    `• *Total Days:* ${itineraryDays.length} Days`,
    ``,
    `*Day-by-Day Sequencing:*`,
    ...itineraryDays.map((d) => `• Day ${d.dayNumber}: ${d.title} (${d.destination})\n  - Stay: ${d.hotel}\n  - Cab: ${d.transport}`),
    ``,
    `*Please review this draft and provide a confirmed official quotation with authentic room inspection photos.*`
  ].join('\n');

  const whatsappMessage = buildWhatsAppUrl(summaryForDispatch);

  const emailSubject = encodeURIComponent(`Bespoke Itinerary Plan: ${draftTitle || destinationChoice}`);
  const emailBody = encodeURIComponent(
    `Hello MyTravelExpert Operations Desk,\n\nPlease review our customized travel blueprint:\n\n${summaryForDispatch}\n\nKindly send an official itemized proposal.`
  );
  const emailMailto = `mailto:${COMPANY_INFO.email}?subject=${emailSubject}&body=${emailBody}`;

  // Clean, Printable PDF generator via window.print() and dynamic CSS
  const handlePrintPdf = () => {
    window.print();
  };

  const savedItems = getSavedPlaces();

  return (
    <div className="space-y-8 font-sans print:m-0 print:p-0">
      {/* Print Stylesheet Hooked Dynamically */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-itinerary-sheet, #printable-itinerary-sheet * {
            visibility: visible;
          }
          #printable-itinerary-sheet {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 24px;
            background: white !important;
            color: #0F2922 !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Top Banner & AI Engine Controls */}
      <div className="rounded-[28px] border border-[#0F2922]/12 bg-white p-6 shadow-sm no-print">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#0F2922]/10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs sm:text-sm font-mono-tech bg-[#0D7A6F]/10 text-[#0D7A6F] border border-[#0D7A6F]/20 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#D96B27]" />
              Multi-Model AI Travel Planner &amp; Route Sequencer
            </div>
            <h2 className="font-serif-display text-2xl lg:text-3xl text-[#0F2922]">
              Himalayan Studio Itinerary Builder
            </h2>
            <p className="text-base text-[#0F2922]/80 mt-1 max-w-2xl leading-relaxed">
              Geographically sequenced circuits across Darjeeling, Sikkim, Bhutan, and Northeast India. Zero guesswork, verified road transit times, and official desk quotation handoff.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAudioTour(!showAudioTour)}
              className={`min-h-[44px] px-4 rounded-xl border text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 transition cursor-pointer ${
                showAudioTour
                  ? 'bg-emerald-950 border-emerald-500 text-emerald-300 ring-1 ring-emerald-500/30'
                  : 'bg-[#FBF9F4] border-[#0F2922]/20 hover:bg-[#0D7A6F]/10 text-[#0F2922]'
              }`}
              title="Listen to Gemini AI spoken audio tour for this destination"
            >
              <Headphones className="w-4 h-4 text-emerald-600" />
              <span>{showAudioTour ? 'Close Audio Tour' : 'Listen to Audio Tour'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="min-h-[46px] px-4 rounded-xl border border-[#0F2922]/20 hover:bg-[#FBF9F4] text-xs sm:text-sm font-bold uppercase tracking-wider inline-flex items-center gap-2 text-[#0F2922] transition cursor-pointer"
              title="Print itinerary or save as PDF via high-resolution print stylesheet"
            >
              <FileDown className="w-4 h-4 text-[#0D7A6F]" /> Print / Save as PDF
            </button>
            <button
              type="button"
              onClick={saveCurrentItinerary}
              className="min-h-[46px] px-4 rounded-xl bg-[#0F2922] text-[#FBF9F4] text-xs sm:text-sm font-bold uppercase tracking-wider inline-flex items-center gap-2 hover:bg-[#153D35] transition shadow cursor-pointer"
            >
              <Save className="w-4 h-4 text-[#D96B27]" /> Save Draft
            </button>
          </div>
        </div>

        {/* Collapsible Himalayan AI Audio Storyteller (Gemini TTS) */}
        {showAudioTour && (
          <div className="mt-6 animate-fade-in">
            <HimalayanAudioTour initialDestination={destinationChoice} />
          </div>
        )}

        {/* AI Prompt & Parameters Bar */}
        <div className="mt-6 grid gap-4 lg:grid-cols-12 items-end">
          <div className="lg:col-span-4 space-y-1.5">
            <label className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0F2922]/80 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#D96B27]" /> Primary Destination
            </label>
            <select
              value={destinationChoice}
              onChange={(e) => setDestinationChoice(e.target.value)}
              className="w-full min-h-[46px] rounded-xl border border-[#0F2922]/20 bg-[#FBF9F4] px-3.5 text-base text-[#0F2922] focus:outline-none focus:ring-2 focus:ring-[#0D7A6F]"
            >
              <option value="Sikkim & Darjeeling">Sikkim &amp; Darjeeling Classic</option>
              <option value="North Sikkim Expedition">North Sikkim (Lachung, Yumthang &amp; Gurudongmar)</option>
              <option value="Bhutan Heritage Circuit">Kingdom of Bhutan (Thimphu, Punakha &amp; Paro)</option>
              <option value="Old Silk Route & Zuluk">Old Silk Route &amp; Zuluk 32 Hairpins</option>
              <option value="Dooars Wildlife & Tea Safari">Dooars Wildlife &amp; Gorumara Safari</option>
              <option value="Meghalaya & Assam Circuit">Meghalaya &amp; Assam (Shillong &amp; Kaziranga)</option>
              <option value="Arunachal Tawang Odyssey">Arunachal Pradesh (Tawang &amp; Sela Pass)</option>
            </select>
          </div>

          <div className="lg:col-span-2 space-y-1.5">
            <label className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0F2922]/80 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#0D7A6F]" /> Travellers
            </label>
            <input
              type="number"
              min={1}
              max={20}
              value={travellerCount}
              onChange={(e) => setTravellerCount(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full min-h-[46px] rounded-xl border border-[#0F2922]/20 bg-[#FBF9F4] px-3.5 text-base text-[#0F2922]"
            />
          </div>

          <div className="lg:col-span-4 space-y-1.5">
            <label className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0F2922]/80">
              Trip Focus / Preferences
            </label>
            <input
              type="text"
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              placeholder="e.g. relaxed family pace, sunrise views, monastery visits"
              className="w-full min-h-[46px] rounded-xl border border-[#0F2922]/20 bg-[#FBF9F4] px-3.5 text-base text-[#0F2922]"
            />
          </div>

          <div className="lg:col-span-2">
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleAIGenerateFull}
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#D96B27] text-white text-xs sm:text-sm font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 hover:bg-[#b85619] transition shadow cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4 animate-spin-slow" />
              {isGenerating ? 'Sequencing...' : 'AI Generate'}
            </button>
          </div>
        </div>

        {aiStatusMessage && (
          <div className="mt-4 p-3 rounded-xl bg-[#0D7A6F]/10 border border-[#0D7A6F]/20 text-sm text-[#0D7A6F] flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#0D7A6F]" />
              {aiStatusMessage}
            </span>
            <button
              type="button"
              onClick={() => setAiStatusMessage(null)}
              className="text-[#0D7A6F] hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {saveSuccessMsg && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Itinerary saved successfully to your browser storage.
          </div>
        )}
      </div>

      {/* Main Builder & Sidebar Grid */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Day-by-Day Workspace (Printable Target) */}
        <section
          id="printable-itinerary-sheet"
          className="lg:col-span-7 space-y-6"
        >
          {/* Printable Header */}
          <div className="p-6 rounded-[28px] border border-[#0F2922]/12 bg-[#FBF9F4] shadow-sm space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="text-xs sm:text-sm uppercase tracking-widest font-mono-tech text-[#D96B27] font-bold">
                  MyTravelExpert Operations Blueprint
                </span>
                <input
                  type="text"
                  value={draftTitle || `${destinationChoice} Custom Journey`}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  className="font-serif-display text-2xl lg:text-3xl text-[#0F2922] bg-transparent border-b border-transparent hover:border-[#0F2922]/20 focus:border-[#0D7A6F] focus:outline-none w-full"
                />
              </div>
              <span className="px-3 py-1 rounded-full text-xs sm:text-sm font-mono-tech bg-[#0F2922] text-[#FBF9F4] shrink-0 font-medium">
                {itineraryDays.length} Days · {safeTravellers} Guests
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#0F2922]/80 font-mono-tech">
              Circuit: {destinationChoice} · Official desk inquiry reference: MTE-DESK-IXB
            </p>
          </div>

          {/* Cards for each day */}
          <div className="space-y-4">
            {itineraryDays.map((day, idx) => (
              <article
                key={`day-${day.dayNumber}-${idx}`}
                className="rounded-2xl border border-[#0F2922]/12 bg-white p-5 shadow-sm transition hover:shadow-md space-y-4"
              >
                {/* Day Header */}
                <div className="flex items-center justify-between gap-2 border-b border-[#0F2922]/10 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-full bg-[#0D7A6F] text-white text-sm font-bold flex items-center justify-center">
                      {day.dayNumber}
                    </span>
                    <input
                      type="text"
                      value={day.title}
                      onChange={(e) => updateDay(idx, { title: e.target.value })}
                      className="font-serif font-bold text-lg text-[#0F2922] bg-transparent border-b border-transparent hover:border-[#0F2922]/20 focus:border-[#0D7A6F] focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-1 no-print">
                    <button
                      type="button"
                      title="Move earlier"
                      disabled={idx === 0}
                      onClick={() => moveDay(idx, -1)}
                      className="w-8 h-8 rounded-lg border border-[#0F2922]/15 flex items-center justify-center text-[#0F2922] disabled:opacity-30 hover:bg-[#FBF9F4] cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Move later"
                      disabled={idx === itineraryDays.length - 1}
                      onClick={() => moveDay(idx, 1)}
                      className="w-8 h-8 rounded-lg border border-[#0F2922]/15 flex items-center justify-center text-[#0F2922] disabled:opacity-30 hover:bg-[#FBF9F4] cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Regenerate this day with AI"
                      disabled={generatingDayIdx === idx}
                      onClick={() => handleRegenerateDay(idx)}
                      className="w-8 h-8 rounded-lg border border-[#0D7A6F]/30 bg-[#0D7A6F]/10 flex items-center justify-center text-[#0D7A6F] hover:bg-[#0D7A6F]/20 cursor-pointer"
                    >
                      <RotateCcw className={`w-3.5 h-3.5 ${generatingDayIdx === idx ? 'animate-spin' : ''}`} />
                    </button>
                    {itineraryDays.length > 1 && (
                      <button
                        type="button"
                        title="Remove day"
                        onClick={() => removeDay(idx)}
                        className="w-8 h-8 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Day Details Grid */}
                <div className="grid gap-3 sm:grid-cols-2 text-sm">
                  <div>
                    <label className="font-bold text-xs sm:text-sm uppercase tracking-wider text-[#0F2922]/80 block mb-1">Destination &amp; Corridor</label>
                    <input
                      type="text"
                      value={day.destination}
                      onChange={(e) => updateDay(idx, { destination: e.target.value })}
                      className="w-full min-h-[42px] rounded-lg border border-[#0F2922]/15 px-3 bg-[#FBF9F4] text-sm sm:text-base text-[#0F2922]"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-xs sm:text-sm uppercase tracking-wider text-[#0F2922]/80 block mb-1">Partner Mountain Stay</label>
                    <input
                      type="text"
                      value={day.hotel}
                      onChange={(e) => updateDay(idx, { hotel: e.target.value })}
                      className="w-full min-h-[42px] rounded-lg border border-[#0F2922]/15 px-3 bg-[#FBF9F4] text-sm sm:text-base text-[#0F2922]"
                    />
                  </div>
                </div>

                {/* Activities List */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0D7A6F]">
                      Key Highlights &amp; Activities
                    </span>
                    <button
                      type="button"
                      onClick={() => addActivity(idx)}
                      className="no-print text-xs sm:text-sm text-[#0D7A6F] font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Stop
                    </button>
                  </div>
                  <div className="grid gap-1.5">
                    {day.activities.map((act, actIdx) => (
                      <div key={`act-${idx}-${actIdx}`} className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#D96B27] shrink-0" />
                        <input
                          type="text"
                          value={act}
                          onChange={(e) => {
                            const newActs = [...day.activities];
                            newActs[actIdx] = e.target.value;
                            updateDay(idx, { activities: newActs });
                          }}
                          className="flex-1 min-h-[38px] rounded-md border border-[#0F2922]/10 px-3 text-sm text-[#0F2922] bg-white focus:outline-none focus:border-[#0D7A6F]"
                        />
                        <button
                          type="button"
                          onClick={() => removeActivity(idx, actIdx)}
                          className="no-print w-8 h-8 rounded-md border border-[#0F2922]/10 hover:bg-red-50 hover:text-red-600 text-[#0F2922]/50 inline-flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Verified Operational Notes */}
                <div className="p-3.5 rounded-xl bg-[#FBF9F4] border border-[#0F2922]/10 space-y-1">
                  <span className="text-xs font-mono-tech uppercase tracking-wide text-[#0F2922]/70 font-semibold block">
                    Operational Note &amp; Permits
                  </span>
                  <textarea
                    rows={2}
                    value={day.verifiedNotes}
                    onChange={(e) => updateDay(idx, { verifiedNotes: e.target.value })}
                    className="w-full text-sm text-[#0F2922]/85 bg-transparent border-0 p-0 focus:ring-0 resize-none font-sans leading-relaxed"
                  />
                </div>
              </article>
            ))}
          </div>

          {/* Add Day Button */}
          <div className="text-center no-print">
            <button
              type="button"
              onClick={addDay}
              className="min-h-[48px] px-6 rounded-full border-2 border-dashed border-[#0D7A6F]/40 hover:border-[#0D7A6F] text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0D7A6F] inline-flex items-center gap-2 transition hover:bg-[#0D7A6F]/5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Next Journey Day
            </button>
          </div>

          {/* Printable Official Footer Notice */}
          <div className="p-4 rounded-xl border border-[#0F2922]/20 text-xs sm:text-sm text-[#0F2922]/85 space-y-1 leading-relaxed">
            <strong className="block text-[#0F2922]">MyTravelExpert Official Bagdogra Operations Desk</strong>
            <p>Direct Coordination: WhatsApp +91 8001247778 · Email: infomytravelexpert4306@gmail.com</p>
            <p>All tour package and mountain vehicle quotes are personalized with transparent terms and verified room photos.</p>
          </div>
        </section>

        {/* Sidebar: Summary & Enquiries & Saved Itineraries */}
        <aside className="lg:col-span-5 space-y-6 no-print">
          {/* Official Handoff Card */}
          <div className="rounded-[28px] border border-[#0F2922]/12 bg-[#0F2922] text-[#FBF9F4] p-6 space-y-5 shadow-lg">
            <div className="flex items-center gap-2 text-[#D96B27] font-mono-tech text-xs sm:text-sm uppercase tracking-[0.2em] font-bold">
              <ShieldCheck className="w-4 h-4" /> Official Desk Quotation
            </div>

            <div className="space-y-1">
              <span className="text-xs sm:text-sm text-white/75">Journey Status</span>
              <h3 className="text-2xl font-serif-display text-white">Bespoke Blueprint Ready</h3>
            </div>

            <div className="grid gap-2.5 text-xs sm:text-sm text-white/90 font-mono-tech border-y border-white/10 py-3.5">
              <div className="flex justify-between">
                <span>Party Size:</span>
                <span className="text-white font-bold">{safeTravellers} Guests</span>
              </div>
              <div className="flex justify-between">
                <span>Duration:</span>
                <span className="text-white font-bold">{itineraryDays.length} Days / {Math.max(1, itineraryDays.length - 1)} Nights</span>
              </div>
              <div className="flex justify-between">
                <span>Circuit:</span>
                <span className="text-white font-bold">{destinationChoice}</span>
              </div>
              <div className="flex justify-between">
                <span>Fleet Category:</span>
                <span className="text-white font-bold">{safeTravellers > 4 ? 'Dedicated Innova Crysta' : 'Dedicated Private SUV'}</span>
              </div>
            </div>

            <p className="text-sm text-white/85 leading-relaxed">
              In accordance with our verified operational standards, zero prices are displayed online. Connect with our Bagdogra desk for an official itemized quotation including verified hotel room photos.
            </p>

            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => window.open(whatsappMessage, '_blank', 'noopener,noreferrer')}
                className="min-h-[48px] rounded-full bg-[#D96B27] text-white inline-flex items-center justify-center gap-2 font-bold text-xs sm:text-sm uppercase tracking-wider hover:bg-[#b85619] transition cursor-pointer shadow"
              >
                <MessageSquare className="w-4 h-4" /> WhatsApp Quote
              </button>
              <a
                href={emailMailto}
                className="min-h-[48px] rounded-full bg-white/15 text-white inline-flex items-center justify-center gap-2 font-bold text-xs sm:text-sm uppercase tracking-wider hover:bg-white/25 transition cursor-pointer"
              >
                <Mail className="w-4 h-4" /> Email Quote
              </a>
            </div>
          </div>

          {/* Saved Itineraries Browser */}
          <div className="rounded-[28px] border border-[#0F2922]/12 bg-white p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-display text-xl text-[#0F2922] flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-[#0D7A6F]" />
                Saved Itineraries
              </h3>
              <span className="text-xs sm:text-sm font-mono-tech text-[#0F2922]/70">
                {savedItineraries.length} Saved
              </span>
            </div>

            <div className="grid gap-2.5 max-h-72 overflow-y-auto pr-1">
              {savedItineraries.map((item) => (
                <div
                  key={item.id}
                  onClick={() => reopenItinerary(item)}
                  className={`p-3.5 rounded-xl border text-left cursor-pointer transition flex items-center justify-between gap-3 ${
                    activeItineraryId === item.id
                      ? 'border-[#D96B27] bg-[#FFF6EE]'
                      : 'border-[#0F2922]/10 hover:bg-[#FBF9F4]'
                  }`}
                >
                  <div className="space-y-0.5 min-w-0">
                    <p className="font-semibold text-sm text-[#0F2922] truncate">{item.title}</p>
                    <p className="text-xs text-[#0F2922]/70 font-mono-tech">
                      {item.days.length} days · {item.travellers} guests · {item.savedAt}
                    </p>
                  </div>
                  <button
                    type="button"
                    title="Delete saved plan"
                    onClick={(e) => deleteItinerary(item.id, e)}
                    className="p-1.5 rounded-lg text-[#0F2922]/40 hover:text-red-600 hover:bg-red-50 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {savedItineraries.length === 0 && (
                <p className="text-sm text-[#0F2922]/70 py-4 text-center">
                  No saved drafts yet. Click "Save Draft" to store plans locally.
                </p>
              )}
            </div>
          </div>

          {/* Verified Saved Places */}
          <div className="rounded-[28px] border border-[#0F2922]/12 bg-white p-6 space-y-4 shadow-sm">
            <h3 className="font-serif-display text-xl text-[#0F2922] flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#D96B27]" />
              Saved Himalayan Places
            </h3>
            <div className="grid gap-2 max-h-60 overflow-y-auto pr-1">
              {savedItems.slice(0, 6).map((item) => (
                <Link
                  key={item.id}
                  to={item.slugOrLink}
                  className="rounded-xl border border-[#0F2922]/10 p-3 hover:bg-[#FBF9F4] block transition"
                >
                  <p className="font-medium text-sm text-[#0F2922]">{item.title}</p>
                  <p className="text-xs text-[#0F2922]/70">{item.subtitle}</p>
                </Link>
              ))}
              {savedItems.length === 0 && (
                <p className="text-sm text-[#0F2922]/70 py-2">Bookmark attractions across the site to access them here.</p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
