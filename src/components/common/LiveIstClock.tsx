import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface LiveIstClockProps {
  variant?: 'drawer-header' | 'drawer-footer' | 'footer' | 'inline';
  className?: string;
  showSeconds?: boolean;
}

/**
 * Lightweight Live Indian Standard Time (IST) Clock.
 * Configured strictly to the Asia/Kolkata timezone with Cloudline & Cedar typography.
 */
export const LiveIstClock: React.FC<LiveIstClockProps> = ({
  variant = 'inline',
  className = '',
  showSeconds = true
}) => {
  const [timeStr, setTimeStr] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: showSeconds ? '2-digit' : undefined,
        hour12: true
      }).format(now);
      setTimeStr(formatted);
    };

    updateTime();
    const intervalId = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(intervalId);
  }, [showSeconds]);

  if (!timeStr) {
    return null;
  }

  if (variant === 'drawer-header') {
    return (
      <div
        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#162620]/90 border border-[#B88B4A]/35 text-[10px] sm:text-[11px] font-mono-tech tracking-wider text-[#E9D7B7] shadow-sm select-none ${className}`}
        aria-label={`Indian Standard Time: ${timeStr}`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#C85A32] motion-safe:animate-pulse shrink-0" aria-hidden="true" />
        <span className="text-[#B88B4A] font-semibold">IST</span>
        <span className="tabular-nums font-medium text-[#FAF8F3]">{timeStr}</span>
        <span className="hidden sm:inline text-[#E9D7B7]/60 text-[9px]">(UTC+5:30)</span>
      </div>
    );
  }

  if (variant === 'drawer-footer') {
    return (
      <div
        className={`inline-flex items-center gap-2 text-xs font-mono-tech text-[#E9D7B7]/80 ${className}`}
        aria-label={`Bagdogra Operations Time: ${timeStr} Indian Standard Time`}
      >
        <Clock className="w-3.5 h-3.5 text-[#B88B4A] shrink-0" />
        <span className="text-[#B88B4A] uppercase text-[10px] tracking-wider">Bagdogra Desk Time:</span>
        <span className="tabular-nums font-medium text-[#FAF8F3]">{timeStr} IST</span>
      </div>
    );
  }

  if (variant === 'footer') {
    return (
      <div
        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#162620]/80 border border-[#B88B4A]/30 text-xs font-mono-tech text-[#E9D7B7] select-none ${className}`}
        aria-label={`Current Operations Clock: ${timeStr} Indian Standard Time`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#C85A32] motion-safe:animate-pulse shrink-0" aria-hidden="true" />
        <span className="text-[#B88B4A] uppercase text-[10px] tracking-wider font-semibold">Live IST:</span>
        <span className="tabular-nums font-semibold text-[#FAF8F3]">{timeStr}</span>
        <span className="text-[10px] text-[#E9D7B7]/70 hidden sm:inline">· Asia/Kolkata</span>
      </div>
    );
  }

  // default 'inline'
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-mono-tech text-[#E9D7B7] select-none ${className}`}
      aria-label={`Indian Standard Time: ${timeStr}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-[#C85A32] motion-safe:animate-pulse shrink-0" aria-hidden="true" />
      <span className="tabular-nums font-medium text-[#FAF8F3]">{timeStr}</span>
      <span className="text-[#B88B4A] text-[10px]">IST</span>
    </span>
  );
};
