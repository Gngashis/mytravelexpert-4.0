import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { HOTELS, PACKAGES, formatINR } from '../../data/businessData';

// ─────────────────────────────────────────────────────────────────────────────
// 3D Depth Perspective Runway & Wrapping Vertical Rail
// Preserves the 7-stop depth table (KX, KF, KH, KB, KO), exponential chase
// loop (1 - Math.exp(-dt * 0.0072)), rolling index counter, custom ring cursor,
// and 12-card wrapping vertical product rail.
// ─────────────────────────────────────────────────────────────────────────────

const KX = [-640, -430, -230, 0, 230, 430, 640];
const KF = [170, 220, 280, 360, 280, 220, 170];
const KH = [300, 360, 420, 490, 420, 360, 300];
const KB = [6, 3, 1, 0, 1, 3, 6];
const KO = [0.25, 0.55, 0.85, 1, 0.85, 0.55, 0.25];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const wrap = (v: number, m: number) => ((v % m) + m) % m;

function sample(t: number) {
  const c = Math.max(-3, Math.min(3, t)) + 3;
  const i = Math.min(5, c | 0);
  const f = c - i;
  return {
    x: lerp(KX[i], KX[i + 1], f),
    figW: lerp(KF[i], KF[i + 1], f),
    figH: lerp(KH[i], KH[i + 1], f),
    blur: lerp(KB[i], KB[i + 1], f),
    op: lerp(KO[i], KO[i + 1], f)
  };
}

export interface RunwaySlideItem {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  badge: string;
  price: string;
  image: string;
  href: string;
}

export interface RunwayRailCard {
  id: string;
  name: string;
  sub: string;
  price: string;
  tag: string;
  image: string;
  href: string;
}

interface VellRunwayLookbookProps {
  mode?: 'circuits' | 'hotels';
}

