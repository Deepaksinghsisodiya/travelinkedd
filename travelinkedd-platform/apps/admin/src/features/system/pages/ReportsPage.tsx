import React, { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { Download, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/data-display/DataTable';
import { ATMButton } from '@/components/atoms/ATMButton';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { ATMTextarea } from '@/components/atoms/ATMTextarea';
import { useAppSelector } from '@/redux/hooks';
import { extractApiError } from '@/utils/apiError';
import {
  useCommitCustomerImportMutation,
  useGetReportQuery,
  usePreviewCustomerImportMutation,
} from '@/redux/services/cmsOperationsSystemApi';
import type { CustomerImportPreviewRow, ReportRowDto } from '@/types/cmsOperationsSystem';

export const ReportsPage: React.FC = () => {
  const [reportType, setReportType] = useState('booking-performance');
  const [csvText, setCsvText] = useState('FullName,Email,Phone,Country\n');
  const [previewRows, setPreviewRows] = useState<CustomerImportPreviewRow[]>([]);

  const accessToken = useAppSelector((s) => s.auth.accessToken);
  const { data, isLoading, isFetching } = useGetReportQuery(reportType);
  const [previewImport, { isLoading: previewing }] = usePreviewCustomerImportMutation();
  const [commitImport, { isLoading: committing }] = useCommitCustomerImportMutation();

  const handleDownload = async (format: 'csv' | 'xls' | 'pdf') => {
    const base = import.meta.env.VITE_API_BASE_URL || '/api/v1';
    const resp = await fetch(`${base}/reports/${reportType}/export?format=${format}`, {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    });
    if (!resp.ok) {
      toast.error('Export failed.');
      return;
    }
    const blob = await resp.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `travelinkedd-${reportType}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const columns = useMemo<ColumnDef<ReportRowDto, unknown>[]>(
    () => [
      { header: 'Item', accessorKey: 'label' },
      { header: 'Metric A', accessorKey: 'metricA' },
      { header: 'Metric B', accessorKey: 'metricB' },
      { header: 'Metric C', accessorKey: 'metricC' },
    ],
    []
  );

  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <PageHeader
          title="Reports, Analytics & Bulk Import"
          subtitle="Generate consistent backend operational/financial exports (CSV, Excel, PDF) and validate bulk customer CSV imports."
          actions={
            <div className="flex flex-wrap gap-2">
              <ATMButton variant="outline" size="sm" leftIcon={<Download className="h-3.5 w-3.5" />} onClick={() => handleDownload('csv')}>
                CSV
              </ATMButton>
              <ATMButton variant="outline" size="sm" leftIcon={<Download className="h-3.5 w-3.5" />} onClick={() => handleDownload('xls')}>
                Excel
              </ATMButton>
              <ATMButton variant="outline" size="sm" leftIcon={<Download className="h-3.5 w-3.5" />} onClick={() => handleDownload('pdf')}>
                PDF
              </ATMButton>
            </div>
          }
        />

        <div className="flex flex-wrap gap-1.5 bg-surface border border-line rounded-xl p-1.5 w-fit">
          {[
            { value: 'booking-performance', label: 'Booking Performance' },
            { value: 'departure-occupancy', label: 'Departure Occupancy' },
            { value: 'enquiry-conversion', label: 'Enquiry Conversion' },
            { value: 'refunds', label: 'Refunds Ledger' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setReportType(opt.value)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                reportType === opt.value
                  ? 'bg-primary text-white shadow-2xs'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <DataTable data={data?.data ?? []} columns={columns} isLoading={isLoading || isFetching} />
      </div>

      <div className="saas-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Upload className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-ink">Customer CSV Import (With Duplicate Preview)</h3>
        </div>
        <ATMTextarea rows={4} value={csvText} onChange={(e) => setCsvText(e.target.value)} />
        <div className="flex gap-2">
          <ATMButton
            variant="secondary"
            isLoading={previewing}
            onClick={async () => {
              try {
                const res = await previewImport(csvText).unwrap();
                setPreviewRows(res.data);
              } catch (err) {
                toast.error(extractApiError(err).message);
              }
            }}
          >
            Preview & Validate Rows
          </ATMButton>
          {previewRows.some((r) => r.isValid) && (
            <ATMButton
              isLoading={committing}
              onClick={async () => {
                try {
                  const res = await commitImport(csvText).unwrap();
                  toast.success(`${res.data.importedCount} valid customers imported.`);
                  setPreviewRows([]);
                } catch (err) {
                  toast.error(extractApiError(err).message);
                }
              }}
            >
              Commit Valid Rows
            </ATMButton>
          )}
        </div>

        {previewRows.length > 0 && (
          <div className="space-y-1.5 text-xs">
            {previewRows.map((r) => (
              <div key={r.rowNumber} className="p-2 rounded-lg border border-line flex justify-between">
                <span>Row {r.rowNumber}: {r.fullName} ({r.email})</span>
                <ATMBadge variant={r.isValid ? 'success' : 'danger'}>
                  {r.isValid ? 'Valid' : r.error}
                </ATMBadge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
