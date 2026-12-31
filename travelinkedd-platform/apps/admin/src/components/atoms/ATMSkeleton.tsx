import React from 'react';
import { cn } from '@/utils/cn';

export const ATMSkeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div aria-hidden="true" className={cn('atm-shimmer rounded-lg', className)} />
);

export const TableSkeleton: React.FC<{
  columns?: number;
  rows?: number;
  showFooter?: boolean;
  className?: string;
}> = ({ columns = 5, rows = 6, showFooter = true, className }) => {
  const safeCols = Math.max(2, columns);
  const colWidths = ['w-28', 'w-20', 'w-24', 'w-16', 'w-20', 'w-24', 'w-14'];

  return (
    <div
      aria-hidden="true"
      aria-busy="true"
      className={cn('saas-card overflow-hidden', className)}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-line bg-ivory">
              {Array.from({ length: safeCols }).map((_, cIdx) => (
                <th key={cIdx} className="px-4 py-3 whitespace-nowrap">
                  <ATMSkeleton
                    className={cn(
                      'h-3 rounded',
                      cIdx === safeCols - 1 ? 'w-12 ml-auto' : colWidths[cIdx % colWidths.length]
                    )}
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {Array.from({ length: rows }).map((_, rIdx) => (
              <tr key={rIdx}>
                {Array.from({ length: safeCols }).map((_, cIdx) => (
                  <td key={cIdx} className="px-4 py-3.5 align-middle">
                    {cIdx === 0 ? (
                      <div className="space-y-1.5 max-w-[220px]">
                        <ATMSkeleton
                          className={cn(
                            'h-3.5 rounded',
                            rIdx % 2 === 0 ? 'w-4/5' : 'w-3/5'
                          )}
                        />
                        <ATMSkeleton
                          className={cn(
                            'h-2.5 rounded',
                            rIdx % 3 === 0 ? 'w-1/2' : 'w-2/3'
                          )}
                        />
                      </div>
                    ) : cIdx === safeCols - 1 ? (
                      <div className="flex items-center justify-end gap-1.5">
                        <ATMSkeleton className="h-7 w-7 rounded-md" />
                        <ATMSkeleton className="h-7 w-7 rounded-md" />
                      </div>
                    ) : cIdx % 3 === 2 ? (
                      <ATMSkeleton className="h-5 w-20 rounded-full" />
                    ) : (
                      <ATMSkeleton
                        className={cn(
                          'h-3.5 rounded',
                          (rIdx + cIdx) % 2 === 0 ? 'w-24' : 'w-16'
                        )}
                      />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showFooter && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-ivory/40 border-t border-line">
          <ATMSkeleton className="h-3.5 w-44 rounded" />
          <div className="flex items-center gap-1.5">
            <ATMSkeleton className="h-8 w-16 rounded-md" />
            <ATMSkeleton className="h-8 w-16 rounded-md" />
          </div>
        </div>
      )}
    </div>
  );
};

export const KpiCardsSkeleton: React.FC<{
  count?: number;
  columnsClass?: string;
  className?: string;
}> = ({
  count = 4,
  columnsClass = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  className,
}) => (
  <div
    aria-hidden="true"
    className={cn('grid gap-4', columnsClass, className)}
  >
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="saas-card relative overflow-hidden p-5 flex flex-col justify-between gap-3"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-line/70" />
        <div className="flex items-center justify-between gap-2">
          <ATMSkeleton className="h-3 w-24 rounded" />
          <ATMSkeleton className="h-9 w-9 rounded-xl shrink-0" />
        </div>
        <ATMSkeleton className="h-8 w-20 rounded-md" />
        <div className="flex items-center gap-2">
          <ATMSkeleton className="h-5 w-20 rounded-full" />
          <ATMSkeleton className="h-3 w-16 rounded" />
        </div>
      </div>
    ))}
  </div>
);

export const CardGridSkeleton: React.FC<{
  count?: number;
  columnsClass?: string;
  showMedia?: boolean;
  compact?: boolean;
  className?: string;
}> = ({
  count = 6,
  columnsClass = 'grid sm:grid-cols-2 lg:grid-cols-3 gap-4',
  showMedia = true,
  compact = false,
  className,
}) => (
  <div aria-hidden="true" className={cn(columnsClass, className)}>
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className={cn(
          'rounded-xl border border-line bg-surface overflow-hidden',
          compact ? 'p-0' : 'saas-card p-4 space-y-2.5'
        )}
      >
        {showMedia && (
          <ATMSkeleton
            className={cn(
              'w-full',
              compact ? 'aspect-[16/10] rounded-none' : 'aspect-[16/9] rounded-xl'
            )}
          />
        )}
        {compact ? (
          <div className="p-2.5 space-y-1.5">
            <ATMSkeleton className="h-3 w-3/4 rounded" />
            <ATMSkeleton className="h-2.5 w-1/2 rounded" />
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <ATMSkeleton className="h-8 w-8 rounded-lg shrink-0" />
                <ATMSkeleton className="h-3.5 w-3/5 rounded" />
              </div>
              <ATMSkeleton className="h-5 w-16 rounded-full shrink-0" />
            </div>
            <ATMSkeleton className="h-3 w-1/2 rounded" />
            <ATMSkeleton className="h-6 w-full rounded-md" />
            <div className="flex items-center justify-between pt-2 border-t border-line/70">
              <div className="flex items-center gap-1.5">
                <ATMSkeleton className="h-8 w-20 rounded-md" />
                <ATMSkeleton className="h-8 w-16 rounded-md" />
              </div>
              <ATMSkeleton className="h-8 w-8 rounded-md" />
            </div>
          </>
        )}
      </div>
    ))}
  </div>
);

export const ListRowsSkeleton: React.FC<{
  rows?: number;
  compact?: boolean;
  framed?: boolean;
  className?: string;
}> = ({ rows = 4, compact = false, framed = true, className }) => (
  <div
    aria-hidden="true"
    className={cn(compact ? 'space-y-2' : 'space-y-3', className)}
  >
    {Array.from({ length: rows }).map((_, idx) => (
      <div
        key={idx}
        className={cn(
          'flex items-center justify-between gap-3',
          framed
            ? compact
              ? 'rounded-xl border border-line bg-surface p-3'
              : 'saas-card p-4'
            : compact
              ? 'rounded-lg border border-line/70 bg-ivory/40 p-2.5'
              : 'rounded-xl border border-line/70 bg-ivory/40 p-3.5'
        )}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <ATMSkeleton
            className={cn(
              'shrink-0',
              compact ? 'h-7 w-7 rounded-lg' : 'h-9 w-9 rounded-xl'
            )}
          />
          <div className="space-y-1.5 min-w-0 flex-1">
            <ATMSkeleton
              className={cn(
                compact ? 'h-3 rounded' : 'h-3.5 rounded',
                idx % 2 === 0 ? 'w-2/5 max-w-[220px]' : 'w-3/5 max-w-[260px]'
              )}
            />
            <ATMSkeleton
              className={cn(
                'h-2.5 rounded',
                idx % 3 === 0 ? 'w-3/5 max-w-[300px]' : 'w-1/2 max-w-[240px]'
              )}
            />
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <ATMSkeleton className={cn('rounded-full', compact ? 'h-5 w-14' : 'h-5 w-20')} />
          {!compact && <ATMSkeleton className="h-8 w-8 rounded-md" />}
        </div>
      </div>
    ))}
  </div>
);

export const SettingsPanelSkeleton: React.FC<{
  cards?: number;
  className?: string;
}> = ({ cards = 3, className }) => (
  <div aria-hidden="true" className={cn('space-y-5', className)}>
    <div className="saas-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
      <div className="space-y-1.5 flex-1 min-w-[200px]">
        <ATMSkeleton className="h-4 w-56 rounded" />
        <ATMSkeleton className="h-3 w-full max-w-md rounded" />
      </div>
      <ATMSkeleton className="h-9 w-36 rounded-lg shrink-0" />
    </div>

    {Array.from({ length: cards }).map((_, idx) => (
      <div key={idx} className="saas-card p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ATMSkeleton className="h-4 w-4 rounded" />
            <ATMSkeleton className="h-4 w-44 rounded" />
          </div>
          <ATMSkeleton className="h-5 w-16 rounded-full" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <ATMSkeleton className="h-14 w-full rounded-xl" />
          <ATMSkeleton className="h-14 w-full rounded-xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {Array.from({ length: idx === 0 ? 4 : 2 }).map((__, fIdx) => (
            <div key={fIdx} className="space-y-1.5">
              <ATMSkeleton className="h-3 w-28 rounded" />
              <ATMSkeleton className="h-10 w-full rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

export const CalendarSkeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div aria-hidden="true" className={cn('saas-card p-5 space-y-4', className)}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <ATMSkeleton className="h-8 w-8 rounded-md" />
        <ATMSkeleton className="h-8 w-8 rounded-md" />
        <ATMSkeleton className="h-8 w-16 rounded-md" />
      </div>
      <ATMSkeleton className="h-5 w-36 rounded" />
      <div className="flex items-center gap-1.5">
        <ATMSkeleton className="h-8 w-16 rounded-md" />
        <ATMSkeleton className="h-8 w-16 rounded-md" />
      </div>
    </div>

    <div className="grid grid-cols-7 gap-px bg-line rounded-lg overflow-hidden border border-line">
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={`h-${i}`} className="bg-ivory p-2 flex justify-center">
          <ATMSkeleton className="h-3 w-8 rounded" />
        </div>
      ))}
      {Array.from({ length: 35 }).map((_, i) => (
        <div key={`d-${i}`} className="bg-surface p-2 min-h-[76px] space-y-1.5">
          <ATMSkeleton className="h-3 w-5 rounded" />
          {i % 5 === 1 && <ATMSkeleton className="h-4 w-full rounded" />}
          {i % 7 === 4 && <ATMSkeleton className="h-4 w-4/5 rounded" />}
        </div>
      ))}
    </div>
  </div>
);

export const DashboardSkeleton: React.FC = () => (
  <div aria-hidden="true" className="space-y-5">
    <KpiCardsSkeleton count={4} />

    {/* Attention Inbox */}
    <div className="saas-card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <ATMSkeleton className="h-3.5 w-48 rounded" />
        <ATMSkeleton className="h-3 w-20 rounded" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <ATMSkeleton className="h-11 w-full rounded-xl" />
        <ATMSkeleton className="h-11 w-full rounded-xl" />
      </div>
    </div>

    {/* 6-Tile Launchpad */}
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div key={idx} className="saas-card p-3.5 flex items-center gap-3">
          <ATMSkeleton className="h-9 w-9 rounded-xl shrink-0" />
          <div className="space-y-1.5 flex-1 min-w-0">
            <ATMSkeleton className="h-3 w-4/5 rounded" />
            <ATMSkeleton className="h-2.5 w-3/5 rounded" />
          </div>
        </div>
      ))}
    </div>

    {/* Analytics Row */}
    <div className="grid lg:grid-cols-3 gap-5">
      <div className="lg:col-span-2 saas-card p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <ATMSkeleton className="h-4 w-44 rounded" />
          <ATMSkeleton className="h-7 w-40 rounded-md" />
        </div>
        <ATMSkeleton className="h-60 w-full rounded-xl" />
      </div>
      <div className="saas-card p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <ATMSkeleton className="h-4 w-32 rounded" />
          <ATMSkeleton className="h-3 w-16 rounded" />
        </div>
        <div className="space-y-3.5">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="flex justify-between gap-2">
                <ATMSkeleton className="h-3 w-3/5 rounded" />
                <ATMSkeleton className="h-3 w-8 rounded" />
              </div>
              <ATMSkeleton className="h-2 w-full rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* Bottom Feeds */}
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {Array.from({ length: 3 }).map((_, idx) => (
        <div key={idx} className="saas-card p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <ATMSkeleton className="h-4 w-36 rounded" />
            <ATMSkeleton className="h-3 w-16 rounded" />
          </div>
          <ListRowsSkeleton rows={3} compact framed={false} />
        </div>
      ))}
    </div>
  </div>
);
