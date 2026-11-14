import React, { useState, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Compass,
  Mountain,
  Headphones,
  CheckCircle2,
  Wind,
  ShieldAlert,
  MessageSquare,
  Radio,
  Sliders,
  ChevronRight
} from 'lucide-react';
import {
  audioTourManager,
  AudioTourData,
  AudioPlayerState
} from '../../services/aiAudioTourService';
import { buildWhatsAppUrl } from '../../data/businessData';

const TOUR_PRESET_LIST = [
  {
    id: 'darjeeling-heritage',
    name: 'Darjeeling & Tiger Hill',
    title: 'Sunrise Golden Rays on Kanchenjunga & Batasia Loops',
    region: 'West Bengal',
    altitude: '6,700 ft',
    shortDesc: 'Sunrise golden rays on Kanchenjunga & Batasia steam loops'
  },
  {
    id: 'sikkim-tsomgo-nathula',
    name: 'Tsomgo Lake & Nathula Pass',
    title: 'Glacial Waters of Tsomgo & The Nathula Silk Ridge',
    region: 'East Sikkim',
    altitude: '14,140 ft',
    shortDesc: 'Glacial turquoise waters & the ancient Sino-Indian Silk ridge'
  },
  {
    id: 'north-sikkim-gurudongmar',
    name: 'Gurudongmar & Yumthang Valley',
    title: 'Sacred High Lake at 17,800 ft & Hot Spring Valley',
    region: 'North Sikkim',
    altitude: '17,800 ft',
    shortDesc: 'Sacred frozen lake at 17,800 ft & hot spring rhododendron trails'
  },
  {
    id: 'bhutan-tigers-nest',
    name: 'Bhutan & Tiger’s Nest (Taktsang)',
    title: 'Taktsang Cliffside Monastery & The Dragon Kingdom',
    region: 'Kingdom of Bhutan',
    altitude: '10,200 ft',
    shortDesc: 'Cliffside monastery prayer wheels & Gross National Happiness'
  },
  {
    id: 'zuluk-silk-route',
    name: 'Old Silk Route & Zuluk Loops',
    title: 'The 32 Hairpin Loops of Zuluk & Gnathang Ridge',
    region: 'East Sikkim',
    altitude: '13,000 ft',
    shortDesc: '32 geometric mountain hairpins & uncrowded homestay ridges'
  },
  {
    id: 'dooars-wildlife',
    name: 'Dooars & Rhino Corridors',
    title: 'Foothill Teas & Greater One-Horned Rhino Sanctuary',
    region: 'Dooars Foothills',
    altitude: '1,200 ft',
    shortDesc: 'Greater one-horned rhinos, emerald tea verandas & riverbeds'
  }
];

interface HimalayanAudioTourProps {
  initialDestination?: string;
  className?: string;
}

