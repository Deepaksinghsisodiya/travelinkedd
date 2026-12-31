import React, { useMemo, useState } from 'react';
import { Check, Image as ImageIcon, UploadCloud } from 'lucide-react';
import { toast } from 'sonner';
import { ATMModal } from '@/components/atoms/ATMModal';
import { ATMInput } from '@/components/atoms/ATMInput';
import {
  useGetMediaFilesQuery,
  useUploadMediaFileMutation,
} from '@/redux/services/cmsOperationsSystemApi';
import { extractApiError } from '@/utils/apiError';
import { resolvePublicAssetPreviewUrl } from '@/utils/websiteSync';
import { CURATED_SITE_ASSETS } from '@/constants/siteAssets';

export interface MediaPickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (assetUrl: string) => void;
  currentValue?: string | null;
  uploadCategory?: string;
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  open,
  onClose,
  onSelect,
  currentValue,
  uploadCategory = 'expedition',
}) => {
  const [tab, setTab] = useState<'uploaded' | 'curated'>('uploaded');
  const [search, setSearch] = useState('');
  const { data: mediaRes } = useGetMediaFilesQuery({}, { skip: !open });
  const [uploadMedia, { isLoading: uploading }] = useUploadMediaFileMutation();

  const uploadedImages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (mediaRes?.data ?? []).filter(
      (m) =>
        m.contentType.startsWith('image/') &&
        (!q || m.fileName.toLowerCase().includes(q) || (m.altText ?? '').toLowerCase().includes(q))
    );
  }, [mediaRes, search]);

  const curatedList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CURATED_SITE_ASSETS.filter(
      (a) => !q || a.label.toLowerCase().includes(q) || a.path.toLowerCase().includes(q) || a.group.toLowerCase().includes(q)
    );
  }, [search]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('category', uploadCategory);
    fd.append('altText', file.name);
    try {
      const res = await uploadMedia(fd).unwrap();
      const publicUrl = res.data.file.publicUrl || `/api/v1/public/media/${res.data.file.id}`;
      toast.success(`Uploaded '${res.data.file.fileName}' & selected.`);
      onSelect(publicUrl);
      onClose();
    } catch (err) {
      toast.error(extractApiError(err).message);
    } finally {
      e.target.value = '';
    }
  };

  return (
    <ATMModal
      open={open}
      onClose={onClose}
      title="Select or Upload Website Image"
      subtitle="Pick an uploaded Media Library asset, upload a new image, or choose a curated Travelinkedd asset."
      size="xl"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-line bg-ivory/60 p-1">
            <button
              type="button"
              onClick={() => setTab('uploaded')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg ${
                tab === 'uploaded' ? 'bg-primary text-white' : 'text-muted hover:text-ink'
              }`}
            >
              Media Library ({uploadedImages.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('curated')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg ${
                tab === 'curated' ? 'bg-primary text-white' : 'text-muted hover:text-ink'
              }`}
            >
              Website Assets ({CURATED_SITE_ASSETS.length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-56">
              <ATMInput
                placeholder="Filter images..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <label className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-accent text-white text-xs font-medium cursor-pointer hover:opacity-90">
              <UploadCloud className="h-4 w-4" />
              <span>{uploading ? 'Uploading...' : 'Upload New'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
            </label>
          </div>
        </div>

        {tab === 'uploaded' ? (
          uploadedImages.length === 0 ? (
            <div className="p-10 text-center border border-dashed border-line rounded-2xl space-y-2 bg-ivory/40">
              <ImageIcon className="h-8 w-8 text-muted mx-auto" />
              <p className="text-sm font-medium text-ink">No uploaded images in Media Library yet.</p>
              <p className="text-xs text-muted">
                Click &ldquo;Upload New&rdquo; above or switch to &ldquo;Website Assets&rdquo; to select verified expedition photography.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-3 md:grid-cols-4 gap-3">
              {uploadedImages.map((m) => {
                const url = m.publicUrl || `/api/v1/public/media/${m.id}`;
                const active = currentValue === url;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onSelect(url);
                      onClose();
                    }}
                    className={`group text-left rounded-xl border overflow-hidden transition-all ${
                      active ? 'border-primary ring-2 ring-primary/30' : 'border-line hover:border-primary/60'
                    }`}
                  >
                    <div className="relative aspect-[16/10] bg-ink/10 overflow-hidden">
                      <img
                        src={resolvePublicAssetPreviewUrl(url)}
                        alt={m.altText || m.fileName}
                        className="w-full h-full object-cover"
                      />
                      {active && (
                        <span className="absolute top-2 right-2 h-6 w-6 rounded-full bg-primary text-white flex items-center justify-center">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                    <div className="p-2.5 bg-surface">
                      <p className="text-xs font-medium text-ink truncate">{m.fileName}</p>
                      <p className="text-[11px] text-muted truncate">{m.category || 'general'}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )
        ) : (
          <div className="grid sm:grid-cols-3 md:grid-cols-4 gap-3">
            {curatedList.map((asset) => {
              const active = currentValue === asset.path;
              return (
                <button
                  key={asset.path}
                  type="button"
                  onClick={() => {
                    onSelect(asset.path);
                    onClose();
                  }}
                  className={`group text-left rounded-xl border overflow-hidden transition-all ${
                    active ? 'border-primary ring-2 ring-primary/30' : 'border-line hover:border-primary/60'
                  }`}
                >
                  <div className="relative aspect-[16/10] bg-ink/10 overflow-hidden">
                    <img
                      src={resolvePublicAssetPreviewUrl(asset.path)}
                      alt={asset.label}
                      className="w-full h-full object-cover"
                    />
                    {active && (
                      <span className="absolute top-2 right-2 h-6 w-6 rounded-full bg-primary text-white flex items-center justify-center">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>
                  <div className="p-2.5 bg-surface">
                    <p className="text-xs font-medium text-ink truncate">{asset.label}</p>
                    <p className="text-[11px] text-muted truncate">{asset.group}</p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </ATMModal>
  );
};
