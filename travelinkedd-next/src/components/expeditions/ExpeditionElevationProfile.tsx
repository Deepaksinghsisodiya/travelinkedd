'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Compass, Mountain } from 'lucide-react';
import { ItineraryDay } from '@/types';
import { cn } from '@/lib/utils';

function parseMeters(raw?: string): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/,/g, '');
  const match = cleaned.match(/(\d{3,5})\s*(m|ft)?/i);
  if (!match) return null;
  const val = Number(match[1]);
  if (Number.isNaN(val)) return null;
  return match[2]?.toLowerCase() === 'ft' ? Math.round(val * 0.3048) : val;
}

export function ExpeditionElevationProfile({
  days,
  maxAltitude,
  duration,
  distance,
}: {
  days: ItineraryDay[];
  maxAltitude?: string;
  duration: string;
  distance?: string;
}) {
  const [activeIdx, setActiveIdx] = useState(0);

  const profile = useMemo(() => {
    const W = 760;
    const H = 190;
    const padX = 36;
    const padTop = 30;
    const padBottom = 34;

    if (days.length === 0) return null;

    const parsedValues = days.map((d) => parseMeters(d.altitude));
    const hasRealAltitudes = parsedValues.filter((v): v is number => v !== null).length >= 2;
    const apexFallbackIdx = Math.floor(days.length * 0.55);

    const normalized = days.map((_, i) => {
      if (hasRealAltitudes) {
        const min = Math.min(...parsedValues.filter((v): v is number => v !== null));
        const max = Math.max(...parsedValues.filter((v): v is number => v !== null));
        const span = Math.max(1, max - min);
        const val = parsedValues[i] ?? (i === 0 ? min : parsedValues[i - 1] ?? min);
        return (val - min) / span;
      }
      // Honest symmetric expedition stage arc (no invented numbers)
      if (days.length === 1) return 0.7;
      const t = i / (days.length - 1);
      return Math.max(0.08, Math.sin(t * Math.PI));
    });

    const pts = days.map((d, i) => {
      const x =
        days.length === 1
          ? W / 2
          : padX + (i / (days.length - 1)) * (W - padX * 2);
      const y = padTop + (1 - normalized[i]) * (H - padTop - padBottom);
      return {
        x,
        y,
        day: d.day,
        title: d.title,
        route: d.route,
        altitude: d.altitude,
        isApex: hasRealAltitudes
          ? normalized[i] === Math.max(...normalized)
          : i === apexFallbackIdx,
      };
    });

    const linePath = pts
      .map((p, i) => {
        if (i === 0) return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
        const prev = pts[i - 1];
        const cx = ((prev.x + p.x) / 2).toFixed(1);
        return `C ${cx} ${prev.y.toFixed(1)}, ${cx} ${p.y.toFixed(1)}, ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      })
      .join(' ');

    const first = pts[0];
    const last = pts[pts.length - 1];
    const areaPath = `${linePath} L ${last.x.toFixed(1)} ${H - padBottom} L ${first.x.toFixed(1)} ${H - padBottom} Z`;

    return { W, H, padBottom, pts, linePath, areaPath, hasRealAltitudes };
  }, [days]);

  if (!profile) return null;

  const safeIdx = Math.min(activeIdx, profile.pts.length - 1);
  const activePt = profile.pts[safeIdx];

  return (
    <div className="bg-[#0C1512] text-white rounded-lg border border-white/12 p-4 sm:p-6 space-y-4 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D6A24C] flex items-center gap-1.5">
            <Mountain className="h-3.5 w-3.5" />
            {profile.hasRealAltitudes ? 'Elevation Profile' : 'Route Stage Profile'}
          </p>
          <p className="text-xs text-white/70 mt-0.5">
            {duration}
            {distance ? ` • ${distance}` : ''}
            {maxAltitude ? ` • Peak: ${maxAltitude}` : ''}
          </p>
        </div>
        {maxAltitude && (
          <span className="rounded-full bg-[#BE5224]/20 border border-[#BE5224]/50 text-[#D6A24C] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em]">
            Max {maxAltitude}
          </span>
        )}
      </div>

      <div className="relative w-full overflow-x-auto no-scrollbar -mx-1 px-1">
        <svg
          viewBox={`0 0 ${profile.W} ${profile.H}`}
          className={cn(
            'w-full h-auto overflow-visible',
            profile.pts.length > 7 && 'min-w-[500px] sm:min-w-0'
          )}
          aria-label="Expedition stage and elevation profile"
        >
          <defs>
            <linearGradient id="tl-elev-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#BE5224" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#0C1512" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizontal dashed datum lines */}
          <line
            x1="28"
            x2={profile.W - 28}
            y1={profile.H - profile.padBottom}
            y2={profile.H - profile.padBottom}
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1"
          />
          <line
            x1="28"
            x2={profile.W - 28}
            y1="40"
            y2="40"
            stroke="rgba(255,255,255,0.08)"
            strokeDasharray="4 4"
            strokeWidth="1"
          />

          <motion.path
            d={profile.areaPath}
            fill="url(#tl-elev-fill)"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, delay: 0.35 }}
          />

          <motion.path
            d={profile.linePath}
            fill="none"
            stroke="#D6A24C"
            strokeWidth="2.4"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
          />

          {profile.pts.map((pt, i) => {
            const isSelected = i === safeIdx;
            return (
              <g
                key={pt.day}
                className="cursor-pointer"
                onClick={() => setActiveIdx(i)}
                onMouseEnter={() => setActiveIdx(i)}
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSelected ? 12 : 8}
                  fill={isSelected ? 'rgba(190,82,36,0.28)' : 'transparent'}
                />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSelected ? 5.5 : pt.isApex ? 4.5 : 3.5}
                  fill={isSelected ? '#BE5224' : pt.isApex ? '#D6A24C' : '#0C1512'}
                  stroke={isSelected ? '#D6A24C' : 'rgba(255,255,255,0.7)'}
                  strokeWidth="1.8"
                />
                <text
                  x={pt.x}
                  y={profile.H - 12}
                  textAnchor="middle"
                  className={cn(
                    'text-[11px] sm:text-[10px] font-mono transition-colors',
                    isSelected ? 'fill-[#D6A24C] font-semibold' : 'fill-white/45'
                  )}
                >
                  D{pt.day}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Mobile Horizontal Day Pill Scrubber */}
      <div
        role="tablist"
        aria-label="Select expedition day"
        className="flex sm:hidden items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1"
      >
        {profile.pts.map((pt, i) => {
          const isSelected = i === safeIdx;
          return (
            <button
              key={`pill-${pt.day}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveIdx(i)}
              className={cn(
                'min-h-[34px] px-3 rounded-full text-[11px] font-mono font-semibold shrink-0 border transition-colors cursor-pointer',
                isSelected
                  ? 'bg-[#BE5224] border-[#BE5224] text-white'
                  : 'bg-[#F4F0E8]/10 border-white/15 text-white/80 hover:border-[#D6A24C]'
              )}
            >
              D{pt.day}
            </button>
          );
        })}
      </div>

      {/* Selected Day Telemetry Bar */}
      <div className="bg-white/[0.06] border border-white/10 rounded-md px-3.5 sm:px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 text-xs">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          <span className="font-mono text-[10px] font-semibold tracking-wider text-[#D6A24C] bg-[#0C1512] border border-white/12 px-2 py-0.5 rounded-sm shrink-0 mt-0.5 sm:mt-0">
            DAY {String(activePt.day).padStart(2, '0')}
          </span>
          <span className="font-medium text-white line-clamp-2 sm:truncate leading-snug">{activePt.title}</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-white/75 shrink-0">
          {activePt.route && (
            <span className="inline-flex items-center gap-1">
              <Compass className="h-3 w-3 text-[#D6A24C]" />
              {activePt.route}
            </span>
          )}
          {activePt.altitude && (
            <span className="text-[#D6A24C] font-semibold">{activePt.altitude}</span>
          )}
        </div>
      </div>
    </div>
  );
}