export const HimalayanAudioTour: React.FC<HimalayanAudioTourProps> = ({
  initialDestination,
  className = ''
}) => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('darjeeling-heritage');
  const [customDestination, setCustomDestination] = useState<string>(initialDestination || '');
  const [persona, setPersona] = useState<'tenzing' | 'maya'>('tenzing');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [tourData, setTourData] = useState<AudioTourData | null>(null);
  const [playerState, setPlayerState] = useState<AudioPlayerState>({
    isPlaying: false,
    currentTime: 0,
    duration: 35,
    progressPercent: 0,
    volume: 1,
    speed: 1,
    ambienceEnabled: true,
    engine: 'gemini-3.8-tts'
  });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Subscribe to audio tour manager state
  useEffect(() => {
    const unsubscribe = audioTourManager.subscribe((state) => {
      setPlayerState(state);
    });
    return () => {
      unsubscribe();
      audioTourManager.stop();
    };
  }, []);

  // Auto-load initial tour on first mount
  useEffect(() => {
    handleGenerateAudio(false);
  }, [persona]);

  const handleGenerateAudio = async (userInitiated = true) => {
    try {
      setIsLoading(true);
      setStatusMessage('Gemini 4 Hydrogen synthesizing cultural narrative & Gemini 3.8 Flash TTS preparing voice...');

      const preset = TOUR_PRESET_LIST.find((p) => p.id === selectedPresetId);
      const destTarget = customDestination.trim() || preset?.name || 'Darjeeling';

      const data = await audioTourManager.fetchAudioTour({
        destination: destTarget,
        persona,
        theme: 'scenic'
      });

      setTourData(data);
      setStatusMessage(null);

      if (userInitiated) {
        await audioTourManager.playTour(data);
      }
    } catch (err: any) {
      console.error('Failed to generate audio tour:', err);
      setStatusMessage('Using verified local Himalayan guide dossier.');
    } finally {
      setIsLoading(false);
    }
  };

  const togglePlayPause = () => {
    if (playerState.isPlaying) {
      audioTourManager.pause();
    } else {
      if (tourData) {
        if (playerState.currentTime > 0 && playerState.currentTime < playerState.duration) {
          audioTourManager.resume();
        } else {
          audioTourManager.playTour(tourData);
        }
      } else {
        handleGenerateAudio(true);
      }
    }
  };

  const handleReplay = () => {
    if (tourData) {
      audioTourManager.playTour(tourData);
    }
  };

  const handlePresetSelect = (id: string) => {
    setSelectedPresetId(id);
    const p = TOUR_PRESET_LIST.find((item) => item.id === id);
    if (p) setCustomDestination(p.name);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const activePreset = TOUR_PRESET_LIST.find((p) => p.id === selectedPresetId) || TOUR_PRESET_LIST[0];

  return (
    <div className={`rounded-2xl border border-emerald-900/40 bg-gradient-to-b from-slate-950 via-slate-900 to-emerald-950/40 p-6 shadow-2xl text-slate-100 ${className}`}>
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-emerald-900/30 pb-5">
        <div className="flex items-center gap-3">
          <div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-amber-500 shadow-lg shadow-emerald-900/50">
            <Headphones className="h-6 w-6 text-slate-950" />
            {playerState.isPlaying && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex h-4 w-4 rounded-full bg-emerald-500"></span>
              </span>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-emerald-400 border border-emerald-500/20">
                <Sparkles className="h-3 w-3" /> Gemini 3.8 Flash TTS & Interactions API
              </span>
              <span className="text-xs text-slate-400">Zero Customer-Visible Pricing</span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight text-white mt-1">
              Himalayan AI Audio Storyteller & Tour Guide
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Ambience Toggle */}
          <button
            onClick={() => audioTourManager.toggleAmbience()}
            title={playerState.ambienceEnabled ? 'Mountain breeze soundscape active' : 'Soundscape muted'}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium border transition-all ${
              playerState.ambienceEnabled
                ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300 shadow-sm'
                : 'bg-slate-800/60 border-slate-700 text-slate-400'
            }`}
          >
            <Wind className={`h-3.5 w-3.5 ${playerState.ambienceEnabled ? 'animate-pulse text-emerald-400' : ''}`} />
            <span>{playerState.ambienceEnabled ? 'Himalayan Breeze & Chimes ON' : 'Ambience Muted'}</span>
          </button>
        </div>
      </div>

      {/* Guide Persona Selector */}
      <div className="my-5 grid grid-cols-1 md:grid-cols-2 gap-3">
        <button
          onClick={() => setPersona('tenzing')}
          className={`flex items-start gap-3 rounded-xl p-3.5 text-left border transition-all ${
            persona === 'tenzing'
              ? 'bg-emerald-900/30 border-emerald-500/80 shadow-md ring-1 ring-emerald-500/40 text-white'
              : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
          }`}
        >
          <div className="rounded-lg bg-emerald-950/80 p-2 border border-emerald-800/50 text-emerald-400">
            <Mountain className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 font-semibold text-sm text-emerald-200">
              <span>Tenzing</span>
              <span className="text-xs bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded">Expedition Guide</span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Deep, steady mountain perspective focusing on high passes, trails, and raw Himalayan grandeur.
            </p>
          </div>
        </button>

        <button
          onClick={() => setPersona('maya')}
          className={`flex items-start gap-3 rounded-xl p-3.5 text-left border transition-all ${
            persona === 'maya'
              ? 'bg-amber-900/25 border-amber-500/80 shadow-md ring-1 ring-amber-500/40 text-white'
              : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
          }`}
        >
          <div className="rounded-lg bg-amber-950/80 p-2 border border-amber-800/50 text-amber-400">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 font-semibold text-sm text-amber-200">
              <span>Maya</span>
              <span className="text-xs bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded">Heritage & Tea Sommelier</span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Warm, poetic storytelling focused on tea gardens, monastery folklore, and living traditions.
            </p>
          </div>
        </button>
      </div>

      {/* Preset Circuit Chips */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Radio className="h-3.5 w-3.5 text-emerald-400" /> Select Eastern Himalayan Audio Tour Circuit:
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {TOUR_PRESET_LIST.map((p) => {
            const isSelected = selectedPresetId === p.id;
            return (
              <button
                key={p.id}
                onClick={() => handlePresetSelect(p.id)}
                className={`flex flex-col text-left p-2.5 rounded-xl border text-xs transition-all ${
                  isSelected
                    ? 'bg-emerald-950/90 border-emerald-500 text-white shadow-sm ring-1 ring-emerald-500/30'
                    : 'bg-slate-900/50 border-slate-800/80 text-slate-300 hover:border-slate-700 hover:bg-slate-800/40'
                }`}
              >
                <span className="font-semibold truncate">{p.name}</span>
                <span className="text-[10px] text-emerald-400/90 mt-0.5">{p.altitude}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Prompt or Target Destination Input */}
      <div className="mt-4 flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <input
            type="text"
            value={customDestination}
            onChange={(e) => setCustomDestination(e.target.value)}
            placeholder="E.g. 5-day Sikkim & Darjeeling with Tsomgo Lake and Batasia Loop..."
            className="w-full rounded-xl bg-slate-900/90 border border-slate-700/80 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
        <button
          onClick={() => handleGenerateAudio(true)}
          disabled={isLoading}
          className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-950 hover:from-emerald-500 hover:to-teal-500 transition-all disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              <span>Synthesizing...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 text-emerald-200" />
              <span>Generate & Play Audio</span>
            </>
          )}
        </button>
      </div>

      {statusMessage && (
        <p className="mt-2 text-xs text-amber-300/90 flex items-center gap-1.5 animate-pulse">
          <Sparkles className="h-3 w-3" /> {statusMessage}
        </p>
      )}

      {/* Main Interactive Audio Player Deck */}
      <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/80 p-5 shadow-inner">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                {tourData?.personaTitle || `${persona === 'tenzing' ? 'Tenzing' : 'Maya'} • Audio Guide`}
              </span>
              <span className="text-xs text-slate-400">
                {tourData?.region || activePreset.region} • {tourData?.altitudeNote || activePreset.altitude}
              </span>
            </div>
            <h3 className="text-lg font-bold text-white mt-1">
              {tourData?.title || activePreset.title}
            </h3>
          </div>

          {/* Equalizer Visualizer Bars */}
          <div className="flex items-end gap-1 h-8 px-3 py-1 rounded-lg bg-slate-900 border border-slate-800">
            {[40, 75, 100, 60, 90, 45, 80, 65, 95, 50, 85, 40].map((h, idx) => (
              <span
                key={idx}
                style={{
                  height: playerState.isPlaying ? `${Math.max(15, (h * Math.sin((idx + 1) * 0.8 + Date.now() / 200) + 100) / 2)}%` : '20%',
                  transition: 'height 0.15s ease'
                }}
                className={`w-1 rounded-full ${
                  playerState.isPlaying
                    ? idx % 2 === 0
                      ? 'bg-emerald-400'
                      : 'bg-amber-400'
                    : 'bg-slate-700'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-5 space-y-1">
          <div className="relative h-2 w-full rounded-full bg-slate-800 overflow-hidden cursor-pointer">
            <div
              className="absolute left-0 top-0 h-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-all"
              style={{ width: `${playerState.progressPercent}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-slate-400 font-mono">
            <span>{formatTime(playerState.currentTime)}</span>
            <span>{formatTime(playerState.duration)}</span>
          </div>
        </div>

        {/* Player Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
          <div className="flex items-center gap-3">
            <button
              onClick={togglePlayPause}
              disabled={isLoading}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold shadow-lg shadow-emerald-950 hover:scale-105 active:scale-95 transition-all"
              title={playerState.isPlaying ? 'Pause' : 'Play'}
            >
              {playerState.isPlaying ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="h-5 w-5 fill-current ml-0.5" />
              )}
            </button>

            <button
              onClick={handleReplay}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800 transition-all"
              title="Restart from beginning"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            {/* Speed Selector */}
            <div className="flex items-center rounded-lg border border-slate-800 bg-slate-900 p-0.5 text-xs font-semibold">
              {[0.8, 1.0, 1.2].map((spd) => (
                <button
                  key={spd}
                  onClick={() => audioTourManager.setSpeed(spd)}
                  className={`px-2 py-1 rounded transition-all ${
                    playerState.speed === spd
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 font-mono hidden sm:inline">
              Engine: <strong className="text-emerald-400">{playerState.engine}</strong>
            </span>

            {/* WhatsApp Booking Handoff */}
            <a
              href={buildWhatsAppUrl(
                `Hello MyTravelExpert Bagdogra desk! I listened to the AI Audio Tour for "${tourData?.title || activePreset.title}" (${tourData?.destination || activePreset.name}). Please provide a custom private itinerary and quote.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-xl bg-emerald-600/20 border border-emerald-500/40 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-600/30 transition-all shadow-sm"
            >
              <MessageSquare className="h-3.5 w-3.5 text-emerald-400" />
              <span>Inquire via WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Transcript and Highlights Section */}
      {tourData && (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Transcript Box */}
          <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-900/60 p-5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-3">
              <Headphones className="h-3.5 w-3.5 text-emerald-400" /> Spoken Narrative Transcript:
            </h4>
            <p className="text-sm leading-relaxed text-slate-200 whitespace-pre-line font-serif italic border-l-2 border-emerald-500/50 pl-4 py-1">
              "{tourData.script}"
            </p>
          </div>

          {/* Mountain Highlights & Safety Notes */}
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              <h5 className="text-xs font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5 mb-2">
                <CheckCircle2 className="h-3.5 w-3.5" /> Key Circuit Highlights:
              </h5>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {tourData.keyHighlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <ChevronRight className="h-3 w-3 text-emerald-500 mt-0.5 shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-amber-900/30 bg-amber-950/20 p-4">
              <h5 className="text-xs font-semibold uppercase tracking-wider text-amber-300 flex items-center gap-1.5 mb-1.5">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-400" /> Mountain & Permit Advisory:
              </h5>
              <p className="text-xs text-slate-300 leading-normal">
                {tourData.culturalEtiquette}
              </p>
              <div className="mt-2 text-[11px] text-amber-400/90 font-medium">
                Bagdogra Airport Ground Desk: +91 8001247778
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
