import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { resolveRouteMeta, BreadcrumbEntry } from '../../seo/routeMeta';

interface BreadcrumbsProps {
  items?: BreadcrumbEntry[];
  variant?: 'light' | 'dark';
  className?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  items,
  variant = 'light',
  className = ''
}) => {
  const { pathname } = useLocation();
  const resolved = items || resolveRouteMeta(pathname).breadcrumbs;
  if (!resolved || resolved.length <= 1) return null;

  const textMuted = variant === 'dark' ? 'text-[#FFFDF7]/85 hover:text-[#F5B82E]' : 'text-[#153D35]/85 hover:text-[#087F5B]';
  const textActive = variant === 'dark' ? 'text-[#F5B82E] font-semibold' : 'text-[#087F5B] font-bold';
  const sepColor = variant === 'dark' ? 'text-[#FFFDF7]/60' : 'text-[#153D35]/50';

  return (
    <nav aria-label="Breadcrumb" className={`font-mono-tech text-xs sm:text-sm uppercase tracking-wider font-medium ${className}`}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {resolved.map((crumb, idx) => {
          const isLast = idx === resolved.length - 1;
          return (
            <li key={`${crumb.path}-${idx}`} className="inline-flex items-center gap-1.5">
              {idx > 0 && <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${sepColor}`} aria-hidden="true" />}
              {isLast ? (
                <span aria-current="page" className={`${textActive} truncate max-w-[260px] sm:max-w-[420px]`}>
                  {crumb.name}
                </span>
              ) : (
                <Link to={crumb.path} className={`${textMuted} transition-colors`}>
                  {crumb.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
