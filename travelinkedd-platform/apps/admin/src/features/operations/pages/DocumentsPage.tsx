import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, ExternalLink, FileCheck2, ShieldAlert, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/PageHeader';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { ATMButton } from '@/components/atoms/ATMButton';
import { ATMSelectField } from '@/components/atoms/ATMSelectField';
import { ATMInput } from '@/components/atoms/ATMInput';
import { ListRowsSkeleton } from '@/components/atoms/ATMSkeleton';
import { PermissionGuard } from '@/app/guards/RouteGuards';
import { PERMISSIONS } from '@/constants/permissions';
import { extractApiError } from '@/utils/apiError';
import { resolveSignedAssetUrl } from '@/utils/fileDownload';
import { useGetBookingsQuery } from '@/redux/services/bookingFinanceApi';
import {
  useGetBookingDocumentsQuery,
  useGetDocumentSignedUrlMutation,
  useUploadBookingDocumentMutation,
  useVerifyBookingDocumentMutation,
} from '@/redux/services/cmsOperationsSystemApi';

const VERIFY_LABELS = ['Pending', 'Verified', 'Rejected', 'Expired'] as const;

export const DocumentsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { data: bookingsRes, isLoading: bookingsLoading } = useGetBookingsQuery({ page: 1, pageSize: 100 });
  const bookings = bookingsRes?.data ?? [];
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const activeBookingId = selectedBookingId || searchParams.get('bookingId') || bookings[0]?.id || '';

  const [docType, setDocType] = useState('Passport');
  const [remarksMap, setRemarksMap] = useState<Record<string, string>>({});

  const {
    data: docsRes,
    isLoading: docsLoading,
    isFetching: docsFetching,
  } = useGetBookingDocumentsQuery(activeBookingId, { skip: !activeBookingId });
  const [uploadDoc, { isLoading: uploading }] = useUploadBookingDocumentMutation();
  const [verifyDoc] = useVerifyBookingDocumentMutation();
  const [getSignedUrl] = useGetDocumentSignedUrlMutation();

  const docs = docsRes?.data ?? [];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeBookingId) return;
    const fd = new FormData();
    fd.append('bookingId', activeBookingId);
    fd.append('documentType', docType);
    fd.append('file', file);
    try {
      await uploadDoc(fd).unwrap();
      toast.success('Private document encrypted & stored in private vault.');
      e.target.value = '';
    } catch (err) {
      toast.error(extractApiError(err).message);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Document Vault"
        subtitle="Private object storage with time-limited signed URLs and passport/permit verification."
        breadcrumbs={[{ label: 'CRM & Bookings' }, { label: 'Documents' }]}
        badge={
          docs.length > 0 ? (
            <ATMBadge variant="primary">{docs.length} File(s)</ATMBadge>
          ) : undefined
        }
      />

      <div className="saas-card p-5 grid sm:grid-cols-3 gap-4 items-end">
        <ATMSelectField
          label="Select Booking"
          value={activeBookingId}
          onChange={(e) => setSelectedBookingId(e.target.value)}
          options={bookings.map((b) => ({ value: b.id, label: `${b.bookingReference} — ${b.customerName}` }))}
        />
        <ATMSelectField
          label="Document Type"
          value={docType}
          onChange={(e) => setDocType(e.target.value)}
          options={[
            { value: 'Passport', label: 'Passport' },
            { value: 'DrivingLicence', label: 'Driving Licence' },
            { value: 'Visa', label: 'Visa / Permit' },
            { value: 'Insurance', label: 'Travel Insurance' },
            { value: 'Waiver', label: 'Signed Expedition Waiver' },
          ]}
        />
        <label className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-primary text-white text-sm font-medium cursor-pointer hover:bg-primary-deep shadow-xs transition-colors">
          <Upload className="h-4 w-4" />
          <span>{uploading ? 'Uploading...' : 'Upload Private Doc'}</span>
          <input type="file" className="hidden" onChange={handleFileChange} disabled={!activeBookingId || uploading} />
        </label>
      </div>

      <div className="space-y-3">
        {bookingsLoading || (activeBookingId && (docsLoading || docsFetching)) ? (
          <ListRowsSkeleton rows={4} />
        ) : docs.length === 0 ? (
          <div className="saas-card p-8 text-center space-y-2">
            <FileCheck2 className="h-7 w-7 text-primary mx-auto" />
            <p className="text-sm font-medium text-ink">No documents uploaded yet for this booking.</p>
            <p className="text-xs text-muted">Upload participant passports, driving licences, or signed waivers above.</p>
          </div>
        ) : (
          docs.map((doc) => {
            const currentRemarks = remarksMap[doc.id] ?? '';
            return (
              <div
                key={doc.id}
                className="saas-card p-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    {doc.verificationStatus === 2 ? (
                      <ShieldAlert className="h-4 w-4 text-danger" />
                    ) : (
                      <FileCheck2 className="h-4 w-4" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {doc.documentType} — <span className="font-normal text-muted">{doc.fileName}</span>
                    </p>
                    <p className="text-xs text-muted mt-0.5">
                      Uploaded {new Date(doc.createdAtUtc).toLocaleDateString()}
                      {doc.adminRemarks ? ` • Remarks: ${doc.adminRemarks}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <ATMBadge
                    dot
                    variant={
                      doc.verificationStatus === 1
                        ? 'success'
                        : doc.verificationStatus === 2
                          ? 'danger'
                          : 'warning'
                    }
                  >
                    {VERIFY_LABELS[doc.verificationStatus]}
                  </ATMBadge>
                  <PermissionGuard permission={PERMISSIONS.DOCUMENTS_VERIFY}>
                    <ATMButton
                      size="sm"
                      variant="outline"
                      leftIcon={<ExternalLink className="h-3.5 w-3.5" />}
                      onClick={async () => {
                        try {
                          const res = await getSignedUrl(doc.id).unwrap();
                          window.open(resolveSignedAssetUrl(res.data.signedUrl), '_blank', 'noopener,noreferrer');
                        } catch (err) {
                          toast.error(extractApiError(err).message);
                        }
                      }}
                    >
                      Signed Link
                    </ATMButton>
                    <div className="w-40">
                      <ATMInput
                        placeholder="Remarks..."
                        value={currentRemarks}
                        onChange={(e) =>
                          setRemarksMap((prev) => ({ ...prev, [doc.id]: e.target.value }))
                        }
                        className="h-8 text-xs"
                      />
                    </div>
                    <ATMButton
                      size="sm"
                      title="Approve Document"
                      onClick={async () => {
                        try {
                          await verifyDoc({
                            documentId: doc.id,
                            verificationStatus: 1,
                            adminRemarks: currentRemarks || 'Verified',
                          }).unwrap();
                          toast.success('Document verified.');
                        } catch (err) {
                          toast.error(extractApiError(err).message);
                        }
                      }}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </ATMButton>
                    <ATMButton
                      size="sm"
                      variant="danger"
                      title="Reject Document"
                      onClick={async () => {
                        try {
                          await verifyDoc({
                            documentId: doc.id,
                            verificationStatus: 2,
                            adminRemarks: currentRemarks || 'Needs clearer scan',
                          }).unwrap();
                          toast.success('Document rejected.');
                        } catch (err) {
                          toast.error(extractApiError(err).message);
                        }
                      }}
                    >
                      <X className="h-3.5 w-3.5" />
                    </ATMButton>
                  </PermissionGuard>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
