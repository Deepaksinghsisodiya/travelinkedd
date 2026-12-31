import React, { useMemo, useState } from 'react';
import { Formik, Form } from 'formik';
import type { ColumnDef } from '@tanstack/react-table';
import { Edit2, ExternalLink, Image as ImageIcon, MapPin, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/data-display/DataTable';
import { ATMButton } from '@/components/atoms/ATMButton';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { ATMInput } from '@/components/atoms/ATMInput';
import { ATMTextField } from '@/components/atoms/ATMTextField';
import { ATMSelectField } from '@/components/atoms/ATMSelectField';
import { ATMTextarea } from '@/components/atoms/ATMTextarea';
import { ATMCheckbox } from '@/components/atoms/ATMCheckbox';
import { ATMModal } from '@/components/atoms/ATMModal';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { MediaPickerModal } from '@/components/cms/MediaPickerModal';
import { PermissionGuard } from '@/app/guards/RouteGuards';
import { PERMISSIONS } from '@/constants/permissions';
import { extractApiError } from '@/utils/apiError';
import {
  getPublicDestinationUrl,
  parseJsonStringList,
  resolvePublicAssetPreviewUrl,
  toJsonStringList,
  triggerWebsiteRevalidate,
} from '@/utils/websiteSync';
import { destinationSchema } from '@/validations/catalogSchemas';
import {
  useCreateDestinationMutation,
  useDeleteDestinationMutation,
  useGetDestinationsQuery,
  useUpdateDestinationMutation,
} from '@/redux/services/catalogApi';
import {
  DIFFICULTY_LABELS,
  PUBLICATION_STATUS_LABELS,
  type DestinationDto,
  type DifficultyLevel,
  type PublicationStatus,
} from '@/types/catalog';

const slugify = (v: string) =>
  v
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const DestinationsPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DestinationDto | null>(null);
  const [deleting, setDeleting] = useState<DestinationDto | null>(null);
  const [pickerCb, setPickerCb] = useState<((url: string) => void) | null>(null);

  const { data, isLoading } = useGetDestinationsQuery({ page, pageSize: 20, search });
  const [createDest] = useCreateDestinationMutation();
  const [updateDest] = useUpdateDestinationMutation();
  const [deleteDest, { isLoading: isDeleting }] = useDeleteDestinationMutation();

  const columns = useMemo<ColumnDef<DestinationDto, unknown>[]>(
    () => [
      {
        header: 'Destination',
        cell: ({ row }) => {
          const thumb = row.original.featuredImageUrl
            ? resolvePublicAssetPreviewUrl(row.original.featuredImageUrl)
            : '';
          return (
            <div className="flex items-center gap-3">
              <div className="h-9 w-12 rounded-md bg-ivory border border-line overflow-hidden shrink-0 flex items-center justify-center">
                {thumb ? (
                  <img
                    src={thumb}
                    alt={row.original.name}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <MapPin className="h-4 w-4 text-muted" />
                )}
              </div>
              <div className="min-w-0">
                <p className="font-medium text-ink truncate">{row.original.name}</p>
                <p className="text-xs text-muted truncate">
                  {row.original.country} {row.original.region ? `• ${row.original.region}` : ''}
                </p>
              </div>
            </div>
          );
        },
      },
      {
        header: 'Difficulty',
        cell: ({ row }) => <ATMBadge>{DIFFICULTY_LABELS[row.original.difficulty]}</ATMBadge>,
      },
      {
        header: 'Season / Duration',
        cell: ({ row }) => (
          <span className="text-xs text-muted">
            {row.original.bestSeason || row.original.durationSummary || 'Pending business confirmation'}
          </span>
        ),
      },
      {
        header: 'Status',
        cell: ({ row }) => (
          <ATMBadge variant={row.original.status === 1 ? 'success' : row.original.status === 2 ? 'default' : 'warning'}>
            {PUBLICATION_STATUS_LABELS[row.original.status]}
          </ATMBadge>
        ),
      },
      {
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            {row.original.status === 1 && (
              <a
                href={getPublicDestinationUrl(row.original.slug)}
                target="_blank"
                rel="noopener noreferrer"
                title="Preview Live Destination Page"
                className="inline-flex items-center justify-center h-8 w-8 rounded-lg text-muted hover:text-primary hover:bg-ivory transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <PermissionGuard permission={PERMISSIONS.DESTINATIONS_MANAGE}>
              <div className="flex gap-1">
                <ATMButton
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setEditing(row.original);
                    setModalOpen(true);
                  }}
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </ATMButton>
                <ATMButton variant="ghost" size="sm" onClick={() => setDeleting(row.original)}>
                  <Trash2 className="h-3.5 w-3.5 text-danger" />
                </ATMButton>
              </div>
            </PermissionGuard>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Destinations"
        subtitle="Manage Travelinkedd's Himalayan, Trans-Himalayan, and International regions."
        actions={
          <PermissionGuard permission={PERMISSIONS.DESTINATIONS_MANAGE}>
            <ATMButton
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
            >
              Add Destination
            </ATMButton>
          </PermissionGuard>
        }
      />

      <div className="flex justify-end">
        <div className="w-full sm:w-72">
          <ATMInput
            placeholder="Search destination or country..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      <DataTable
        data={data?.data ?? []}
        columns={columns}
        isLoading={isLoading}
        page={data?.meta?.page ?? 1}
        totalPages={data?.meta?.totalPages ?? 1}
        onPageChange={setPage}
      />

      <ATMModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Destination — ${editing.name}` : 'Create Destination'}
        size="lg"
      >
        <Formik
          enableReinitialize
          initialValues={{
            name: editing?.name ?? '',
            slug: editing?.slug ?? '',
            country: editing?.country ?? '',
            region: editing?.region ?? '',
            shortDescription: editing?.shortDescription ?? '',
            fullDescription: editing?.fullDescription ?? '',
            featuredImageUrl: editing?.featuredImageUrl ?? '',
            highlightsText: parseJsonStringList(editing?.highlightsJson).join('\n'),
            galleryText: parseJsonStringList(editing?.galleryJson).join('\n'),
            bestSeason: editing?.bestSeason ?? '',
            difficulty: editing?.difficulty ?? (1 as DifficultyLevel),
            elevation: editing?.elevation ?? '',
            durationSummary: editing?.durationSummary ?? '',
            climateInfo: editing?.climateInfo ?? '',
            seoTitle: editing?.seoTitle ?? '',
            seoDescription: editing?.seoDescription ?? '',
            status: editing?.status ?? (0 as PublicationStatus),
            isFeatured: editing?.isFeatured ?? false,
          }}
          validationSchema={destinationSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const { highlightsText, galleryText, ...rest } = values;
              const payload = {
                ...rest,
                difficulty: Number(values.difficulty) as DifficultyLevel,
                status: Number(values.status) as PublicationStatus,
                highlightsJson: toJsonStringList(highlightsText) ?? undefined,
                galleryJson: toJsonStringList(galleryText) ?? undefined,
              };
              if (editing) {
                await updateDest({ id: editing.id, body: payload }).unwrap();
                toast.success('Destination updated.');
              } else {
                await createDest(payload).unwrap();
                toast.success('Destination created.');
              }
              void triggerWebsiteRevalidate();
              setModalOpen(false);
            } catch (err) {
              toast.error(extractApiError(err).message);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ values, errors, touched, handleChange, handleBlur, setFieldValue, isSubmitting }) => (
            <Form className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <ATMTextField
                  label="Destination Name"
                  name="name"
                  requiredMark
                  value={values.name}
                  onChange={(e) => {
                    handleChange(e);
                    if (!editing) setFieldValue('slug', slugify(e.target.value));
                  }}
                  onBlur={handleBlur}
                  error={errors.name}
                  touched={touched.name}
                />
                <ATMTextField
                  label="URL Slug"
                  name="slug"
                  requiredMark
                  value={values.slug}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.slug}
                  touched={touched.slug}
                />
                <ATMTextField
                  label="Country"
                  name="country"
                  requiredMark
                  value={values.country}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.country}
                  touched={touched.country}
                />
                <ATMTextField label="State / Region" name="region" value={values.region} onChange={handleChange} />
                <ATMSelectField
                  label="Difficulty"
                  name="difficulty"
                  value={String(values.difficulty)}
                  onChange={(e) => setFieldValue('difficulty', Number(e.target.value))}
                  options={Object.entries(DIFFICULTY_LABELS).map(([k, v]) => ({ value: k, label: v }))}
                />
                <ATMSelectField
                  label="Publication Status"
                  name="status"
                  value={String(values.status)}
                  onChange={(e) => setFieldValue('status', Number(e.target.value))}
                  options={Object.entries(PUBLICATION_STATUS_LABELS).map(([k, v]) => ({ value: k, label: v }))}
                />
                <ATMTextField label="Best Season" name="bestSeason" value={values.bestSeason} onChange={handleChange} />
                <ATMTextField label="Duration Summary" name="durationSummary" value={values.durationSummary} onChange={handleChange} />
                <ATMTextField label="Climate Info" name="climateInfo" value={values.climateInfo} onChange={handleChange} />
                <ATMTextField label="Elevation" name="elevation" value={values.elevation} onChange={handleChange} />
              </div>

              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <ATMTextField label="Featured Image URL" name="featuredImageUrl" value={values.featuredImageUrl} onChange={handleChange} placeholder="/images/destinations/..." />
                </div>
                <ATMButton
                  type="button"
                  variant="outline"
                  leftIcon={<ImageIcon className="h-3.5 w-3.5" />}
                  onClick={() => setPickerCb(() => (url: string) => setFieldValue('featuredImageUrl', url))}
                >
                  Pick Image
                </ATMButton>
                {values.featuredImageUrl && (
                  <img
                    src={resolvePublicAssetPreviewUrl(values.featuredImageUrl)}
                    alt={values.name}
                    className="h-10 w-14 rounded-lg object-cover border border-line shrink-0"
                  />
                )}
              </div>
              <ATMTextarea label="Short Description" name="shortDescription" rows={2} value={values.shortDescription} onChange={handleChange} />
              <ATMTextarea label="Full Editorial Description" name="fullDescription" rows={3} value={values.fullDescription} onChange={handleChange} />

              <div className="grid sm:grid-cols-2 gap-4">
                <ATMTextarea label="Highlights (one per line)" name="highlightsText" rows={3} value={values.highlightsText} onChange={handleChange} />
                <ATMTextarea label="Gallery Image Paths (one per line)" name="galleryText" rows={3} value={values.galleryText} onChange={handleChange} />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <ATMTextField label="SEO Title" name="seoTitle" value={values.seoTitle} onChange={handleChange} />
                <ATMTextField label="SEO Description" name="seoDescription" value={values.seoDescription} onChange={handleChange} />
              </div>

              <ATMCheckbox
                name="isFeatured"
                label="Featured on Website"
                checked={values.isFeatured}
                onChange={(e) => setFieldValue('isFeatured', e.target.checked)}
              />

              <div className="flex justify-end gap-2 pt-2">
                <ATMButton variant="secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </ATMButton>
                <ATMButton type="submit" isLoading={isSubmitting}>
                  {editing ? 'Save Destination' : 'Create Destination'}
                </ATMButton>
              </div>
            </Form>
          )}
        </Formik>
      </ATMModal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete Destination"
        description={`Delete '${deleting?.name}'? Destinations assigned to existing expeditions cannot be deleted.`}
        isLoading={isDeleting}
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await deleteDest(deleting.id).unwrap();
            toast.success('Destination deleted.');
            void triggerWebsiteRevalidate();
            setDeleting(null);
          } catch (err) {
            toast.error(extractApiError(err).message);
          }
        }}
      />

      <MediaPickerModal
        open={Boolean(pickerCb)}
        onClose={() => setPickerCb(null)}
        uploadCategory="destination"
        onSelect={(url) => {
          if (pickerCb) pickerCb(url);
        }}
      />
    </div>
  );
};
