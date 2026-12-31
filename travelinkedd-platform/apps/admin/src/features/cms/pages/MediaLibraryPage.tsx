import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Copy, ExternalLink, Eye, FileImage, Trash2, UploadCloud } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/PageHeader';
import { ATMButton } from '@/components/atoms/ATMButton';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { ATMModal } from '@/components/atoms/ATMModal';
import { ATMSelectField } from '@/components/atoms/ATMSelectField';
import { ATMTextField } from '@/components/atoms/ATMTextField';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { EmptyState } from '@/components/feedback/EmptyState';
import { CardGridSkeleton } from '@/components/atoms/ATMSkeleton';
import { extractApiError } from '@/utils/apiError';
import { resolvePublicAssetPreviewUrl } from '@/utils/websiteSync';
import { resolveSignedAssetUrl } from '@/utils/fileDownload';
import {
  useDeleteMediaFileMutation,
  useGetMediaFilesQuery,
  useGetMediaSignedUrlMutation,
  useUploadMediaFileMutation,
} from '@/redux/services/cmsOperationsSystemApi';
import type { MediaFileDto } from '@/types/cmsOperationsSystem';

export const MediaLibraryPage: React.FC = () => {
  const [categoryFilter, setCategoryFilter] = useState('');
  const [uploadCategory, setUploadCategory] = useState('expedition');
  const [altText, setAltText] = useState('');
  const [deleting, setDeleting] = useState<MediaFileDto | null>(null);
  const [previewAsset, setPreviewAsset] = useState<{
    fileName: string;
    contentType: string;
    altText?: string | null;
    signedUrl: string;
    expiresAtUtc: string;
  } | null>(null);

  const { data, isLoading, isFetching } = useGetMediaFilesQuery({ category: categoryFilter || undefined });
  const [uploadMedia, { isLoading: uploading }] = useUploadMediaFileMutation();
  const [getSignedUrl] = useGetMediaSignedUrlMutation();
  const [deleteMedia, { isLoading: isDeleting }] = useDeleteMediaFileMutation();

  const onDrop = useCallback(
    async (accepted: File[]) => {
      for (const file of accepted) {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('category', uploadCategory);
        fd.append('altText', altText || file.name);
        try {
          const res = await uploadMedia(fd).unwrap();
          if (res.data.isDuplicate) {
            toast.info(`Duplicate detected (SHA-256 match) — reused ${res.data.file.fileName}`);
          } else {
            toast.success(`Uploaded ${res.data.file.fileName}`);
          }
        } catch (err) {
          toast.error(extractApiError(err).message);
        }
      }
    },
    [altText, uploadCategory, uploadMedia]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });
  const files = data?.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Media Library"
        subtitle="Centralized asset storage with SHA-256 duplicate protection and object-storage references."
        breadcrumbs={[{ label: 'Operations & Content' }, { label: 'Media Library' }]}
        badge={<ATMBadge variant="primary">{files.length} Assets</ATMBadge>}
      />

      <div className="saas-card p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <ATMSelectField
            label="Target Folder / Category"
            value={uploadCategory}
            onChange={(e) => setUploadCategory(e.target.value)}
            options={[
              { value: 'expedition', label: 'Expeditions' },
              { value: 'destination', label: 'Destinations' },
              { value: 'hero', label: 'Hero Banners' },
              { value: 'journal', label: 'Journal & Stories' },
            ]}
          />
          <ATMTextField label="Default Alt Text" value={altText} onChange={(e) => setAltText(e.target.value)} placeholder="High-altitude pass landscape..." />
        </div>

        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-6 sm:p-8 text-center cursor-pointer transition-colors ${
            isDragActive ? 'border-primary bg-primary/5' : 'border-line hover:border-primary/60 bg-ivory/40'
          }`}
        >
          <input {...getInputProps()} />
          <UploadCloud className="h-8 w-8 mx-auto text-primary mb-2" />
          <p className="text-sm font-medium text-ink">
            {uploading ? 'Uploading to object storage...' : 'Drag & drop expedition images, PDFs, or videos here (max 15 MB)'}
          </p>
        </div>
      </div>

      <div className="flex justify-end">
        <div className="w-56">
          <ATMSelectField
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            options={[
              { value: '', label: 'All Categories' },
              { value: 'expedition', label: 'Expeditions' },
              { value: 'destination', label: 'Destinations' },
              { value: 'hero', label: 'Hero Banners' },
              { value: 'journal', label: 'Journal & Stories' },
            ]}
          />
        </div>
      </div>

      {isLoading || (isFetching && files.length === 0) ? (
        <CardGridSkeleton count={6} showMedia />
      ) : files.length === 0 ? (
        <EmptyState
          title="No media assets yet"
          description="Drop expedition photographs, PDF itineraries, or hero banners above to store them with SHA-256 deduplication."
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {files.map((m) => (
              <div key={m.id} className="saas-card saas-card-hover p-4 space-y-2.5">
                {m.contentType.startsWith('image/') && m.publicUrl && (
                  <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-ivory border border-line">
                    <img
                      src={resolvePublicAssetPreviewUrl(m.publicUrl)}
                      alt={m.altText || m.fileName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <FileImage className="h-4 w-4" />
                    </div>
                    <p className="text-sm font-semibold text-ink truncate">{m.fileName}</p>
                  </div>
                  <ATMBadge>{m.category || 'general'}</ATMBadge>
                </div>
                <p className="text-xs text-muted tabular-nums">
                  {(m.sizeBytes / 1024).toFixed(1)} KB • {m.contentType}
                </p>
                {m.publicUrl && (
                  <p className="text-[11px] font-mono text-primary truncate bg-ivory/70 px-2 py-1 rounded-md border border-line/60">
                    {m.publicUrl}
                  </p>
                )}
                <div className="flex items-center justify-between pt-2 border-t border-line/70">
                  <div className="flex items-center gap-1.5">
                    <ATMButton
                      size="sm"
                      variant="outline"
                      leftIcon={<Eye className="h-3.5 w-3.5" />}
                      onClick={async () => {
                        if (m.publicUrl) {
                          setPreviewAsset({
                            fileName: m.fileName,
                            contentType: m.contentType,
                            altText: m.altText,
                            signedUrl: resolvePublicAssetPreviewUrl(m.publicUrl),
                            expiresAtUtc: new Date(Date.now() + 86400000).toISOString(),
                          });
                          return;
                        }
                        try {
                          const res = await getSignedUrl(m.id).unwrap();
                          setPreviewAsset({
                            fileName: m.fileName,
                            contentType: m.contentType,
                            altText: m.altText,
                            signedUrl: resolveSignedAssetUrl(res.data.signedUrl),
                            expiresAtUtc: res.data.expiresAtUtc,
                          });
                        } catch (err) {
                          toast.error(extractApiError(err).message);
                        }
                      }}
                    >
                      Preview
                    </ATMButton>
                    <ATMButton
                      size="sm"
                      variant="ghost"
                      leftIcon={<Copy className="h-3.5 w-3.5" />}
                      onClick={async () => {
                        if (m.publicUrl) {
                          await navigator.clipboard?.writeText(m.publicUrl);
                          toast.success('Public website URL copied for use in Studio/Expeditions.');
                          return;
                        }
                        try {
                          const res = await getSignedUrl(m.id).unwrap();
                          await navigator.clipboard?.writeText(res.data.signedUrl);
                          toast.success('Signed download URL copied (15m expiry).');
                        } catch (err) {
                          toast.error(extractApiError(err).message);
                        }
                      }}
                    >
                      {m.publicUrl ? 'Copy URL' : 'Copy'}
                    </ATMButton>
                  </div>
                  <ATMButton
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeleting(m)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-danger" />
                  </ATMButton>
                </div>
              </div>
            ))}
        </div>
      )}

      <ATMModal
        open={Boolean(previewAsset)}
        onClose={() => setPreviewAsset(null)}
        title={previewAsset?.fileName ?? 'Media Preview'}
        subtitle={
          previewAsset
            ? `Signed URL expires ${new Date(previewAsset.expiresAtUtc).toLocaleTimeString()}`
            : undefined
        }
        size="lg"
      >
        {previewAsset && (
          <div className="space-y-4">
            {previewAsset.contentType.startsWith('image/') ? (
              <div className="rounded-xl overflow-hidden border border-line bg-ivory/40 flex items-center justify-center max-h-[65vh]">
                <img
                  src={previewAsset.signedUrl}
                  alt={previewAsset.altText || previewAsset.fileName}
                  className="max-h-[65vh] w-auto object-contain"
                />
              </div>
            ) : (
              <div className="p-6 rounded-xl border border-line bg-ivory/40 text-sm text-muted text-center">
                Inline preview is supported for image assets ({previewAsset.contentType}).
              </div>
            )}
            <div className="flex justify-end gap-2">
              <a
                href={previewAsset.signedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-primary text-white hover:bg-primary-deep transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
                Open Signed Asset
              </a>
            </div>
          </div>
        )}
      </ATMModal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete Media Asset"
        description={`Delete '${deleting?.fileName}' from vault storage?`}
        isLoading={isDeleting}
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await deleteMedia(deleting.id).unwrap();
            toast.success('Media asset deleted.');
            setDeleting(null);
          } catch (err) {
            toast.error(extractApiError(err).message);
          }
        }}
      />
    </div>
  );
};
