import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause } from 'lucide-react';

interface FadingVideoProps {
  src: string;
  secondarySrc?: string;
  poster?: string;
  className?: string;
  fadeWindowSeconds?: number;
  showControl?: boolean;
}

/**
 * Source-First Integration:
 * 1. MotionSites `aetheris-voyage-hero` (#13): requestAnimationFrame opacity interpolation across
 *    the loop boundary (`video.duration - video.currentTime`) so there is never a harsh jump cut.
 * 2. MotionSites `video-and-media--01`: IntersectionObserver off-screen auto-pause + reduced-motion guard.
 */
export const FadingVideo: React.FC<FadingVideoProps> = ({
  src,
  secondarySrc = '/media/wanderful-hero/03_prompt_asset_hf_20260510_060007_60275ce7-030c-4668-a160-8f364ec537d3.mp4',
  poster = '/images/himalayas/kanchenjunga_sunrise.jpg',
  className = '',
  fadeWindowSeconds = 0.85,
  showControl = false
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [opacity, setOpacity] = useState(1);
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    if (mq.matches) setIsPaused(true);
    const handler = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (e.matches) {
        videoRef.current?.pause();
        setIsPaused(true);
      }
    };
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src || reducedMotion || videoFailed) return;

    let rafId: number;
    const tick = () => {
      if (video && video.duration && !Number.isNaN(video.duration)) {
        const current = video.currentTime;
        const remaining = video.duration - current;
        if (remaining <= fadeWindowSeconds) {
          setOpacity(Math.max(0.18, remaining / fadeWindowSeconds));
        } else if (current <= fadeWindowSeconds) {
          setOpacity(Math.min(1, Math.max(0.18, current / fadeWindowSeconds)));
        } else {
          setOpacity(1);
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    // Off-screen auto-pause observer for performance
    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!video) return;
            if (entry.isIntersecting && !isPaused && !reducedMotion) {
              video.play().catch(() => {});
            } else if (!entry.isIntersecting) {
              video.pause();
            }
          });
        },
        { threshold: 0.05 }
      );
      observer.observe(video);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [fadeWindowSeconds, src, reducedMotion, videoFailed, isPaused]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().then(() => setIsPaused(false)).catch(() => {});
    } else {
      video.pause();
      setIsPaused(true);
    }
  };

  if (!src || videoFailed || reducedMotion) {
    return (
      <img
        src={poster}
        alt=""
        aria-hidden="true"
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* High-resolution fallback image underneath only until the video stream is ready, preventing poster bleed-through on semi-transparent videos */}
      <img
        src={poster}
        alt=""
        aria-hidden="true"
        style={{ opacity: videoReady ? 0 : undefined, transition: 'opacity 300ms ease-out' }}
        className={`absolute inset-0 w-full h-full object-cover ${className}`}
      />
      <video
        ref={videoRef}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        onLoadedData={() => setVideoReady(true)}
        onPlaying={() => setVideoReady(true)}
        onError={() => setVideoFailed(true)}
        style={{ opacity, transition: 'opacity 140ms linear' }}
        className={`relative z-1 w-full h-full object-cover ${className}`}
      >
        <source src={src} type="video/mp4" />
        {secondarySrc && <source src={secondarySrc} type="video/mp4" />}
      </video>

      {showControl && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPaused ? 'Play background motion video' : 'Pause background motion video'}
          className="absolute bottom-4 left-4 z-20 min-h-[44px] px-3.5 py-2 rounded-full bg-[#0B2621]/80 hover:bg-[#00A99D] text-[#FFFDF7] border border-[#FFFDF7]/25 backdrop-blur-md text-[10px] font-mono-tech uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer"
        >
          {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
          <span>{isPaused ? 'Play Video' : 'Pause Motion'}</span>
        </button>
      )}
    </div>
  );
};
