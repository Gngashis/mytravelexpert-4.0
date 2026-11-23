import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  ArrowUpRight,
  Compass,
  MapPin,
  BedDouble,
  BookOpen,
  Sparkles
} from 'lucide-react';
import {
  searchTravel,
  getSearchIndex,
  getSearchCategoryLabel,
  SEARCH_EMPTY_STATE,
  type SearchCategory
} from '../../services/searchService';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';

interface UnifiedSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES: Array<{ id: SearchCategory | 'all'; label: string }> = [
  { id: 'all', label: 'All Atlas' },
  { id: 'destination', label: 'Destinations' },
  { id: 'package', label: 'Circuits' },
  { id: 'hotel', label: 'Partner Stays' },
  { id: 'article', label: 'Journal' }
];

const QUICK_QUERIES = [
  'Darjeeling',
  'North Sikkim',
  'Bhutan',
  'Zuluk',
  'Pelling',
  'Dooars'
];

export const UnifiedSearchModal: React.FC<UnifiedSearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SearchCategory | 'all'>('all');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();

  const results = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return getSearchIndex()
        .filter((r) => category === 'all' || r.category === category)
        .slice(0, 8)
        .map((record) => ({ record, score: 0 }));
    }
    return searchTravel(trimmed, { category, limit: 12 });
  }, [query, category]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, category]);

  useEffect(() => {
    if (!isOpen) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(t);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((i) => Math.min(Math.max(0, results.length - 1), i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter' && results[activeIdx]) {
        e.preventDefault();
        triggerTactileFeedback('confirm');
        const target = results[activeIdx].record.href;
        onClose();
        navigate(target);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, results, activeIdx, navigate, onClose]);

  if (!isOpen) return null;

  const getCategoryIcon = (cat: SearchCategory) => {
    switch (cat) {
      case 'destination':
        return <MapPin className="w-3.5 h-3.5 text-[#C85A32]" />;
      case 'package':
        return <Compass className="w-3.5 h-3.5 text-[#B88B4A]" />;
      case 'hotel':
        return <BedDouble className="w-3.5 h-3.5 text-[#E9D7B7]" />;
      case 'article':
        return <BookOpen className="w-3.5 h-3.5 text-[#B88B4A]" />;
    }
  };

  const handleSelect = (href: string) => {
    triggerTactileFeedback('confirm');
    onClose();
    navigate(href);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search Himalayan Atlas"
      onClick={onClose}
      className="fixed inset-0 z-80 bg-[#080C0E]/80 backdrop-blur-md flex items-start justify-center pt-16 sm:pt-24 px-4 pb-8 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-3xl bg-[#0E1318]/96 border border-[#B88B4A]/38 text-[#F4F0E8] shadow-[0_40px_120px_rgba(0,0,0,0.78)] overflow-hidden"
      >
        {/* Search Input Header */}
        <div className="p-4 sm:p-5 border-b border-[#F4F0E8]/12 flex items-center gap-3">
          <Search className="w-5 h-5 text-[#B88B4A] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Darjeeling, Gurudongmar, Bhutan, partner stays, or journal…"
            aria-label="Search destinations, packages, stays, and journal"
            className="flex-1 bg-transparent text-[#F4F0E8] placeholder:text-[#F4F0E8]/45 text-base sm:text-lg focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="px-2.5 py-1 rounded-full text-[11px] font-mono-tech uppercase text-[#F4F0E8]/65 hover:text-[#F4F0E8] border border-[#F4F0E8]/15 cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search dialog"
            className="w-9 h-9 rounded-full border border-[#F4F0E8]/18 hover:border-[#B88B4A] flex items-center justify-center text-[#F4F0E8]/80 hover:text-[#F4F0E8] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Filter Strip */}
        <div className="px-4 sm:px-5 py-3 border-b border-[#F4F0E8]/10 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  triggerTactileFeedback('light');
                  setCategory(c.id);
                }}
                className={`min-h-[34px] px-3 py-1 rounded-full font-mono-tech text-[11px] uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer ${
                  category === c.id
                    ? 'bg-[#C85A32] text-[#FAF8F3]'
                    : 'bg-[#162620]/70 text-[#F4F0E8]/75 border border-[#F4F0E8]/12 hover:border-[#B88B4A]/50'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
          <span className="hidden sm:inline font-mono-tech text-[10px] uppercase tracking-widest text-[#F4F0E8]/45 shrink-0">
            ↑↓ Navigate · ↵ Open
          </span>
        </div>

        {/* Quick Pills when query is empty */}
        {!query.trim() && (
          <div className="px-4 sm:px-5 pt-3.5 pb-1 flex flex-wrap items-center gap-2">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#B88B4A]">
              Quick Atlas:
            </span>
            {QUICK_QUERIES.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => {
                  triggerTactileFeedback('light');
                  setQuery(q);
                }}
                className="px-2.5 py-1 rounded-full text-xs bg-[#162620]/65 border border-[#B88B4A]/25 text-[#E9D7B7] hover:border-[#C85A32] transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Results List */}
        <div className="max-h-[54vh] overflow-y-auto p-3 sm:p-4 space-y-1.5">
          {results.length === 0 ? (
            <div className="py-12 px-6 text-center space-y-3">
              <p className="font-serif-display text-2xl text-[#F4F0E8]">{SEARCH_EMPTY_STATE.title}</p>
              <p className="text-sm text-[#F4F0E8]/68 max-w-md mx-auto">{SEARCH_EMPTY_STATE.description}</p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  window.dispatchEvent(new CustomEvent('mte-open-concierge', { detail: { prompt: query } }));
                }}
                className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C85A32] text-[#FAF8F3] font-mono-tech text-xs uppercase tracking-wider cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Ask Aria AI Concierge Instead
              </button>
            </div>
          ) : (
            results.map(({ record }, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={record.id}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => handleSelect(record.href)}
                  className={`w-full text-left p-2.5 sm:p-3 rounded-2xl flex items-center gap-3.5 transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-[#162620] border-[#B88B4A]/50 shadow-md'
                      : 'bg-transparent border-transparent hover:bg-[#162620]/55'
                  }`}
                >
                  {record.image ? (
                    <img
                      src={record.image}
                      alt={record.title}
                      loading="lazy"
                      className="w-14 h-12 rounded-xl object-cover shrink-0 border border-[#F4F0E8]/12"
                    />
                  ) : (
                    <div className="w-14 h-12 rounded-xl bg-[#162620] border border-[#B88B4A]/25 flex items-center justify-center shrink-0">
                      {getCategoryIcon(record.category)}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(record.category)}
                      <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#B88B4A]">
                        {getSearchCategoryLabel(record.category)} · {record.region}
                      </span>
                    </div>
                    <p className="font-serif-display text-lg sm:text-xl text-[#F4F0E8] leading-snug truncate mt-0.5">
                      {record.title}
                    </p>
                    <p className="text-xs text-[#F4F0E8]/62 truncate">{record.description}</p>
                  </div>

                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      isSelected ? 'bg-[#C85A32] text-[#FAF8F3]' : 'text-[#F4F0E8]/40'
                    }`}
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Strip */}
        <div className="px-4 sm:px-5 py-3 bg-[#080C0E]/80 border-t border-[#F4F0E8]/10 flex items-center justify-between text-[11px] font-mono-tech text-[#F4F0E8]/55">
          <span>Verified MyTravelExpert Catalogue · Zero-Price Policy</span>
          <button
            type="button"
            onClick={() => {
              onClose();
              window.dispatchEvent(new CustomEvent('mte-open-concierge', { detail: { prompt: query } }));
            }}
            className="text-[#E9D7B7] hover:text-[#C85A32] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C85A32]" />
            <span>Ask Aria Concierge</span>
          </button>
        </div>
      </div>
    </div>
  );
};