export const VellRunwayLookbook: React.FC<VellRunwayLookbookProps> = ({ mode = 'circuits' }) => {
  const navigate = useNavigate();

  // Build the 6 primary runway figures and 12 wrapping right-rail cards from verified business data
  const slides: RunwaySlideItem[] =
    mode === 'hotels'
      ? HOTELS.slice(0, 6).map((h, i) => ({
          id: h.slug,
          num: `0${i + 1}`,
          title: h.name,
          subtitle: `${h.city}, ${h.state} · ${h.category}`,
          badge: h.address || `${h.city} Partner Property`,
          price: 'Partner Stay',
          image: h.exterior_image,
          href: `/hotels/${h.slug}`
        }))
      : [
          PACKAGES[4], // SIKKIM 6N-7D (Gangtok-Lachung-Lachen)
          PACKAGES[1], // DARJEELING 4N-5D
          PACKAGES[6], // Bhutan (Phuentsholing–Thimphu–Paro) 5N/6D
          PACKAGES[2], // SIKKIM-DARJEELING(via Zuluk) 4N-5D
          PACKAGES[0], // DOOARS TOUR PACKAGE – 3N/4D
          PACKAGES[11] // SIKKIM (GANGTOK-LACHUNG-PELLING) 5N-6D
        ]
          .filter(Boolean)
          .map((pkg, i) => ({
            id: pkg.slug,
            title: pkg.name,
            num: `0${i + 1}`,
            subtitle: `${pkg.destination} · ${pkg.duration}`,
            badge: `Group: ${pkg.group_size} · ${pkg.difficulty}`,
            price: 'Bespoke Tour',
            image: pkg.image,
            href: `/packages/${pkg.slug}`
          }));

  const railCards: RunwayRailCard[] =
    mode === 'hotels'
      ? [
          ...HOTELS.map((h) => ({
            id: `${h.slug}-primary`,
            name: h.name,
            sub: `${h.city} · ${h.category}`,
            price: 'Partner Stay',
            tag: h.room_types?.[0]?.split('(')[0]?.trim() || 'Deluxe Room',
            image: h.exterior_image,
            href: `/hotels/${h.slug}`
          })),
          ...HOTELS.map((h) => ({
            id: `${h.slug}-view`,
            name: `${h.name} · ${h.city}`,
            sub: h.amenities.slice(0, 2).join(' · '),
            price: 'Partner Stay',
            tag: h.room_types?.[1]?.split('(')[0]?.trim() || 'Valley View',
            image: h.suite_image,
            href: `/hotels/${h.slug}`
          }))
        ]
      : PACKAGES.slice(0, 12).map((p) => ({
          id: p.slug,
          name: p.name,
          sub: `${p.destination} · ${p.duration}`,
          price: 'Bespoke Tour',
          tag: p.duration,
          image: p.image,
          href: `/packages/${p.slug}`
        }));

  const N = slides.length; // 6
  const CN = railCards.length; // 12

  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const figRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rollRef = useRef<HTMLSpanElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [cursorMode, setCursorMode] = useState<'idle' | 'drag' | 'card'>('idle');

  const physicsRef = useRef({
    u: 1,
    p: 0,
    target: 0,
    dragging: false,
    dragLocked: false,
    isTouch: false,
    startX: 0,
    startY: 0,
    startT: 0,
    moved: 0,
    wheelAcc: 0,
    wheelTimer: 0 as number,
    rx: -200,
    ry: -200,
    tx: -200,
    ty: -200
  });

  const stepRunway = (dir: number) => {
    physicsRef.current.target = Math.round(physicsRef.current.target + dir);
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const measure = () => {
      const rect = container.getBoundingClientRect();
      physicsRef.current.u = Math.max(0.68, Math.min(1.15, rect.width / 1440));
    };
    measure();
    window.addEventListener('resize', measure);

    let rafId = 0;
    let last = performance.now();
    let lastReportedIdx = 0;
    let isVisible = true;

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          const visible = entry ? entry.isIntersecting : true;
          if (visible && !isVisible) {
            isVisible = true;
            if (!rafId) {
              last = performance.now();
              rafId = requestAnimationFrame(frame);
            }
          } else {
            isVisible = visible;
          }
        },
        { rootMargin: '120px' }
      );
      observer.observe(container);
    }

    const frame = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      const dt = Math.min(64, now - last);
      last = now;
      const st = physicsRef.current;
      const u = st.u;

      // Exponential chase from vell-lookbook/source_code/index.html
      st.p += (st.target - st.p) * (1 - Math.exp(-dt * 0.0072));
      if (Math.abs(st.target - st.p) < 0.0004) st.p = st.target;

      // Update 6 depth runway figures
      for (let i = 0; i < N; i++) {
        const el = figRefs.current[i];
        if (!el) continue;
        let off = (i - st.p) % N;
        if (off > N / 2) off -= N;
        if (off < -N / 2) off += N;

        const s = sample(off);
        const w = s.figW * u;
        const h = s.figH * u;
        const x = s.x * u - w * 0.5;
        const y = -h * 0.5;

        el.style.width = `${w.toFixed(1)}px`;
        el.style.height = `${h.toFixed(1)}px`;
        el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
        el.style.filter = s.blur > 0.08 ? `blur(${(s.blur * u).toFixed(2)}px)` : 'none';
        el.style.opacity = s.op.toFixed(3);
        el.style.zIndex = String(Math.round(100 - Math.abs(off) * 20));
        el.classList.toggle('is-center', Math.abs(off) < 0.35);
      }

      // Rolling look index counter
      const idx = wrap(Math.round(st.p), N);
      if (idx !== lastReportedIdx) {
        lastReportedIdx = idx;
        setActiveSlideIdx(idx);
      }
      if (rollRef.current) {
        let rp = wrap(st.p, N);
        if (rp > N - 0.5) rp -= N;
        rollRef.current.style.transform = `translate3d(0,${(-rp * 13 * u).toFixed(1)}px,0)`;
      }

      // Update 12-card wrapping vertical product rail on the right
      const cardS = 414 * u;
      const all = CN * cardS;
      const centerOffset = 185 * u;
      for (let i = 0; i < CN; i++) {
        const cardEl = cardRefs.current[i];
        if (!cardEl) continue;
        let y = wrap(i * cardS - st.p * 2 * cardS, all);
        if (y > all - cardS) y -= all;
        cardEl.style.transform = `translate3d(0,${(y + centerOffset).toFixed(1)}px,0)`;
      }

      // Custom ring cursor chase
      st.rx += (st.tx - st.rx) * 0.22;
      st.ry += (st.ty - st.ry) * 0.22;
      if (ringRef.current) {
        ringRef.current.style.left = `${st.rx.toFixed(1)}px`;
        ringRef.current.style.top = `${st.ry.toFixed(1)}px`;
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [N, CN]);

  const currentSlide = slides[activeSlideIdx] || slides[0];

  return (
    <section
      id="circuits-lookbook"
      data-runway-lookbook="true"
      ref={containerRef}
      className="relative w-full h-[640px] sm:h-[740px] lg:h-[820px] bg-[#E9E4DC] text-[#141312] overflow-hidden select-none border-y border-[#141312]/10"
      onPointerMove={(e) => {
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;
        physicsRef.current.tx = e.clientX - rect.left;
        physicsRef.current.ty = e.clientY - rect.top;
      }}
      onPointerLeave={() => {
        setCursorMode('idle');
      }}
      onWheel={(e) => {
        const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY * 0.4;
        if (Math.abs(d) < 4) return;
        physicsRef.current.wheelAcc += d * 0.0022;
        physicsRef.current.target += d * 0.0022;
        window.clearTimeout(physicsRef.current.wheelTimer);
        physicsRef.current.wheelTimer = window.setTimeout(() => {
          physicsRef.current.target = Math.round(physicsRef.current.target);
          physicsRef.current.wheelAcc = 0;
        }, 140);
      }}
    >
      {/* Top 4-Column Bar from vell-lookbook/source_code/index.html */}
      <div className="absolute top-6 left-6 right-6 z-40 grid grid-cols-2 lg:grid-cols-4 items-center text-[11px] font-medium tracking-[0.02em] pointer-events-none">
        <div className="flex items-center gap-2 font-mono-tech uppercase tracking-[0.18em] text-[#141312]">
          <span className="w-2 h-2 rounded-full bg-[#C87D4B]" />
          <span>{mode === 'hotels' ? 'PARTNER HOSPITALITY RUNWAY' : 'EXPEDITION DEPTH RUNWAY'}</span>
        </div>
        <div className="hidden lg:block text-[#141312]/55 font-mono-tech uppercase tracking-[0.14em]">
          {mode === 'hotels'
            ? '06 VERIFIED PROPERTIES · GANGTOK · DARJEELING · PELLING · NAMCHI'
            : 'DRAG OR SCROLL HORIZONTALLY · 7-STOP DEPTH PERSPECTIVE'}
        </div>
        <div className="hidden lg:block text-center font-mono-tech uppercase tracking-[0.14em] text-[#141312]/65">
          {currentSlide.subtitle}
        </div>
        <div className="flex justify-end pointer-events-auto">
          <Link
            to={mode === 'hotels' ? '/hotels' : '/packages'}
            className="min-h-[38px] px-4 py-1.5 rounded-full bg-[#141312] text-[#F7F5F0] text-xs font-mono-tech uppercase tracking-[0.15em] font-semibold hover:bg-[#C87D4B] hover:text-[#0B1118] transition-colors flex items-center gap-1.5"
          >
            <span>{mode === 'hotels' ? 'All 6 Partner Hotels' : 'All 16 Packages'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Warm floor vignette from vell-lookbook (.floor) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(52% 28% at 39% 54%, rgba(255,252,247,.55) 0%, rgba(233,228,220,0) 72%), radial-gradient(60% 10% at 39% 83%, rgba(20,19,18,.10) 0%, rgba(20,19,18,0) 75%)'
        }}
      />

      {/* Active Center Editorial Title & Price Callout (Top-Left of Stage) */}
      <div className="absolute top-20 left-6 sm:left-10 z-30 max-w-md pointer-events-none">
        <span className="inline-block px-3 py-1 rounded-md bg-[#141312]/8 border border-[#141312]/12 font-mono-tech text-xs uppercase tracking-[0.18em] text-[#C87D4B] font-bold mb-2">
          {currentSlide.badge}
        </span>
        <h3 className="font-serif-display text-2xl sm:text-4xl text-[#141312] leading-[1.05] tracking-tight">
          {currentSlide.title}
        </h3>
        <div className="mt-2.5 flex items-center gap-4 pointer-events-auto">
          <span className="font-mono-tech text-base sm:text-lg font-bold text-[#141312]">
            {currentSlide.price}
          </span>
          <Link
            to={currentSlide.href}
            className="text-xs sm:text-sm font-mono-tech uppercase tracking-[0.14em] font-semibold text-[#C87D4B] hover:text-[#141312] underline underline-offset-4 transition-colors flex items-center gap-1"
          >
            <span>Inspect {mode === 'hotels' ? 'Property' : 'Itinerary'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Left 78% Runway Stage (Pointer Drag + Click-to-Center with touch-pan-y guard) */}
      <div
        ref={stageRef}
        className="absolute top-0 left-0 w-full lg:w-[76%] h-full cursor-grab active:cursor-grabbing z-10 touch-pan-y"
        style={{ touchAction: 'pan-y' }}
        onPointerEnter={() => setCursorMode('drag')}
        onPointerDown={(e) => {
          physicsRef.current.dragging = true;
          physicsRef.current.dragLocked = false;
          physicsRef.current.isTouch = e.pointerType === 'touch';
          physicsRef.current.startX = e.clientX;
          physicsRef.current.startY = e.clientY;
          physicsRef.current.startT = physicsRef.current.target;
          physicsRef.current.moved = 0;
          if (e.pointerType !== 'touch') {
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {}
          }
        }}
        onPointerMove={(e) => {
          if (!physicsRef.current.dragging) return;
          const dx = e.clientX - physicsRef.current.startX;
          const dy = e.clientY - physicsRef.current.startY;

          if (physicsRef.current.isTouch && !physicsRef.current.dragLocked) {
            // If swiping vertically, let natural page scroll handle it
            if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 7) {
              physicsRef.current.dragging = false;
              return;
            }
            // If swiping horizontally, capture pointer for runway
            if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 7) {
              physicsRef.current.dragLocked = true;
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {}
            } else {
              return;
            }
          }

          physicsRef.current.moved = Math.abs(dx);
          physicsRef.current.target =
            physicsRef.current.startT - dx / (210 * Math.max(0.5, physicsRef.current.u));
        }}
        onPointerUp={(e) => {
          if (!physicsRef.current.dragging && !physicsRef.current.dragLocked) return;
          physicsRef.current.dragging = false;
          physicsRef.current.dragLocked = false;
          try {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
          } catch {}
          if (physicsRef.current.moved < 6) {
            const targetEl = (e.target as HTMLElement).closest('[data-fig-index]') as HTMLElement | null;
            if (targetEl) {
              const i = Number(targetEl.dataset.figIndex);
              let d = (i - wrap(physicsRef.current.p, N)) % N;
              if (d > N / 2) d -= N;
              if (d < -N / 2) d += N;
              if (Math.abs(d) < 0.25) {
                navigate(slides[i].href);
                return;
              }
              physicsRef.current.target = Math.round(physicsRef.current.p + d);
              return;
            }
          }
          physicsRef.current.target = Math.round(physicsRef.current.target);
        }}
        onPointerCancel={(e) => {
          physicsRef.current.dragging = false;
          physicsRef.current.dragLocked = false;
          try {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
          } catch {}
        }}
      >
        <div className="absolute left-[50%] lg:left-[51.5%] top-[55%] w-0 h-0">
          {slides.map((s, i) => (
            <div
              key={s.id}
              ref={(el) => {
                figRefs.current[i] = el;
              }}
              data-fig-index={i}
              className="vell-fig absolute top-0 left-0 origin-center will-change-[transform,width,height,filter,opacity] select-none group"
            >
              <div className="relative w-full h-full rounded-[14px] overflow-hidden shadow-[0_24px_50px_rgba(20,19,18,0.22)] border border-[#141312]/15 bg-[#141312]">
                <img
                  src={s.image}
                  alt={s.title}
                  draggable={false}
                  className="w-full h-full object-cover pointer-events-none select-none transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1118]/85 via-transparent to-black/15 pointer-events-none" />
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                  <span className="px-2 py-0.5 rounded bg-[#F7F5F0]/90 text-[#141312] font-mono-tech text-[9px] font-semibold uppercase tracking-widest">
                    {s.num}
                  </span>
                </div>
                <div className="vell-fig-meta absolute bottom-3 left-3 right-3 text-[#F7F5F0] pointer-events-none transition-opacity duration-300">
                  <p className="font-mono-tech text-[9px] uppercase tracking-[0.16em] text-[#C87D4B] truncate">
                    {s.subtitle}
                  </p>
                  <p className="font-serif-display text-sm sm:text-base leading-tight line-clamp-2 mt-0.5">
                    {s.title}
                  </p>
                  <p className="font-mono-tech text-[10px] text-[#EAE5DC] mt-1">{s.price}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom-Left Rolling Counter & Step Controls from vell-lookbook (.counter) */}
      <div className="absolute left-6 sm:left-10 bottom-6 z-30 flex items-center gap-4 text-[11px] tracking-[0.08em] uppercase font-mono-tech text-[#141312]/70">
        <span className="inline-block h-[13px] overflow-hidden font-semibold text-[#141312]">
          <span ref={rollRef} className="block will-change-transform">
            {slides.map((s) => (
              <i key={s.id} className="block not-italic h-[13px] leading-[13px]">
                {s.num}
              </i>
            ))}
          </span>
        </span>
        <span>
          / 0{N} — {mode === 'hotels' ? 'PROPERTY' : 'CIRCUIT'}
        </span>

        <div className="flex items-center gap-1.5 ml-2">
          <button
            type="button"
            aria-label="Previous runway slide"
            onClick={() => stepRunway(-1)}
            className="min-h-[36px] px-3.5 py-1.5 rounded-full border border-[#141312]/20 bg-[#F4F1EC]/70 hover:bg-[#141312] hover:text-[#F7F5F0] transition-colors text-xs font-semibold cursor-pointer"
          >
            ← Prev
          </button>
          <button
            type="button"
            aria-label="Next runway slide"
            onClick={() => stepRunway(1)}
            className="min-h-[36px] px-3.5 py-1.5 rounded-full border border-[#141312]/20 bg-[#F4F1EC]/70 hover:bg-[#141312] hover:text-[#F7F5F0] transition-colors text-xs font-semibold cursor-pointer"
          >
            Next →
          </button>
        </div>
      </div>

      {/* Right-Hand 12-Card Wrapping Vertical Product Rail from vell-lookbook (.rail) */}
      <div
        className="hidden lg:block absolute right-6 top-0 w-[308px] h-full overflow-hidden z-20"
        style={{
          WebkitMaskImage:
            'linear-gradient(180deg, transparent 0, #000 9%, #000 91%, transparent 100%)',
          maskImage:
            'linear-gradient(180deg, transparent 0, #000 9%, #000 91%, transparent 100%)'
        }}
        onPointerEnter={() => setCursorMode('card')}
      >
        <div className="relative w-full h-full">
          {railCards.map((c, i) => (
            <div
              key={c.id}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              role="button"
              tabIndex={0}
              aria-label={`View details for ${c.name}, ${c.price}`}
              onClick={() => navigate(c.href)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate(c.href);
                }
              }}
              className=" absolute left-0 top-0 w-[308px] h-[398px] bg-[#F4F1EC] rounded-[12px] p-4 flex flex-col justify-between shadow-[0_1px_0_rgba(255,255,255,0.7)_inset,0_18px_40px_-22px_rgba(20,19,18,0.18)] border border-[#141312]/8 will-change-transform cursor-pointer group hover:border-[#C87D4B] focus:outline-none focus:ring-2 focus:ring-[#C87D4B] transition-colors"
            >
              <div className="flex items-start justify-between gap-2 text-xs leading-[1.3]">
                <div>
                  <div className="font-semibold text-sm text-[#141312] line-clamp-1 group-hover:text-[#C87D4B] transition-colors">
                    {c.name}
                  </div>
                  <div className="text-[#141312]/60 text-xs mt-0.5 line-clamp-1">{c.sub}</div>
                </div>
                <div className="font-mono-tech font-semibold text-xs text-[#141312] shrink-0">
                  {c.price}
                </div>
              </div>

              <div className="relative flex-1 my-2.5 rounded-[8px] overflow-hidden bg-[#E9E4DC]">
                <img
                  src={c.image}
                  alt={c.name}
                  draggable={false}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="flex items-center justify-between text-xs tracking-[0.06em] uppercase font-mono-tech text-[#141312]/70">
                <span className="truncate max-w-[185px] font-medium">{c.tag}</span>
                <span className="px-3 py-1 rounded-full bg-[#141312]/8 text-[#141312] font-semibold group-hover:bg-[#C87D4B] group-hover:text-[#0B1118] transition-colors">
                  Explore →
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Custom Ring Cursor from vell-lookbook (.ring) */}
      <div
        ref={ringRef}
        className={`hidden lg:flex pointer-events-none absolute z-50 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#141312]/35 bg-[#F4F1EC]/55 backdrop-blur-md items-center justify-center font-mono-tech text-[10px] tracking-[0.12em] uppercase text-[#141312] transition-[width,height,opacity] duration-200 ${
          cursorMode === 'idle'
            ? 'w-11 h-11 opacity-0'
            : 'w-[84px] h-[34px] opacity-100'
        }`}
      >
        <span>{cursorMode === 'card' ? 'open' : 'drag'}</span>
      </div>
    </section>
  );
};
