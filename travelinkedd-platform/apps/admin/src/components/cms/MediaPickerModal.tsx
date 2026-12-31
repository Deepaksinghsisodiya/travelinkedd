import React, { useEffect, useMemo, useState } from 'react';
import { Check, Film, Image as ImageIcon, UploadCloud } from 'lucide-react';
import { toast } from 'sonner';
import { ATMModal } from '@/components/atoms/ATMModal';
import { ATMInput } from '@/components/atoms/ATMInput';
import { CardGridSkeleton } from '@/components/atoms/ATMSkeleton';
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
  acceptMode?: 'image' | 'video' | 'all';
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  open,
  onClose,
  onSelect,
  currentValue,
  uploadCategory = 'expedition',
  acceptMode = 'image',
}) => {
  const [tab, setTab] = useState<'uploaded' | 'curated'>('uploaded');
  const [search, setSearch] = useState('');
  const {
    data: mediaRes,
    isLoading: mediaLoading,
    isFetching: mediaFetching,
  } = useGetMediaFilesQuery({}, { skip: !open });
  const [uploadMedia, { isLoading: uploading }] = useUploadMediaFileMutation();

  useEffect(() => {
    if (open && acceptMode === 'video') {
      setTab('uploaded');
    }
  }, [open, acceptMode]);

  const uploadedMedia = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (mediaRes?.data ?? []).filter((m) => {
      const isImg = m.contentType.startsWith('image/');
      const isVid = m.contentType.startsWith('video/');
      const matchMode =
        acceptMode === 'all' ? isImg || isVid : acceptMode === 'video' ? isVid : isImg;
      const matchQuery =
        !q ||
        m.fileName.toLowerCase().includes(q) ||
        (m.altText ?? '').toLowerCase().includes(q);
      return matchMode && matchQuery;
    });
  }, [mediaRes, search, acceptMode]);

  const curatedList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CURATED_SITE_ASSETS.filter(
      (a) =>
        !q ||
        a.label.toLowerCase().includes(q) ||
        a.path.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q)
    );
  }, [search]);

  const acceptAttr =
    acceptMode === 'video'
      ? 'video/mp4,video/webm,video/quicktime'
      : acceptMode === 'all'
        ? 'image/*,video/mp4,video/webm'
        : 'image/*';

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
      title={
        acceptMode === 'video'
          ? 'Select or Upload Hero Video'
          : acceptMode === 'all'
            ? 'Select or Upload Website Media'
            : 'Select or Upload Website Image'
      }
      subtitle={
        acceptMode === 'video'
          ? 'Pick an uploaded MP4/WebM ambient loop (< 6 MB recommended) or upload a new clip.'
          : 'Pick an uploaded Media Library asset, upload a new file, or choose a curated Travelinkedd asset.'
      }
      size="xl"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-lg border border-line bg-ivory/60 p-1">
            <button
              type="button"
              onClick={() => setTab('uploaded')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                tab === 'uploaded' ? 'bg-primary text-white' : 'text-muted hover:text-ink'
              }`}
            >
              Media Library ({uploadedMedia.length})
            </button>
            {acceptMode !== 'video' && (
              <button
                type="button"
                onClick={() => setTab('curated')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  tab === 'curated' ? 'bg-primary text-white' : 'text-muted hover:text-ink'
                }`}
              >
                Website Assets ({CURATED_SITE_ASSETS.length})
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="w-52 sm:w-56">
              <ATMInput
                placeholder={acceptMode === 'video' ? 'Filter videos...' : 'Filter assets...'}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <label className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg bg-accent text-white text-xs font-medium cursor-pointer hover:opacity-90 transition-opacity shrink-0">
              <UploadCloud className="h-4 w-4" />
              <span>{uploading ? 'Uploading...' : acceptMode === 'video' ? 'Upload Video' : 'Upload New'}</span>
              <input
                type="file"
                accept={acceptAttr}
                className="hidden"
                onChange={handleUpload}
                disabled={uploading}
              />
            </label>
          </div>
        </div>

        {tab === 'uploaded' ? (
          mediaLoading || (mediaFetching && uploadedMedia.length === 0) ? (
            <CardGridSkeleton
              count={8}
              columnsClass="grid sm:grid-cols-3 md:grid-cols-4 gap-3"
              showMedia
              compact
            />
          ) : uploadedMedia.length === 0 ? (
            <div className="p-10 text-center border border-dashed border-line rounded-lg space-y-2 bg-ivory/40">
              {acceptMode === 'video' ? (
                <Film className="h-8 w-8 text-muted mx-auto" />
              ) : (
                <ImageIcon className="h-8 w-8 text-muted mx-auto" />
              )}
              <p className="text-sm font-medium text-ink">
                {acceptMode === 'video'
                  ? 'No uploaded videos in Media Library yet.'
                  : 'No uploaded assets in Media Library yet.'}
              </p>
              <p className="text-xs text-muted">
                {acceptMode === 'video'
                  ? 'Click "Upload Video" above to upload an MP4 or WebM clip.'
                  : 'Click "Upload New" above or switch to "Website Assets" to pick verified photography.'}
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-3 md:grid-cols-4 gap-3">
              {uploadedMedia.map((m) => {
                const url = m.publicUrl || `/api/v1/public/media/${m.id}`;
                const active = currentValue === url;
                const isVideo = m.contentType.startsWith('video/');
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onSelect(url);
                      onClose();
                    }}
                    className={`group text-left rounded-lg border overflow-hidden transition-all ${
                      active ? 'border-primary ring-2 ring-primary/30' : 'border-line hover:border-primary/60'
                    }`}
                  >
                    <div className="relative aspect-[16/10] bg-ink/10 overflow-hidden">
                      {isVideo ? (
                        <>
                          <video
                            src={resolvePublicAssetPreviewUrl(url)}
                            muted
                            playsInline
                            preload="metadata"
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded bg-ink/80 text-white px-1.5 py-0.5 text-[10px] font-medium">
                            <Film className="h-3 w-3" /> Video
                          </span>
                        </>
                      ) : (
                        <img
                          src={resolvePublicAssetPreviewUrl(url)}
                          alt={m.altText || m.fileName}
                          className="w-full h-full object-cover"
                        />
                      )}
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
                  className={`group text-left rounded-lg border overflow-hidden transition-all ${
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
