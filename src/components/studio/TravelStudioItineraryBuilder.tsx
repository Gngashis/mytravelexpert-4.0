import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ResponsiveImage } from '../common/ResponsiveImage';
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
  ShieldCheck,
  Compass,
  Users,
  MapPin,
  CheckCircle2,
  Trash2,
  Headphones,
  ChevronDown
} from 'lucide-react';
import { PACKAGES, HOTELS, TAXIS, COMPANY_INFO, buildWhatsAppUrl } from '../../data/businessData';
import { getSavedPlaces } from '../../data/storage';
import { decodeItineraryContext } from '../../services/aiConciergeService';
import { matchAuthenticDestinationPhoto } from '../../services/conciergeItineraryExtractor';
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
const DEFAULT_PACKAGE =
  PACKAGES.find((item) => item.slug === 'darjeeling-sikkim-via-pelling') || PACKAGES[0];

function matchPackageToDestination(destination: string) {
  const normalized = destination.toLowerCase();
  const matches = (item: (typeof PACKAGES)[number], terms: RegExp) =>
    terms.test(`${item.name} ${item.destination} ${item.slug}`);
  if (/bhutan|paro|thimphu|punakha/.test(normalized)) return PACKAGES.find((item) => matches(item, /bhutan/));
  if (/dooars|gorumara|jaldapara/.test(normalized)) return PACKAGES.find((item) => matches(item, /dooars/));
  if (/zuluk|silk route/.test(normalized)) return PACKAGES.find((item) => matches(item, /zuluk|silk-route/));
  if (/north sikkim|lachung|lachen|yumthang|gurudongmar/.test(normalized)) {
    return PACKAGES.find((item) => matches(item, /gangtok-lachung-lachen|lachung-yumthang/));
  }
  if (/darjeeling/.test(normalized) && !/sikkim/.test(normalized)) {
    return PACKAGES.find((item) => item.slug === 'darjeeling-sikkim-via-pelling') ||
      PACKAGES.find((item) => matches(item, /darjeeling/));
  }
  if (/sikkim|gangtok|darjeeling/.test(normalized)) return DEFAULT_PACKAGE;
  return undefined;
}

function normalizeDestinationChoice(destination: string): string {
  const normalized = destination.toLowerCase();
  if (/bhutan|paro|thimphu|punakha/.test(normalized)) return 'Bhutan Heritage Circuit';
  if (/dooars|gorumara|jaldapara/.test(normalized)) return 'Dooars Wildlife & Tea Safari';
  if (/zuluk|silk route/.test(normalized)) return 'Old Silk Route & Zuluk';
  if (/north sikkim|lachung|lachen|yumthang|gurudongmar/.test(normalized)) return 'North Sikkim Expedition';
  if (/meghalaya|assam/.test(normalized)) return 'Meghalaya & Assam Circuit';
  if (/arunachal|tawang/.test(normalized)) return 'Arunachal Tawang Odyssey';
  if (/darjeeling|sikkim|gangtok/.test(normalized)) return 'Sikkim & Darjeeling';
  return destination;
}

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

const buildDaysFromPackage = (pkgSlug: string, travellers: number): ItineraryDay[] => {
  const pkg = PACKAGES.find((item) => item.slug === pkgSlug) || PACKAGES[0];
  return pkg.days.map((day) => ({
    dayNumber: day.day,
    title: day.title,
    destination: day.stops_text || day.title,
    activities: day.bullets.slice(0, 4),
    verifiedNotes: day.note || day.description,
    aiSuggestions: [],
    hotel: day.stay || 'Stay preference to confirm with the operations desk',
    transport: travellers > 4 ? 'Suggested larger vehicle category · confirm with desk' : 'Suggested private SUV category · confirm with desk',
    estimatedCost: 0
  }));
};

