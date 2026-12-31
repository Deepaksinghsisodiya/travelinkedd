import React, { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { Eye } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/data-display/DataTable';
import { ATMButton } from '@/components/atoms/ATMButton';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { ATMSelectField } from '@/components/atoms/ATMSelectField';
import { ATMDrawer } from '@/components/atoms/ATMDrawer';
import { useGetAuditLogsQuery } from '@/redux/services/cmsOperationsSystemApi';
import type { AuditLogDto } from '@/types/cmsOperationsSystem';

const formatJson = (raw?: string | null) => {
  if (!raw) return '—';
  try {
    return JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    return raw;
  }
};

export const AuditLogsPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [moduleFilter, setModuleFilter] = useState('');
  const [inspecting, setInspecting] = useState<AuditLogDto | null>(null);
  const { data, isLoading, isFetching } = useGetAuditLogsQuery({ page, pageSize: 30, module: moduleFilter || undefined });

  const columns = useMemo<ColumnDef<AuditLogDto, unknown>[]>(
    () => [
      {
        header: 'Timestamp (UTC)',
        cell: ({ row }) => (
          <span className="text-xs text-muted tabular-nums">
            {new Date(row.original.createdAtUtc).toLocaleString()}
          </span>
        ),
      },
      {
        header: 'Module',
        cell: ({ row }) => <ATMBadge variant="primary">{row.original.module}</ATMBadge>,
      },
      {
        header: 'Action',
        cell: ({ row }) => <span className="font-medium text-ink text-xs">{row.original.action}</span>,
      },
      {
        header: 'Entity',
        cell: ({ row }) => (
          <span className="text-xs text-muted font-mono">
            {row.original.entityName || '—'} {row.original.entityId ? `(${row.original.entityId.slice(0, 8)}...)` : ''}
          </span>
        ),
      },
      {
        header: 'Snapshot',
        cell: ({ row }) => (
          <ATMButton variant="outline" size="sm" onClick={() => setInspecting(row.original)}>
            <Eye className="h-3.5 w-3.5 mr-1" />
            Payload
          </ATMButton>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        subtitle="Tamper-resistant chronological trail of logins, role changes, bookings, payments, refunds, and settings updates."
        breadcrumbs={[{ label: 'Governance' }, { label: 'Audit Logs' }]}
      />

      <div className="w-56">
        <ATMSelectField
          value={moduleFilter}
          onChange={(e) => {
            setModuleFilter(e.target.value);
            setPage(1);
          }}
          options={[
            { value: '', label: 'All Modules' },
            { value: 'Auth', label: 'Auth' },
            { value: 'Users', label: 'Users' },
            { value: 'Roles', label: 'Roles' },
            { value: 'Bookings', label: 'Bookings' },
            { value: 'Finance', label: 'Finance' },
            { value: 'Documents', label: 'Documents' },
            { value: 'CMS', label: 'CMS' },
            { value: 'CRM', label: 'CRM' },
            { value: 'Settings', label: 'Settings' },
          ]}
        />
      </div>

      <DataTable
        data={data?.data ?? []}
        columns={columns}
        isLoading={isLoading || (isFetching && (data?.data?.length ?? 0) === 0)}
        page={data?.meta?.page ?? 1}
        totalPages={data?.meta?.totalPages ?? 1}
        totalCount={data?.meta?.totalCount}
        onPageChange={setPage}
      />

      <ATMDrawer
        open={Boolean(inspecting)}
        onClose={() => setInspecting(null)}
        title={`Audit Event — ${inspecting?.action ?? ''}`}
        subtitle={inspecting ? `${inspecting.module} • ${new Date(inspecting.createdAtUtc).toLocaleString()}` : undefined}
        size="lg"
      >
        {inspecting && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl border border-line bg-ivory/60 space-y-1.5">
              <p><span className="text-muted">Module:</span> <strong className="text-ink">{inspecting.module}</strong></p>
              <p><span className="text-muted">Entity:</span> <strong className="text-ink">{inspecting.entityName || '—'}</strong> <span className="font-mono">({inspecting.entityId || '—'})</span></p>
              <p><span className="text-muted">Correlation ID:</span> <span className="font-mono">{inspecting.correlationId || '—'}</span></p>
              <p><span className="text-muted">IP Address:</span> <span className="font-mono">{inspecting.ipAddress || '—'}</span></p>
            </div>
            <div>
              <p className="font-semibold text-danger mb-1.5 uppercase tracking-wider text-[11px]">Before Snapshot</p>
              <pre className="p-3.5 rounded-xl bg-danger/[0.04] border border-danger/20 overflow-x-auto font-mono text-[11px]">{formatJson(inspecting.beforeValuesJson)}</pre>
            </div>
            <div>
              <p className="font-semibold text-success mb-1.5 uppercase tracking-wider text-[11px]">After Snapshot</p>
              <pre className="p-3.5 rounded-xl bg-success/[0.04] border border-success/20 overflow-x-auto font-mono text-[11px]">{formatJson(inspecting.afterValuesJson)}</pre>
            </div>
          </div>
        )}
      </ATMDrawer>
    </div>
  );
};
