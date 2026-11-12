import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Save,
  FileDown,
  FolderOpen,
  Plus,
  Minus,
  MoveRight,
  MessageSquare,
  Mail,
  AlertTriangle,
  ShieldCheck,
  Calculator
} from 'lucide-react';
import { PACKAGES, HOTELS, TAXIS, COMPANY_INFO, buildWhatsAppUrl } from '../../data/businessData';
import { getSavedPlaces } from '../../data/storage';

type ItineraryDay = {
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

type SavedItinerary = {
  id: string;
  title: string;
  prompt: string;
  packageSlug: string;
  travellers: number;
  days: ItineraryDay[];
  totalCost: number;
  savedAt: string;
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

const buildDays = (pkgSlug: string, travellers: number, prompt: string): ItineraryDay[] => {
  const pkg = PACKAGES.find((item) => item.slug === pkgSlug) || PACKAGES[0];
  const promptHint = prompt.toLowerCase();
  return pkg.days.map((day, index) => ({
    dayNumber: day.day,
    title: day.title,
    destination: day.stops_text || day.title,
    activities: day.bullets.slice(0, 3),
    verifiedNotes: day.note || day.description,
    aiSuggestions: [
      promptHint.includes('family') ? 'Keep pacing relaxed and add a mid-day rest window.' : 'Balance viewpoint stops with road-time breaks.',
      promptHint.includes('bhutan') ? 'Confirm permit timing and border entry sequencing.' : 'Confirm weather and road clearance before departure.',
      index === 0 ? 'Start with hotel check-in and a short orientation walk.' : 'Use the afternoon for flexible exploration.'
    ],
    hotel: day.stay || 'Verified partner stay',
    transport: travellers > 4 ? 'Dedicated SUV / Tempo Traveller' : 'Private transfer',
    estimatedCost: Math.max(0, Math.round(pkg.price_current_num / Math.max(1, pkg.days.length)) * travellers)
  }));
};

export const TravelStudioItineraryBuilder: React.FC = () => {
  const [promptText, setPromptText] = useState('5-day Sikkim & Darjeeling family trip with Tsomgo Lake, Nathula & Tiger Hill');
  const [regionFilter, setRegionFilter] = useState<'All' | 'Sikkim' | 'Darjeeling' | 'Bhutan' | 'Dooars'>('All');
  const [durationFilter, setDurationFilter] = useState<string>('Any');
  const [selectedPkgSlug, setSelectedPkgSlug] = useState<string>(PACKAGES[8].slug);
  const [travellerCount, setTravellerCount] = useState<number>(2);
  const [extraHotelSlug, setExtraHotelSlug] = useState<string>('none');
  const [extraHotelNights, setExtraHotelNights] = useState<number>(1);
  const [extraTaxiId, setExtraTaxiId] = useState<number>(0);
  const [draftTitle, setDraftTitle] = useState('');
  const [itineraryDays, setItineraryDays] = useState<ItineraryDay[]>(() => buildDays(PACKAGES[8].slug, 2, '5-day Sikkim & Darjeeling family trip with Tsomgo Lake, Nathula & Tiger Hill'));
  const [savedItineraries, setSavedItineraries] = useState<SavedItinerary[]>(loadItineraries());
  const [activeItineraryId, setActiveItineraryId] = useState<string | null>(null);

  useEffect(() => {
    setSavedItineraries(loadItineraries());
  }, []);

  const selectedPkg = PACKAGES.find((p) => p.slug === selectedPkgSlug) || PACKAGES[0];
  const selectedExtraHotel = HOTELS.find((h) => h.slug === extraHotelSlug) || null;
  const selectedExtraTaxi = TAXIS.find((t) => t.id === extraTaxiId) || null;
  const safeTravellers = Math.max(1, Math.min(12, travellerCount || 1));
  const safeHotelNights = Math.max(1, Math.min(14, extraHotelNights || 1));

  useEffect(() => {
    setItineraryDays(buildDays(selectedPkgSlug, safeTravellers, promptText));
  }, [selectedPkgSlug, safeTravellers, promptText]);

  const pkgSubtotal = selectedPkg.price_current_num * safeTravellers;
  const hotelSubtotal = selectedExtraHotel ? selectedExtraHotel.price_current_inr * safeHotelNights : 0;
  const taxiSubtotal = selectedExtraTaxi ? selectedExtraTaxi.base_fare_inr : 0;
  const grandTotalINR = pkgSubtotal + hotelSubtotal + taxiSubtotal;
  const savedItems = getSavedPlaces();

  const whatsappMessage = buildWhatsAppUrl(
    `Hello MyTravelExpert! I planned a bespoke itinerary on your Travel Studio:\n• Selected Circuit: ${selectedPkg.name} (${selectedPkg.duration})\n• Travellers: ${safeTravellers}\n• Hotel Extension: ${selectedExtraHotel ? `${selectedExtraHotel.name} (${safeHotelNights} nights)` : 'Standard MAP partner stays'}\n• Mountain Transfer: ${selectedExtraTaxi ? selectedExtraTaxi.name : 'Dedicated circuit vehicle'}\nPlease review my itinerary and provide a confirmed quote with availability.`
  );

  const saveCurrentItinerary = () => {
    const next: SavedItinerary = {
      id: `ITIN-${Date.now()}`,
      title: draftTitle.trim() || `${selectedPkg.name} · ${safeTravellers} Pax`,
      prompt: promptText,
      packageSlug: selectedPkgSlug,
      travellers: safeTravellers,
      days: itineraryDays,
      totalCost: 0,
      savedAt: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
    };
    const updated = [next, ...savedItineraries.filter((item) => item.id !== next.id)].slice(0, 12);
    saveItineraries(updated);
    setSavedItineraries(updated);
    setActiveItineraryId(next.id);
  };

  const reopenItinerary = (item: SavedItinerary) => {
    setPromptText(item.prompt);
    setSelectedPkgSlug(item.packageSlug);
    setTravellerCount(item.travellers);
    setItineraryDays(item.days);
    setActiveItineraryId(item.id);
  };

  const updateDay = (idx: number, patch: Partial<ItineraryDay>) => {
    setItineraryDays((current) => current.map((day, i) => (i === idx ? { ...day, ...patch } : day)));
  };

  const moveDay = (idx: number, direction: -1 | 1) => {
    setItineraryDays((current) => {
      const next = [...current];
      const swap = idx + direction;
      if (swap < 0 || swap >= next.length) return current;
      [next[idx], next[swap]] = [next[swap], next[idx]];
      return next.map((day, index) => ({ ...day, dayNumber: index + 1 }));
    });
  };

  const addActivity = (idx: number) => {
    setItineraryDays((current) => current.map((day, i) => (i === idx ? { ...day, activities: [...day.activities, 'Optional local walk or café stop'] } : day)));
  };

  const removeActivity = (dayIdx: number, actIdx: number) => {
    setItineraryDays((current) => current.map((day, i) => (i === dayIdx ? { ...day, activities: day.activities.filter((_, j) => j !== actIdx) } : day)));
  };

  const exportPdf = () => {
    const content = [
      'MyTravelExpert Travel Studio — Bespoke Itinerary',
      `Circuit: ${selectedPkg.name}`,
      `Duration: ${selectedPkg.duration}`,
      `Travellers: ${safeTravellers} Guests`,
      `Stay Plan: ${selectedExtraHotel ? `${selectedExtraHotel.name} (${safeHotelNights} nights)` : 'Standard MAP partner hotels'}`,
      `Vehicle: ${selectedExtraTaxi ? selectedExtraTaxi.name : 'Dedicated mountain cab'}`,
      'Quotation: Tailored itinerary confirmed via Bagdogra desk (+91 8001247778)',
      '',
      ...itineraryDays.flatMap((day) => [
        `Day ${day.dayNumber}: ${day.title}`,
        `Destination: ${day.destination}`,
        `Verified Notes: ${day.verifiedNotes}`,
        `AI Suggestions: ${day.aiSuggestions.join(' | ')}`,
        ...day.activities.map((activity) => `- ${activity}`),
        ''
      ])
    ].join('\n');
    const blob = new Blob([content], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedPkg.slug}-itinerary.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#D96B27] block mb-2 font-bold">TRAVEL STUDIO · VERIFIED PLANNING</span>
          <h2 className="font-serif text-3xl sm:text-5xl text-[#14211D]">Interactive itinerary builder</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={saveCurrentItinerary} className="min-h-[44px] px-4 rounded-full bg-[#0F2922] text-white text-sm inline-flex items-center gap-2"><Save className="w-4 h-4" /> Save</button>
          <button type="button" onClick={exportPdf} className="min-h-[44px] px-4 rounded-full bg-[#D96B27] text-white text-sm inline-flex items-center gap-2"><FileDown className="w-4 h-4" /> Export PDF</button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-[28px] border border-[#0F2922]/12 bg-white p-6 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="space-y-2 text-sm"><span className="font-semibold">Trip title</span><input value={draftTitle} onChange={(e) => setDraftTitle(e.target.value)} className="w-full min-h-[44px] rounded-xl border border-[#0F2922]/15 px-3" placeholder="Summer Bhutan escape" /></label>
            <label className="space-y-2 text-sm"><span className="font-semibold">Travellers</span><input type="number" min={1} max={12} value={travellerCount} onChange={(e) => setTravellerCount(Number(e.target.value))} className="w-full min-h-[44px] rounded-xl border border-[#0F2922]/15 px-3" /></label>
          </div>
          <label className="space-y-2 text-sm block"><span className="font-semibold">Package</span><select value={selectedPkgSlug} onChange={(e) => setSelectedPkgSlug(e.target.value)} className="w-full min-h-[44px] rounded-xl border border-[#0F2922]/15 px-3">{PACKAGES.map((pkg) => <option key={pkg.slug} value={pkg.slug}>{pkg.name}</option>)}</select></label>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="space-y-2 text-sm block"><span className="font-semibold">Hotel extension</span><select value={extraHotelSlug} onChange={(e) => setExtraHotelSlug(e.target.value)} className="w-full min-h-[44px] rounded-xl border border-[#0F2922]/15 px-3"><option value="none">None</option>{HOTELS.map((hotel) => <option key={hotel.slug} value={hotel.slug}>{hotel.name}</option>)}</select></label>
            <label className="space-y-2 text-sm block"><span className="font-semibold">Hotel nights</span><input type="number" min={1} max={14} value={extraHotelNights} onChange={(e) => setExtraHotelNights(Number(e.target.value))} className="w-full min-h-[44px] rounded-xl border border-[#0F2922]/15 px-3" /></label>
          </div>
          <label className="space-y-2 text-sm block"><span className="font-semibold">Transfer vehicle</span><select value={extraTaxiId} onChange={(e) => setExtraTaxiId(Number(e.target.value))} className="w-full min-h-[44px] rounded-xl border border-[#0F2922]/15 px-3"><option value={0}>Standard package vehicle</option>{TAXIS.map((taxi) => <option key={taxi.id} value={taxi.id}>{taxi.name}</option>)}</select></label>

          <div className="grid gap-3">
            {itineraryDays.map((day, idx) => (
              <article key={day.dayNumber} className="rounded-2xl border border-[#0F2922]/10 p-4 bg-[#FBF9F4]">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D96B27]">Day {day.dayNumber}</p>
                    <h3 className="font-serif text-xl">{day.title}</h3>
                  </div>
                  <div className="flex items-center gap-2 text-[#0F2922]/70">
                    <button type="button" onClick={() => moveDay(idx, -1)} className="w-9 h-9 rounded-full border border-[#0F2922]/15 inline-flex items-center justify-center"><MoveRight className="w-4 h-4 rotate-180" /></button>
                    <button type="button" onClick={() => moveDay(idx, 1)} className="w-9 h-9 rounded-full border border-[#0F2922]/15 inline-flex items-center justify-center"><MoveRight className="w-4 h-4" /></button>
                  </div>
                </div>
                <div className="mt-3 grid gap-2 text-sm">
                  <label className="space-y-1"><span className="font-medium">Destination</span><input value={day.destination} onChange={(e) => updateDay(idx, { destination: e.target.value })} className="w-full min-h-[42px] rounded-lg border border-[#0F2922]/15 px-3" /></label>
                  <label className="space-y-1"><span className="font-medium">Verified notes</span><textarea value={day.verifiedNotes} onChange={(e) => updateDay(idx, { verifiedNotes: e.target.value })} className="w-full min-h-[82px] rounded-lg border border-[#0F2922]/15 px-3 py-2" /></label>
                  <div className="rounded-xl bg-white p-3 border border-[#0F2922]/10">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#0D7A6F] mb-2">AI suggestions</p>
                    <ul className="grid gap-1 text-sm list-disc pl-5">
                      {day.aiSuggestions.map((suggestion) => <li key={suggestion}>{suggestion}</li>)}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-white p-3 border border-[#0F2922]/10">
                    <div className="flex items-center justify-between gap-2 mb-2"><span className="text-xs font-semibold uppercase tracking-wider text-[#0D7A6F]">Activities</span><button type="button" onClick={() => addActivity(idx)} className="text-xs inline-flex items-center gap-1"><Plus className="w-3.5 h-3.5" /> Add activity</button></div>
                    <div className="grid gap-2">
                      {day.activities.map((activity, actIdx) => (
                        <div key={`${day.dayNumber}-${actIdx}`} className="flex items-center gap-2"><input value={activity} onChange={(e) => updateDay(idx, { activities: day.activities.map((a, i) => (i === actIdx ? e.target.value : a)) })} className="flex-1 min-h-[42px] rounded-lg border border-[#0F2922]/15 px-3" /><button type="button" onClick={() => removeActivity(idx, actIdx)} className="w-9 h-9 rounded-full border border-[#0F2922]/15 inline-flex items-center justify-center"><Minus className="w-4 h-4" /></button></div>
                      ))}
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2 text-xs text-[#0F2922]/75">
                    <div className="rounded-xl bg-white p-3 border border-[#0F2922]/10">Hotel: {day.hotel}</div>
                    <div className="rounded-xl bg-white p-3 border border-[#0F2922]/10">Transport: {day.transport}</div>
                  </div>
                </div>
              </article>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <div className="rounded-[28px] border border-[#0F2922]/12 bg-[#0F2922] text-[#FBF9F4] p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#D96B27] font-mono text-[11px] uppercase tracking-[0.2em]"><Calculator className="w-4 h-4" /> Circuit Summary</div>
              <div className="flex items-end justify-between gap-4"><span className="text-sm text-white/70">Custom Circuit</span><strong className="text-2xl text-[#D96B27]">Bespoke Plan</strong></div>
              <div className="grid gap-2 text-sm text-white/80">
                <div className="flex justify-between"><span>Travellers</span><span>{safeTravellers} Guests</span></div>
                <div className="flex justify-between"><span>Duration</span><span>{selectedPkg.duration}</span></div>
                <div className="flex justify-between"><span>Stay Extension</span><span>{selectedExtraHotel ? `${selectedExtraHotel.name} (${safeHotelNights}N)` : 'Included in Plan'}</span></div>
                <div className="flex justify-between"><span>Mountain Transfer</span><span>{selectedExtraTaxi ? selectedExtraTaxi.name : 'Included in Plan'}</span></div>
              </div>
              <div className="p-3 rounded-xl bg-white/10 text-xs text-white/85 leading-relaxed font-mono">
                Custom itinerary tailored to party size, selected vehicle &amp; travel season. Confirmed directly by our Bagdogra desk.
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <button type="button" onClick={() => window.open(whatsappMessage, '_blank', 'noopener,noreferrer')} className="min-h-[44px] rounded-full bg-[#D96B27] text-white inline-flex items-center justify-center gap-2 font-medium text-xs uppercase tracking-wider"><MessageSquare className="w-4 h-4" /> WhatsApp Quote</button>
                <a href={`mailto:${COMPANY_INFO.email}?subject=${encodeURIComponent(`Itinerary enquiry: ${selectedPkg.name}`)}&body=${encodeURIComponent(`Please review this customized itinerary plan:\n\nCircuit: ${selectedPkg.name}\nDuration: ${selectedPkg.duration}\nTravellers: ${safeTravellers}\n\nPlease confirm availability and quotation.`)}`} className="min-h-[44px] rounded-full bg-white/10 text-white inline-flex items-center justify-center gap-2 font-medium text-xs uppercase tracking-wider"><Mail className="w-4 h-4" /> Email Quote</a>
              </div>
              {selectedExtraTaxi && selectedExtraTaxi.region === 'Bhutan' && !selectedPkg.destination.toLowerCase().includes('bhutan') ? <p className="text-xs text-[#F5B82E] flex items-start gap-2"><AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" /> Vehicle region mismatch requires confirmation.</p> : null}
            </div>

            <div className="rounded-[28px] border border-[#0F2922]/12 bg-white p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-serif text-2xl">Saved itineraries</h3>
                <button type="button" onClick={() => setSavedItineraries(loadItineraries())} className="text-sm underline inline-flex items-center gap-1"><FolderOpen className="w-4 h-4" /> Refresh</button>
              </div>
              <div className="grid gap-3">
                {savedItineraries.map((item) => (
                  <button key={item.id} type="button" onClick={() => reopenItinerary(item)} className={`text-left rounded-2xl border px-4 py-3 transition ${activeItineraryId === item.id ? 'border-[#D96B27] bg-[#FFF6EE]' : 'border-[#0F2922]/10 hover:bg-[#FBF9F4]'}`}>
                    <div className="flex items-center justify-between gap-2"><strong className="text-sm">{item.title}</strong><span className="text-xs text-[#0D7A6F] font-semibold">{item.travellers} Guests</span></div>
                    <p className="text-xs text-[#0F2922]/60 mt-1">{item.days.length} days · saved {item.savedAt}</p>
                  </button>
                ))}
                {savedItineraries.length === 0 && <p className="text-sm text-[#0F2922]/60">No saved itineraries yet.</p>}
              </div>
            </div>

            <div className="rounded-[28px] border border-[#0F2922]/12 bg-white p-6 space-y-4">
              <h3 className="font-serif text-2xl">Saved places</h3>
              <div className="grid gap-2 max-h-80 overflow-auto pr-1">
                {savedItems.slice(0, 6).map((item) => (
                  <Link key={item.id} to={item.slugOrLink} className="rounded-2xl border border-[#0F2922]/10 p-3 hover:bg-[#FBF9F4]">
                    <p className="font-medium">{item.title}</p>
                    <p className="text-xs text-[#0F2922]/60">{item.subtitle}</p>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
  );
};