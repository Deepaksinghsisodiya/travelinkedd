import React from 'react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/PageHeader';
import { ATMButton } from '@/components/atoms/ATMButton';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { DataTable } from '@/components/data-display/DataTable';
import { useGetMySessionsQuery, useRevokeSessionMutation } from '@/redux/services/authApi';
import type { UserSession } from '@/types/auth';
import type { ColumnDef } from '@tanstack/react-table';

export const SessionsPage: React.FC = () => {
  const { data, isLoading } = useGetMySessionsQuery();
  const [revokeSession] = useRevokeSessionMutation();

  const columns: ColumnDef<UserSession, unknown>[] = [
    { accessorKey: 'ipAddress', header: 'IP Address', cell: ({ row }) => row.original.ipAddress || 'Unknown' },
    {
      accessorKey: 'userAgent',
      header: 'Device / Browser',
      cell: ({ row }) => (
        <span className="text-xs text-muted line-clamp-1 max-w-xs">{row.original.userAgent || '—'}</span>
      ),
    },
    {
      accessorKey: 'lastActivityAtUtc',
      header: 'Last Active',
      cell: ({ row }) => format(new Date(row.original.lastActivityAtUtc), 'dd MMM yyyy, HH:mm'),
    },
    {
      accessorKey: 'isRevoked',
      header: 'Status',
      cell: ({ row }) => (
        <ATMBadge variant={row.original.isRevoked ? 'danger' : 'success'}>
          {row.original.isRevoked ? 'Revoked' : 'Active'}
        </ATMBadge>
      ),
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) =>
        !row.original.isRevoked && (
          <ATMButton
            variant="outline"
            size="sm"
            onClick={async () => {
              await revokeSession(row.original.id).unwrap();
              toast.success('Session revoked');
            }}
          >
            Revoke
          </ATMButton>
        ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Active Sessions"
        subtitle="Manage signed-in devices and revoke suspicious sessions."
        breadcrumbs={[{ label: 'Account' }, { label: 'Sessions' }]}
      />
      <DataTable data={data?.data ?? []} columns={columns} isLoading={isLoading} />
    </div>
  );
};