const DESTINATION_SCENES = [
  { value: 'Sikkim & Darjeeling', label: 'Sikkim & Darjeeling', image: '/images/himalayas/darjeeling_kanchenjunga_view.jpg', note: 'Tea gardens · ridge views' },
  { value: 'North Sikkim Expedition', label: 'North Sikkim', image: '/images/himalayas/lachung.jpg', note: 'Lachung · alpine valleys' },
  { value: 'Bhutan Heritage Circuit', label: 'Bhutan', image: '/images/himalayas/punakha.jpg', note: 'Dzongs · heritage roads' },
  { value: 'Old Silk Route & Zuluk', label: 'Old Silk Route', image: '/images/himalayas/zuluk.jpg', note: 'Zuluk · high passes' },
  { value: 'Dooars Wildlife & Tea Safari', label: 'Dooars', image: '/images/himalayas/dooars.jpg', note: 'Forest · tea country' }
];

export const TravelStudioItineraryBuilder: React.FC = () => {
  const [searchParams] = useSearchParams();
  const ctxParam = searchParams.get('ctx');

  const [promptText, setPromptText] = useState('5-day Sikkim & Darjeeling family trip with Tsomgo Lake, Nathula & Tiger Hill');
  const [destinationChoice, setDestinationChoice] = useState('Sikkim & Darjeeling');
  const [selectedPkgSlug, setSelectedPkgSlug] = useState<string>(DEFAULT_PACKAGE.slug);
  const [travellerCount, setTravellerCount] = useState<number>(2);
  const [extraHotelSlug, setExtraHotelSlug] = useState<string>('none');
  const [extraHotelNights, setExtraHotelNights] = useState<number>(1);
  const [extraTaxiId, setExtraTaxiId] = useState<number>(0);
  const [draftTitle, setDraftTitle] = useState('');
  const [itineraryDays, setItineraryDays] = useState<ItineraryDay[]>(() => buildDaysFromPackage(DEFAULT_PACKAGE.slug, 2));
  const [savedItineraries, setSavedItineraries] = useState<SavedItinerary[]>(loadItineraries());
  const [activeItineraryId, setActiveItineraryId] = useState<string | null>(null);
  const [expandedDayIdx, setExpandedDayIdx] = useState<number>(0);

  // AI Generation States
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingDayIdx, setGeneratingDayIdx] = useState<number | null>(null);
  const [aiStatusMessage, setAiStatusMessage] = useState<string | null>(null);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState(false);
  const [showAudioTour, setShowAudioTour] = useState(false);
  const safeTravellers = Math.max(1, Math.min(16, travellerCount || 1));

  const chooseDestination = (destination: string) => {
    setDestinationChoice(destination);
    const matchingPackage = matchPackageToDestination(destination);
    if (matchingPackage) {
      setSelectedPkgSlug(matchingPackage.slug);
      setItineraryDays(buildDaysFromPackage(matchingPackage.slug, safeTravellers));
      setExpandedDayIdx(0);
      setActiveItineraryId(null);
    }
  };

  // Prepopulate from Concierge URL context if provided (?ctx=...)
  useEffect(() => {
    if (ctxParam) {
      const decoded = decodeItineraryContext(ctxParam);
      if (decoded) {
        if (decoded.destination) {
          const destinationChoice = normalizeDestinationChoice(decoded.destination);
          const matchingPackage = matchPackageToDestination(decoded.destination);
          const prompt = `${decoded.durationDays || 5}-day bespoke itinerary for ${decoded.destination}`;
          setDestinationChoice(destinationChoice);
          setPromptText(prompt);
          if (matchingPackage) {
            setSelectedPkgSlug(matchingPackage.slug);
            setItineraryDays(buildDaysFromPackage(matchingPackage.slug, decoded.travellers || travellerCount));
          }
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
          setAiStatusMessage('AI itinerary draft created. Please confirm permits, road conditions and availability with the Bagdogra desk.');
          return;
        }
      }
      throw new Error('AI Gateway did not return a valid itinerary');
    } catch {
      setAiStatusMessage('Offline draft loaded from the selected package. Please confirm route details with the Bagdogra desk.');
      setItineraryDays(buildDaysFromPackage(selectedPkgSlug, safeTravellers));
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
      setAiStatusMessage(`AI could not refresh Day ${dayIdx + 1}. Your existing day has been kept unchanged.`);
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
    setExpandedDayIdx(0);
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
    setExpandedDayIdx(0);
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
    setExpandedDayIdx(itineraryDays.length);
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

  const handlePrintPdf = () => {
    window.print();
  };

  const savedItems = getSavedPlaces();

  return (
    <div className="space-y-6 sm:space-y-8 font-sans print:m-0 print:p-0">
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
            color: #162620 !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Top Banner & AI Engine Controls */}
      <div className="rounded-[28px] border border-[#162620]/10 bg-white p-5 sm:p-8 shadow-[0_16px_50px_rgba(22,38,32,.08)] no-print">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#162620]/10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider bg-[#B88B4A]/10 text-[#B88B4A] border border-[#B88B4A]/25 mb-2 font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-[#C85A32]" />
              THE MOUNTAIN DESK · JOURNEY ATELIER
            </div>
            <h2 className="font-serif text-2xl lg:text-3xl text-[#162620]">
              Shape the journey, one day at a time.
            </h2>
            <p className="text-sm sm:text-base text-[#162620]/80 mt-1 max-w-2xl leading-relaxed">
              Start with an AI-assisted draft, then refine each stop. Route conditions, permits, stays and availability are confirmed by our Bagdogra desk.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={showAudioTour}
              onClick={() => setShowAudioTour(!showAudioTour)}
              className={`mte-clay-pill min-h-[44px] px-4 rounded-xl border text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 transition cursor-pointer ${
                showAudioTour
                  ? 'bg-[#162620] border-[#B88B4A] text-[#B88B4A]'
                  : 'bg-[#FAF8F3] border-[#162620]/20 hover:bg-[#B88B4A]/10 text-[#162620]'
              }`}
              title="Listen to Gemini AI spoken audio tour for this destination"
            >
              <Headphones className="w-4 h-4 text-[#B88B4A]" />
              <span>{showAudioTour ? 'Close Audio Tour' : 'Listen to Audio Tour'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="mte-clay-pill min-h-[46px] px-4 rounded-xl border border-[#162620]/20 hover:bg-[#FAF8F3] text-xs sm:text-sm font-bold uppercase tracking-wider inline-flex items-center gap-2 text-[#162620] transition cursor-pointer"
              title="Print itinerary or save as PDF via high-resolution print stylesheet"
            >
              <FileDown className="w-4 h-4 text-[#B88B4A]" /> Print / Save as PDF
            </button>
            <button
              type="button"
              onClick={saveCurrentItinerary}
              className="mte-clay-primary mte-clay-cedar min-h-[46px] px-4 rounded-xl bg-[#162620] text-[#FAF8F3] text-xs sm:text-sm font-bold uppercase tracking-wider inline-flex items-center gap-2 hover:bg-[#20362e] transition shadow cursor-pointer"
            >
              <Save className="w-4 h-4 text-[#B88B4A]" /> Save Draft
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
            <label className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#162620]/80 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#C85A32]" /> Primary Destination
            </label>
            <select
              aria-label="Primary Destination"
              value={destinationChoice}
              onChange={(e) => chooseDestination(e.target.value)}
              className="w-full min-h-[46px] rounded-xl border border-[#162620]/20 bg-[#FAF8F3] px-3.5 text-base text-[#162620] focus:outline-none focus:ring-2 focus:ring-[#B88B4A]"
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
            <label className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#162620]/80 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#B88B4A]" /> Travellers
            </label>
            <input
              aria-label="Number of Travellers"
              type="number"
              min={1}
              max={20}
              value={travellerCount}
              onChange={(e) => setTravellerCount(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full min-h-[46px] rounded-xl border border-[#162620]/20 bg-[#FAF8F3] px-3.5 text-base text-[#162620]"
            />
          </div>

          <div className="lg:col-span-4 space-y-1.5">
            <label className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#162620]/80">
              Trip Focus / Preferences
            </label>
            <input
              aria-label="Trip Focus or Preferences"
              type="text"
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              placeholder="e.g. relaxed family pace, sunrise views, monastery visits"
              className="w-full min-h-[46px] rounded-xl border border-[#162620]/20 bg-[#FAF8F3] px-3.5 text-base text-[#162620]"
            />
          </div>

          <div className="lg:col-span-2">
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleAIGenerateFull}
              className="mte-clay-primary mte-clay-vermilion w-full min-h-[46px] px-4 rounded-xl bg-[#C85A32] text-white text-xs sm:text-sm font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 hover:bg-[#af4a24] transition shadow cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              {isGenerating ? 'Sequencing...' : 'AI Generate'}
            </button>
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#a27b40]">Choose a starting landscape</p>
              <p className="mt-0.5 font-serif text-lg text-[#162620]">Where should the journey begin?</p>
            </div>
            <span className="hidden pb-1 text-xs text-[#162620]/55 sm:block">Your route remains an editable draft</span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {DESTINATION_SCENES.map((scene) => {
              const selected = destinationChoice === scene.value;
              return (
                <button
                  key={scene.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => chooseDestination(scene.value)}
                  className={`mte-studio-destination mte-clay-card group relative isolate min-h-[126px] overflow-hidden rounded-xl border text-left transition duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88B4A] ${
                    selected ? 'border-[#B88B4A] ring-2 ring-[#B88B4A]/30 shadow-[0_12px_28px_rgba(22,38,32,.15)]' : 'border-[#162620]/12 hover:border-[#B88B4A]/65'
                  }`}
                >
                  <ResponsiveImage
                    src={scene.image}
                    alt=""
                    aria-hidden="true"
                    sizes="(max-width: 768px) 50vw, 240px"
                    loading="lazy"
                    pictureClassName="absolute inset-0 -z-20 block h-full w-full"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span aria-hidden="true" className={`absolute inset-0 -z-10 transition-colors ${selected ? 'bg-gradient-to-t from-[#0a1712]/90 via-[#0a1712]/30 to-[#0a1712]/5' : 'bg-gradient-to-t from-[#0a1712]/85 via-[#0a1712]/20 to-transparent group-hover:from-[#0a1712]/90'}`} />
                  <span className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full border border-white/55 bg-[#10231d]/45 text-[10px] text-white">
                    {selected ? '✓' : ''}
                  </span>
                  <span className="absolute inset-x-3 bottom-3">
                    <span className="block font-serif text-lg leading-tight text-white">{scene.label}</span>
                    <span className="mt-0.5 block text-[9px] uppercase tracking-wider text-white/75">{scene.note}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {aiStatusMessage && (
          <div className="mt-4 p-3 rounded-xl bg-[#FAF8F3] border border-[#B88B4A]/30 text-sm text-[#162620] flex items-center justify-between">
            <span className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 text-[#B88B4A]" />
              {aiStatusMessage}
            </span>
            <button
              type="button"
              onClick={() => setAiStatusMessage(null)}
              className="text-[#C85A32] hover:underline font-medium text-xs uppercase"
            >
              Dismiss
            </button>
          </div>
        )}

        {saveSuccessMsg && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Itinerary saved successfully to your browser storage.
          </div>
        )}
      </div>

      {/* Main Builder & Sidebar Grid */}
      <div className="grid min-w-0 gap-8 lg:grid-cols-12">
        {/* Day-by-Day Workspace (Printable Target) */}
        <section
          id="printable-itinerary-sheet"
          className="min-w-0 w-full lg:col-span-7 space-y-6"
        >
          {/* Printable Header */}
          <div className="p-6 rounded-[28px] border border-[#162620]/10 bg-[#FAF8F3] shadow-sm space-y-2">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1">
                <span className="text-xs sm:text-sm uppercase tracking-widest font-mono text-[#C85A32] font-bold">
                  Your working journey draft
                </span>
                <input
                  aria-label="Custom Journey Draft Title"
                  type="text"
                  value={draftTitle || `${destinationChoice} Custom Journey`}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  className="w-full min-w-0 font-serif text-2xl lg:text-3xl text-[#162620] bg-transparent border-b border-transparent hover:border-[#162620]/20 focus:border-[#B88B4A] focus:outline-none"
                />
              </div>
              <span className="px-3 py-1 rounded-full text-xs sm:text-sm font-mono bg-[#162620] text-[#FAF8F3] shrink-0 font-medium">
                {itineraryDays.length} Days · {safeTravellers} Guests
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#162620]/75 font-mono">
              Circuit: {destinationChoice} · Draft only · No booking or availability confirmed
            </p>
          </div>

          <div className="mte-route-ribbon relative overflow-hidden rounded-[26px] border border-[#B88B4A]/25 bg-[#162620] text-[#FAF8F3] shadow-[0_14px_40px_rgba(22,38,32,.12)]">
            <div className="absolute inset-0 opacity-20">
              <ResponsiveImage
                src="/images/himalayas/kanchenjunga_sunrise.jpg"
                alt=""
                aria-hidden="true"
                sizes="100vw"
                loading="lazy"
                pictureClassName="block h-full w-full"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="relative p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[.2em] text-[#d6b77d]">
                    <MapPin className="h-3.5 w-3.5" /> Route sketch · {itineraryDays.length} stops
                  </span>
                  <h3 className="mt-1 font-serif text-xl text-white sm:text-2xl">The journey, in sequence</h3>
                </div>
                <span className="rounded-full border border-white/20 bg-white/5 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-white/75">Draft</span>
              </div>
              <div className="mte-route-stops mt-5 flex items-start gap-0 overflow-x-auto pb-1">
                {itineraryDays.map((day, idx) => (
                  <div key={`route-stop-${idx}-${day.dayNumber}`} className="mte-route-stop relative flex min-w-[116px] flex-1 items-start">
                    <div className="relative z-10 flex w-full flex-col items-start">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#d6b77d]/65 bg-[#162620] font-mono text-[10px] text-[#d6b77d]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="mt-2 pr-3 font-serif text-sm leading-tight text-white">{day.destination || day.title}</span>
                      <span className="mt-1 font-mono text-[8px] uppercase tracking-[.14em] text-white/55">Day {day.dayNumber}</span>
                    </div>
                    {idx < itineraryDays.length - 1 && <span aria-hidden="true" className="mte-route-connector absolute left-7 right-2 top-3.5 h-px bg-gradient-to-r from-[#d6b77d]/70 to-white/20" />}
                  </div>
                ))}
              </div>
              <p className="mt-4 border-t border-white/12 pt-3 text-[10px] leading-relaxed text-white/65">
                Suggested sequence only. Mountain road conditions, permits and overnight stops must be confirmed with the Bagdogra desk.
              </p>
            </div>
          </div>

          {/* Cards for each day */}
          <div className="space-y-4">
            {itineraryDays.map((day, idx) => (
              <article
                key={`day-${day.dayNumber}-${idx}`}
                className={`mte-studio-day group w-full min-w-0 rounded-2xl border bg-white p-4 sm:p-5 transition duration-300 ${expandedDayIdx === idx ? 'border-[#B88B4A]/45 shadow-[0_16px_40px_rgba(22,38,32,.09)]' : 'border-[#162620]/10 shadow-[0_8px_28px_rgba(22,38,32,.045)] hover:border-[#B88B4A]/35'} space-y-4`}
              >
                {/* Day Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#162620]/10 pb-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <button
                      type="button"
                      aria-expanded={expandedDayIdx === idx}
                      aria-controls={`studio-day-content-${idx}`}
                      aria-label={`${expandedDayIdx === idx ? 'Collapse' : 'Expand'} day ${day.dayNumber}`}
                      onClick={() => setExpandedDayIdx(expandedDayIdx === idx ? -1 : idx)}
                      className="w-9 h-9 rounded-full bg-[#162620] text-[#B88B4A] text-sm font-bold flex items-center justify-center font-mono hover:bg-[#23483b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B88B4A]"
                    >
                      {String(day.dayNumber).padStart(2, '0')}
                    </button>
                    <input
                      aria-label={`Day ${day.dayNumber} Title`}
                      type="text"
                      value={day.title}
                      onChange={(e) => updateDay(idx, { title: e.target.value })}
                      className="w-0 min-w-0 flex-1 sm:w-auto sm:flex-none font-serif font-bold text-lg text-[#162620] bg-transparent border-b border-transparent hover:border-[#162620]/20 focus:border-[#B88B4A] focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-expanded={expandedDayIdx === idx}
                      aria-controls={`studio-day-content-${idx}`}
                      onClick={() => setExpandedDayIdx(expandedDayIdx === idx ? -1 : idx)}
                      className="min-w-9 min-h-9 rounded-full text-[#6b786f] hover:bg-[#FAF8F3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B88B4A]"
                      aria-label={`${expandedDayIdx === idx ? 'Collapse' : 'Expand'} ${day.title}`}
                    >
                      <ChevronDown className={`w-4 h-4 mx-auto transition-transform duration-300 ${expandedDayIdx === idx ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-end gap-1 no-print">
                    <button
                      type="button"
                      title="Move earlier"
                      disabled={idx === 0}
                      onClick={() => moveDay(idx, -1)}
                      className="min-w-10 min-h-10 rounded-lg border border-[#162620]/15 flex items-center justify-center text-[#162620] disabled:opacity-30 hover:bg-[#FAF8F3] cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Move later"
                      disabled={idx === itineraryDays.length - 1}
                      onClick={() => moveDay(idx, 1)}
                      className="min-w-10 min-h-10 rounded-lg border border-[#162620]/15 flex items-center justify-center text-[#162620] disabled:opacity-30 hover:bg-[#FAF8F3] cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Regenerate this day with AI"
                      disabled={generatingDayIdx === idx}
                      onClick={() => handleRegenerateDay(idx)}
                      className="min-w-10 min-h-10 rounded-lg border border-[#B88B4A]/30 bg-[#B88B4A]/10 flex items-center justify-center text-[#B88B4A] hover:bg-[#B88B4A]/20 cursor-pointer"
                    >
                      <RotateCcw className={`w-3.5 h-3.5 ${generatingDayIdx === idx ? 'animate-spin' : ''}`} />
                    </button>
                    {itineraryDays.length > 1 && (
                      <button
                        type="button"
                        title="Remove day"
                        onClick={() => removeDay(idx)}
                        className="min-w-10 min-h-10 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {expandedDayIdx !== idx && (
                  <button
                    type="button"
                    onClick={() => setExpandedDayIdx(idx)}
                    className="w-full text-left flex items-center justify-between gap-3 rounded-xl bg-[#f7f4ed] p-3 text-sm text-[#53635b] hover:bg-[#f1ecdf] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B88B4A]"
                  >
                    <span className="min-w-0 truncate">{day.destination} <span className="text-[#a27b40]">·</span> {day.activities.length} planned stops</span>
                    <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#a27b40]">Edit day</span>
                  </button>
                )}

                <div
                  id={`studio-day-content-${idx}`}
                  hidden={expandedDayIdx !== idx}
                  className="mte-studio-day-content space-y-4"
                >
                {/* Authentic destination photography from the existing regional archive mapping. */}
                {(() => {
                  const photo = matchAuthenticDestinationPhoto(
                    `${day.destination} ${day.title} ${day.activities.join(' ')}`,
                    day.dayNumber
                  );
                  return (
                    <div className="flex items-stretch gap-3 rounded-xl border border-[#162620]/[.08] bg-[#f7f4ed] overflow-hidden">
                      <img
                        src={photo.url}
                        alt={photo.alt}
                        loading="lazy"
                        className="w-[104px] sm:w-[132px] min-h-[86px] object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <div className="min-w-0 flex flex-col justify-center py-2.5 pr-3">
                        <span className="font-mono text-[9px] uppercase tracking-[.18em] text-[#a27b40]">Day {String(day.dayNumber).padStart(2, '0')} · Journey stop</span>
                        <p className="mt-1 font-serif text-base sm:text-lg leading-tight text-[#162620] truncate">{day.destination}</p>
                        <p className="mt-1 text-[11px] leading-snug text-[#162620]/65 line-clamp-2">{photo.caption} · Regional archive</p>
                      </div>
                    </div>
                  );
                })()}

                {/* Day Details Grid */}
                <div className="grid gap-3 sm:grid-cols-2 text-sm">
                  <div>
                    <label className="font-bold text-xs sm:text-sm uppercase tracking-wider text-[#162620]/80 block mb-1">Destination &amp; Corridor</label>
                    <input
                      aria-label={`Day ${day.dayNumber} Destination and Corridor`}
                      type="text"
                      value={day.destination}
                      onChange={(e) => updateDay(idx, { destination: e.target.value })}
                      className="w-full min-h-[42px] rounded-lg border border-[#162620]/15 px-3 bg-[#FAF8F3] text-sm sm:text-base text-[#162620]"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-xs sm:text-sm uppercase tracking-wider text-[#162620]/80 block mb-1">Partner Mountain Stay</label>
                    <input
                      aria-label={`Day ${day.dayNumber} Partner Mountain Stay`}
                      type="text"
                      value={day.hotel}
                      onChange={(e) => updateDay(idx, { hotel: e.target.value })}
                      className="w-full min-h-[42px] rounded-lg border border-[#162620]/15 px-3 bg-[#FAF8F3] text-sm sm:text-base text-[#162620]"
                    />
                  </div>
                </div>

                {/* Activities List */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#B88B4A]">
                      Key Highlights &amp; Activities
                    </span>
                    <button
                      type="button"
                      onClick={() => addActivity(idx)}
                      className="no-print text-xs sm:text-sm text-[#B88B4A] font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Stop
                    </button>
                  </div>
                  <div className="grid gap-1.5">
                    {day.activities.map((act, actIdx) => (
                      <div key={`act-${idx}-${actIdx}`} className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#C85A32] shrink-0" />
                        <input
                          aria-label={`Day ${day.dayNumber} Activity ${actIdx + 1}`}
                          type="text"
                          value={act}
                          onChange={(e) => {
                            const newActs = [...day.activities];
                            newActs[actIdx] = e.target.value;
                            updateDay(idx, { activities: newActs });
                          }}
                          className="flex-1 min-h-[38px] rounded-md border border-[#162620]/10 px-3 text-sm text-[#162620] bg-white focus:outline-none focus:border-[#B88B4A]"
                        />
                        <button
                          type="button"
                          aria-label={`Remove activity ${actIdx + 1} from Day ${day.dayNumber}`}
                          onClick={() => removeActivity(idx, actIdx)}
                          className="no-print w-8 h-8 rounded-md border border-[#162620]/10 hover:bg-red-50 hover:text-red-600 text-[#162620]/50 inline-flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Verified Operational Notes */}
                <div className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#162620]/10 space-y-1">
                  <span className="text-xs font-mono uppercase tracking-wide text-[#162620]/70 font-semibold block">
                    Operational Note &amp; Permits
                  </span>
                  <textarea
                    aria-label={`Day ${day.dayNumber} Operational Notes and Permits`}
                    rows={2}
                    value={day.verifiedNotes}
                    onChange={(e) => updateDay(idx, { verifiedNotes: e.target.value })}
                    className="w-full text-sm text-[#162620]/85 bg-transparent border-0 p-0 focus:ring-0 resize-none font-sans leading-relaxed"
                  />
                </div>
                </div>
              </article>
            ))}
          </div>

          {/* Add Day Button */}
          <div className="text-center no-print">
            <button
              type="button"
              onClick={addDay}
              className="mte-clay-pill min-h-[48px] px-6 rounded-full border-2 border-dashed border-[#B88B4A]/40 hover:border-[#B88B4A] text-xs sm:text-sm font-bold uppercase tracking-wider text-[#162620] inline-flex items-center gap-2 transition hover:bg-[#B88B4A]/5 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#B88B4A]" /> Add Next Journey Day
            </button>
          </div>

          {/* Printable Official Footer Notice */}
          <div className="p-4 rounded-xl border border-[#162620]/20 text-xs sm:text-sm text-[#162620]/85 space-y-1 leading-relaxed">
            <strong className="block text-[#162620]">MyTravelExpert Official Bagdogra Operations Desk</strong>
            <p>Direct Coordination: WhatsApp +91 8001247778 · Email: infomytravelexpert4306@gmail.com</p>
            <p>Trip details, permit needs, availability and any quotation are confirmed by the Bagdogra desk before booking.</p>
          </div>
        </section>

        {/* Sidebar: Summary & Enquiries & Saved Itineraries */}
        <aside className="min-w-0 w-full lg:col-span-5 space-y-6 no-print">
          {/* Official Handoff Card */}
          <div className="rounded-[28px] border border-[#B88B4A]/30 bg-[#162620] text-[#FAF8F3] p-6 sm:p-7 space-y-5 shadow-lg">
            <div className="flex items-center gap-2 text-[#B88B4A] font-mono text-xs sm:text-sm uppercase tracking-[0.2em] font-bold">
              <ShieldCheck className="w-4 h-4" /> Official Desk Quotation
            </div>

            <div className="space-y-1">
              <span className="text-xs sm:text-sm text-white/75">Next step</span>
              <h3 className="text-2xl font-serif text-white">Ready for desk review</h3>
            </div>

            <div className="grid gap-2.5 text-xs sm:text-sm text-white/90 font-mono border-y border-white/10 py-3.5">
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
                <span>Vehicle preference:</span>
                <span className="text-white font-bold">{safeTravellers > 4 ? 'Larger vehicle category' : 'Private SUV category'} · confirm</span>
              </div>
            </div>

            <p className="text-sm text-white/85 leading-relaxed">
              This editable draft is not a booking or availability check. Connect with our Bagdogra desk to confirm current routes, permits, stays, vehicle options and an official quotation.
            </p>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => window.open(whatsappMessage, '_blank', 'noopener,noreferrer')}
                className="mte-clay-primary mte-clay-gold min-h-[48px] rounded-full bg-[#B88B4A] text-[#162620] inline-flex items-center justify-center gap-2 font-bold text-xs sm:text-sm uppercase tracking-wider hover:bg-[#c99a55] transition cursor-pointer shadow"
              >
                <MessageSquare className="w-4 h-4" /> WhatsApp Quote
              </button>
              <a
                href={emailMailto}
                className="mte-clay-primary mte-clay-obsidian min-h-[48px] rounded-full bg-white/15 text-white inline-flex items-center justify-center gap-2 font-bold text-xs sm:text-sm uppercase tracking-wider hover:bg-white/25 transition cursor-pointer"
              >
                <Mail className="w-4 h-4" /> Email Quote
              </a>
            </div>
          </div>

          {/* Saved Itineraries Browser */}
          <div className="rounded-[28px] border border-[#162620]/10 bg-white p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl text-[#162620] flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-[#B88B4A]" />
                Saved Itineraries
              </h3>
              <span className="text-xs sm:text-sm font-mono text-[#162620]/70">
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
                      ? 'border-[#B88B4A] bg-[#FAF8F3]'
                      : 'border-[#162620]/10 hover:bg-[#FAF8F3]'
                  }`}
                >
                  <div className="space-y-0.5 min-w-0">
                    <p className="font-semibold text-sm text-[#162620] truncate">{item.title}</p>
                    <p className="text-xs text-[#162620]/70 font-mono">
                      {item.days.length} days · {item.travellers} guests · {item.savedAt}
                    </p>
                  </div>
                  <button
                    type="button"
                    title="Delete saved plan"
                    onClick={(e) => deleteItinerary(item.id, e)}
                    className="p-1.5 rounded-lg text-[#162620]/40 hover:text-red-600 hover:bg-red-50 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {savedItineraries.length === 0 && (
                <p className="text-sm text-[#162620]/70 py-4 text-center">
                  No saved drafts yet. Click "Save Draft" to store plans locally.
                </p>
              )}
            </div>
          </div>

          {/* Verified Saved Places */}
          <div className="rounded-[28px] border border-[#162620]/10 bg-white p-6 space-y-4 shadow-sm">
            <h3 className="font-serif text-xl text-[#162620] flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#C85A32]" />
              Saved Himalayan Places
            </h3>
            <div className="grid gap-2 max-h-60 overflow-y-auto pr-1">
              {savedItems.slice(0, 6).map((item) => (
                <Link
                  key={item.id}
                  to={item.slugOrLink}
                  className="rounded-xl border border-[#162620]/10 p-3 hover:bg-[#FAF8F3] block transition"
                >
                  <p className="font-medium text-sm text-[#162620]">{item.title}</p>
                  <p className="text-xs text-[#162620]/70">{item.subtitle}</p>
                </Link>
              ))}
              {savedItems.length === 0 && (
                <p className="text-sm text-[#162620]/70 py-2">Bookmark attractions across the site to access them here.</p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
