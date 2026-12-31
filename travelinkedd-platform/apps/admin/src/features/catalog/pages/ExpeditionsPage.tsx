import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Formik, Form } from 'formik';
import type { ColumnDef } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, CalendarClock, Compass, Copy, Edit2, ExternalLink, History, Image as ImageIcon, ListChecks, Plus, Trash2 } from 'lucide-react';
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
import { ATMDrawer } from '@/components/atoms/ATMDrawer';
import { ListRowsSkeleton } from '@/components/atoms/ATMSkeleton';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { MediaPickerModal } from '@/components/cms/MediaPickerModal';
import { PermissionGuard } from '@/app/guards/RouteGuards';
import { PERMISSIONS } from '@/constants/permissions';
import { extractApiError } from '@/utils/apiError';
import {
  getPublicExpeditionUrl,
  parseJsonStringList,
  resolvePublicAssetPreviewUrl,
  toJsonStringList,
  triggerWebsiteRevalidate,
} from '@/utils/websiteSync';
import { expeditionSchema, itineraryDaySchema } from '@/validations/catalogSchemas';
import {
  useCreateExpeditionMutation,
  useCreateItineraryDayMutation,
  useDeleteExpeditionMutation,
  useDeleteItineraryDayMutation,
  useDuplicateExpeditionMutation,
  useDuplicateItineraryDayMutation,
  useGetCategoriesQuery,
  useGetDestinationsQuery,
  useGetExpeditionsQuery,
  useGetExpeditionVersionsQuery,
  useGetItinerariesQuery,
  useReorderItinerariesMutation,
  useSetExpeditionStatusMutation,
  useUpdateExpeditionMutation,
  useUpdateItineraryDayMutation,
} from '@/redux/services/catalogApi';
import {
  DIFFICULTY_LABELS,
  PUBLICATION_STATUS_LABELS,
  type DifficultyLevel,
  type ExpeditionDto,
  type ItineraryDayDto,
  type PublicationStatus,
} from '@/types/catalog';

const slugify = (v: string) =>
  v
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const ExpeditionsPage: React.FC = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [destinationFilter, setDestinationFilter] = useState('');
  const [expModalOpen, setExpModalOpen] = useState(false);
  const [formTab, setFormTab] = useState<'overview' | 'route' | 'details' | 'media'>('overview');
  const [editingExp, setEditingExp] = useState<ExpeditionDto | null>(null);
  const [deletingExp, setDeletingExp] = useState<ExpeditionDto | null>(null);
  const [itineraryExp, setItineraryExp] = useState<ExpeditionDto | null>(null);
  const [editingDay, setEditingDay] = useState<ItineraryDayDto | null>(null);
  const [versionsExp, setVersionsExp] = useState<ExpeditionDto | null>(null);
  const [pickerCb, setPickerCb] = useState<((url: string) => void) | null>(null);

  const { data: expRes, isLoading, isFetching } = useGetExpeditionsQuery({
    page,
    pageSize: 20,
    search,
    categoryId: categoryFilter || undefined,
    destinationId: destinationFilter || undefined,
  });
  const { data: catsRes } = useGetCategoriesQuery();
  const { data: destsRes } = useGetDestinationsQuery({ page: 1, pageSize: 100 });
  const {
    data: itineraryRes,
    isLoading: itineraryLoading,
    isFetching: itineraryFetching,
  } = useGetItinerariesQuery(itineraryExp?.id ?? '', { skip: !itineraryExp });
  const {
    data: versionsRes,
    isLoading: versionsLoading,
    isFetching: versionsFetching,
  } = useGetExpeditionVersionsQuery(versionsExp?.id ?? '', { skip: !versionsExp });

  const [createExp] = useCreateExpeditionMutation();
  const [updateExp] = useUpdateExpeditionMutation();
  const [duplicateExp] = useDuplicateExpeditionMutation();
  const [setStatus] = useSetExpeditionStatusMutation();
  const [deleteExp, { isLoading: isDeletingExp }] = useDeleteExpeditionMutation();
  const [createDay] = useCreateItineraryDayMutation();
  const [updateDay] = useUpdateItineraryDayMutation();
  const [duplicateDay] = useDuplicateItineraryDayMutation();
  const [reorderDays] = useReorderItinerariesMutation();
  const [deleteDay] = useDeleteItineraryDayMutation();

  const categories = catsRes?.data ?? [];
  const destinations = destsRes?.data ?? [];
  const days = itineraryRes?.data ?? [];

  const handleMoveDay = async (index: number, delta: -1 | 1) => {
    if (!itineraryExp) return;
    const target = index + delta;
    if (target < 0 || target >= days.length) return;
    const next = [...days];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    try {
      await reorderDays({
        expeditionId: itineraryExp.id,
        orderedDayIds: next.map((d) => d.id),
      }).unwrap();
      toast.success('Itinerary days reordered.');
      void triggerWebsiteRevalidate();
    } catch (err) {
      toast.error(extractApiError(err).message);
    }
  };

  const columns = useMemo<ColumnDef<ExpeditionDto, unknown>[]>(
    () => [
      {
        header: 'Expedition',
        cell: ({ row }) => {
          const hero = row.original.heroImageUrl;
          const thumbSrc = hero ? resolvePublicAssetPreviewUrl(hero) : '';
          return (
            <div className="flex items-center gap-3">
              <div className="h-10 w-14 rounded-lg bg-ivory border border-line overflow-hidden shrink-0 flex items-center justify-center">
                {thumbSrc ? (
                  <img
                    src={thumbSrc}
                    alt={row.original.name}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <Compass className="h-4 w-4 text-muted" />
                )}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-ink truncate max-w-[230px]">{row.original.name}</p>
                <p className="text-xs text-muted truncate">
                  {row.original.categoryName} • {row.original.destinationName}
                </p>
              </div>
            </div>
          );
        },
      },
      {
        header: 'Duration / Distance',
        cell: ({ row }) => (
          <span className="text-xs text-ink">
            {row.original.durationDays}D / {row.original.durationNights}N
            {row.original.distanceKm ? ` • ${row.original.distanceKm} km` : ''}
          </span>
        ),
      },
      {
        header: 'Pricing',
        cell: ({ row }) => (
          <ATMBadge variant={row.original.isPriceOnRequest ? 'warning' : 'primary'}>
            {row.original.isPriceOnRequest || row.original.basePrice == null
              ? 'On Request'
              : `${row.original.currency} ${row.original.basePrice.toLocaleString()}`}
          </ATMBadge>
        ),
      },
      {
        header: 'Status',
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            <ATMBadge variant={row.original.status === 1 ? 'success' : row.original.status === 2 ? 'default' : 'warning'}>
              {PUBLICATION_STATUS_LABELS[row.original.status]}
            </ATMBadge>
            <span className="text-[11px] text-muted">v{row.original.versionNumber}</span>
          </div>
        ),
      },
      {
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex flex-wrap items-center gap-1">
            {row.original.status === 1 && (
              <a
                href={getPublicExpeditionUrl(row.original.slug)}
                target="_blank"
                rel="noopener noreferrer"
                title="Preview Live Expedition Page"
                className="inline-flex items-center justify-center h-8 w-8 rounded-lg text-muted hover:text-primary hover:bg-ivory transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <ATMButton
              variant="outline"
              size="sm"
              title="Manage Departures & Live Seats"
              onClick={() => navigate(`/departures?expeditionId=${row.original.id}`)}
            >
              <CalendarClock className="h-3.5 w-3.5" />
            </ATMButton>
            <ATMButton
              variant="outline"
              size="sm"
              title="Day-wise Itinerary"
              onClick={() => {
                setItineraryExp(row.original);
                setEditingDay(null);
              }}
            >
              <ListChecks className="h-3.5 w-3.5" />
            </ATMButton>
            <ATMButton
              variant="ghost"
              size="sm"
              title="Version History"
              onClick={() => setVersionsExp(row.original)}
            >
              <History className="h-3.5 w-3.5" />
            </ATMButton>
            <PermissionGuard permission={PERMISSIONS.EXPEDITIONS_UPDATE}>
              <ATMButton
                variant="ghost"
                size="sm"
                title="Edit"
                onClick={() => {
                  setEditingExp(row.original);
                  setFormTab('overview');
                  setExpModalOpen(true);
                }}
              >
                <Edit2 className="h-3.5 w-3.5" />
              </ATMButton>
              <ATMButton
                variant="ghost"
                size="sm"
                onClick={async () => {
                  const nextStatus: PublicationStatus = row.original.status === 1 ? 0 : 1;
                  try {
                    await setStatus({ id: row.original.id, status: nextStatus }).unwrap();
                    toast.success(`Expedition marked ${PUBLICATION_STATUS_LABELS[nextStatus]}.`);
                    void triggerWebsiteRevalidate();
                  } catch (err) {
                    toast.error(extractApiError(err).message);
                  }
                }}
              >
                {row.original.status === 1 ? 'Unpublish' : 'Publish'}
              </ATMButton>
            </PermissionGuard>
            <PermissionGuard permission={PERMISSIONS.EXPEDITIONS_CREATE}>
              <ATMButton
                variant="ghost"
                size="sm"
                title="Duplicate Expedition"
                onClick={async () => {
                  try {
                    await duplicateExp(row.original.id).unwrap();
                    toast.success('Expedition & itinerary duplicated as Draft.');
                  } catch (err) {
                    toast.error(extractApiError(err).message);
                  }
                }}
              >
                <Copy className="h-3.5 w-3.5" />
              </ATMButton>
            </PermissionGuard>
            <PermissionGuard permission={PERMISSIONS.EXPEDITIONS_DELETE}>
              <ATMButton variant="ghost" size="sm" onClick={() => setDeletingExp(row.original)}>
                <Trash2 className="h-3.5 w-3.5 text-danger" />
              </ATMButton>
            </PermissionGuard>
          </div>
        ),
      },
    ],
    [duplicateExp, navigate, setStatus]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expeditions"
        subtitle="Manage Travelinkedd motorcycle, 4WD, Himalayan & international expeditions with day-wise itineraries."
        actions={
          <PermissionGuard permission={PERMISSIONS.EXPEDITIONS_CREATE}>
            <ATMButton
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setEditingExp(null);
                setFormTab('overview');
                setExpModalOpen(true);
              }}
            >
              Create Expedition
            </ATMButton>
          </PermissionGuard>
        }
      />

      <div className="grid sm:grid-cols-3 gap-3">
        <ATMInput
          placeholder="Search expedition or destination..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <ATMSelectField
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          options={[
            { value: '', label: 'All Categories' },
            ...categories.map((c) => ({ value: c.id, label: c.name })),
          ]}
        />
        <ATMSelectField
          value={destinationFilter}
          onChange={(e) => {
            setDestinationFilter(e.target.value);
            setPage(1);
          }}
          options={[
            { value: '', label: 'All Destinations' },
            ...destinations.map((d) => ({ value: d.id, label: `${d.name} (${d.country})` })),
          ]}
        />
      </div>

      <DataTable
        data={expRes?.data ?? []}
        columns={columns}
        isLoading={isLoading || (isFetching && (expRes?.data?.length ?? 0) === 0)}
        page={expRes?.meta?.page ?? 1}
        totalPages={expRes?.meta?.totalPages ?? 1}
        totalCount={expRes?.meta?.totalCount}
        onPageChange={setPage}
      />

      <ATMModal
        open={expModalOpen}
        onClose={() => setExpModalOpen(false)}
        title={editingExp ? `Edit Expedition — ${editingExp.name}` : 'Create Expedition'}
        size="xl"
      >
        <Formik
          enableReinitialize
          initialValues={{
            name: editingExp?.name ?? '',
            slug: editingExp?.slug ?? '',
            categoryId: editingExp?.categoryId ?? categories[0]?.id ?? '',
            destinationId: editingExp?.destinationId ?? destinations[0]?.id ?? '',
            shortDescription: editingExp?.shortDescription ?? '',
            detailedDescription: editingExp?.detailedDescription ?? '',
            heroImageUrl: editingExp?.heroImageUrl ?? '',
            durationDays: editingExp?.durationDays ?? 8,
            durationNights: editingExp?.durationNights ?? 7,
            distanceKm: editingExp?.distanceKm ?? (null as number | null),
            difficulty: editingExp?.difficulty ?? (1 as DifficultyLevel),
            startingLocation: editingExp?.startingLocation ?? '',
            endingLocation: editingExp?.endingLocation ?? '',
            bestSeason: editingExp?.bestSeason ?? '',
            minParticipants: editingExp?.minParticipants ?? 1,
            maxParticipants: editingExp?.maxParticipants ?? 12,
            basePrice: editingExp?.basePrice ?? (null as number | null),
            currency: editingExp?.currency ?? 'INR',
            isPriceOnRequest: editingExp?.isPriceOnRequest ?? true,
            accommodationInfo: editingExp?.accommodationInfo ?? '',
            transportationInfo: editingExp?.transportationInfo ?? '',
            terrain: editingExp?.terrain ?? '',
            maxAltitude: editingExp?.maxAltitude ?? '',
            weather: editingExp?.weather ?? '',
            mealsInfo: editingExp?.mealsInfo ?? '',
            categoryTags: parseJsonStringList(editingExp?.categoryTagsJson),
            highlightsText: parseJsonStringList(editingExp?.highlightsJson).join('\n'),
            inclusionsText: parseJsonStringList(editingExp?.inclusionsJson).join('\n'),
            exclusionsText: parseJsonStringList(editingExp?.exclusionsJson).join('\n'),
            galleryText: parseJsonStringList(editingExp?.galleryJson).join('\n'),
            seoTitle: editingExp?.seoTitle ?? '',
            seoDescription: editingExp?.seoDescription ?? '',
            status: editingExp?.status ?? (0 as PublicationStatus),
          }}
          validationSchema={expeditionSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const { highlightsText, inclusionsText, exclusionsText, galleryText, categoryTags, ...rest } = values;
              const payload = {
                ...rest,
                distanceKm: values.distanceKm ? Number(values.distanceKm) : null,
                basePrice: values.isPriceOnRequest ? null : values.basePrice ? Number(values.basePrice) : null,
                difficulty: Number(values.difficulty) as DifficultyLevel,
                status: Number(values.status) as PublicationStatus,
                highlightsJson: toJsonStringList(highlightsText) ?? undefined,
                inclusionsJson: toJsonStringList(inclusionsText) ?? undefined,
                exclusionsJson: toJsonStringList(exclusionsText) ?? undefined,
                galleryJson: toJsonStringList(galleryText) ?? undefined,
                categoryTagsJson: categoryTags.length > 0 ? JSON.stringify(categoryTags) : undefined,
              };
              if (editingExp) {
                await updateExp({ id: editingExp.id, body: payload }).unwrap();
                toast.success('Expedition updated & previous version archived.');
              } else {
                await createExp(payload).unwrap();
                toast.success('Expedition created.');
              }
              void triggerWebsiteRevalidate();
              setExpModalOpen(false);
            } catch (err) {
              toast.error(extractApiError(err).message);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ values, errors, touched, handleChange, handleBlur, setFieldValue, isSubmitting }) => (
            <Form className="space-y-4">
              {/* 4-Tab Clean Editor Switcher */}
              <div className="flex flex-wrap gap-1 bg-ivory/80 border border-line rounded-lg p-1">
                {[
                  { id: 'overview' as const, label: '1. Overview & Pricing' },
                  { id: 'route' as const, label: '2. Route & Terrain' },
                  { id: 'details' as const, label: '3. Highlights & Copy' },
                  { id: 'media' as const, label: '4. Media & SEO' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setFormTab(t.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                      formTab === t.id
                        ? 'bg-primary text-white shadow-2xs'
                        : 'text-muted hover:text-ink hover:bg-surface'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="max-h-[58vh] overflow-y-auto pr-1 space-y-4">
                {formTab === 'overview' && (
                  <>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <ATMTextField
                        label="Expedition Name"
                        name="name"
                        requiredMark
                        value={values.name}
                        onChange={(e) => {
                          handleChange(e);
                          if (!editingExp) setFieldValue('slug', slugify(e.target.value));
                        }}
                        onBlur={handleBlur}
                        error={errors.name}
                        touched={touched.name}
                      />
                      <ATMTextField
                        label="Slug"
                        name="slug"
                        requiredMark
                        value={values.slug}
                        onChange={handleChange}
                        error={errors.slug}
                        touched={touched.slug}
                      />
                      <ATMSelectField
                        label="Category"
                        name="categoryId"
                        requiredMark
                        value={values.categoryId}
                        onChange={handleChange}
                        options={categories.map((c) => ({ value: c.id, label: c.name }))}
                      />
                      <ATMSelectField
                        label="Destination"
                        name="destinationId"
                        requiredMark
                        value={values.destinationId}
                        onChange={handleChange}
                        options={destinations.map((d) => ({ value: d.id, label: `${d.name} (${d.country})` }))}
                      />
                      <ATMTextField
                        label="Duration Days"
                        name="durationDays"
                        type="number"
                        value={String(values.durationDays)}
                        onChange={(e) => setFieldValue('durationDays', Number(e.target.value))}
                      />
                      <ATMTextField
                        label="Duration Nights"
                        name="durationNights"
                        type="number"
                        value={String(values.durationNights)}
                        onChange={(e) => setFieldValue('durationNights', Number(e.target.value))}
                      />
                      <ATMTextField label="Min Participants" name="minParticipants" type="number" value={String(values.minParticipants)} onChange={(e) => setFieldValue('minParticipants', Number(e.target.value))} />
                      <ATMTextField label="Max Participants" name="maxParticipants" type="number" value={String(values.maxParticipants)} onChange={(e) => setFieldValue('maxParticipants', Number(e.target.value))} error={errors.maxParticipants} touched={touched.maxParticipants} />
                      <ATMTextField label="Currency (ISO 3)" name="currency" value={values.currency} onChange={handleChange} />
                      <ATMSelectField
                        label="Status"
                        name="status"
                        value={String(values.status)}
                        onChange={(e) => setFieldValue('status', Number(e.target.value))}
                        options={Object.entries(PUBLICATION_STATUS_LABELS).map(([k, v]) => ({ value: k, label: v }))}
                      />
                    </div>

                    <div className="p-3 rounded-lg border border-line bg-ivory/40 flex flex-wrap items-center justify-between gap-4">
                      <ATMCheckbox
                        name="isPriceOnRequest"
                        label="Price On Request (Enquire Now)"
                        description="Check when public price is pending business confirmation."
                        checked={values.isPriceOnRequest}
                        onChange={(e) => setFieldValue('isPriceOnRequest', e.target.checked)}
                      />
                      {!values.isPriceOnRequest && (
                        <div className="w-48">
                          <ATMTextField
                            label="Base Price"
                            name="basePrice"
                            type="number"
                            value={values.basePrice ? String(values.basePrice) : ''}
                            onChange={(e) => setFieldValue('basePrice', e.target.value ? Number(e.target.value) : null)}
                          />
                        </div>
                      )}
                    </div>

                    <div className="p-3 rounded-lg border border-line bg-ivory/40 space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Website Filter Tags (Show tour in multiple Website category tabs)
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {['Motorcycle', '4WD / AWD', 'Guided', 'Private', 'Curated'].map((tag) => {
                          const active = values.categoryTags.includes(tag);
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() =>
                                setFieldValue(
                                  'categoryTags',
                                  active ? values.categoryTags.filter((t) => t !== tag) : [...values.categoryTags, tag]
                                )
                              }
                              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-primary text-white border-primary'
                                  : 'bg-surface border-line text-muted hover:text-ink'
                              }`}
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}

                {formTab === 'route' && (
                  <div className="grid sm:grid-cols-2 gap-4">
                    <ATMTextField
                      label="Distance (km)"
                      name="distanceKm"
                      type="number"
                      value={values.distanceKm ? String(values.distanceKm) : ''}
                      onChange={(e) => setFieldValue('distanceKm', e.target.value ? Number(e.target.value) : null)}
                    />
                    <ATMSelectField
                      label="Difficulty"
                      name="difficulty"
                      value={String(values.difficulty)}
                      onChange={(e) => setFieldValue('difficulty', Number(e.target.value))}
                      options={Object.entries(DIFFICULTY_LABELS).map(([k, v]) => ({ value: k, label: v }))}
                    />
                    <ATMTextField label="Starting Location" name="startingLocation" value={values.startingLocation} onChange={handleChange} />
                    <ATMTextField label="Ending Location" name="endingLocation" value={values.endingLocation} onChange={handleChange} />
                    <ATMTextField label="Best Season" name="bestSeason" value={values.bestSeason} onChange={handleChange} placeholder="e.g. May to October" />
                    <ATMTextField label="Max Altitude" name="maxAltitude" value={values.maxAltitude} onChange={handleChange} placeholder="e.g. 5,359m (Khardung La)" />
                    <ATMTextField label="Terrain Profile" name="terrain" value={values.terrain} onChange={handleChange} placeholder="e.g. High-altitude Himalayan passes & gravel" />
                    <ATMTextField label="Weather Info" name="weather" value={values.weather} onChange={handleChange} placeholder="e.g. Max 21°C / Min 10°C" />
                    <ATMTextField label="Meals Info" name="mealsInfo" value={values.mealsInfo} onChange={handleChange} placeholder="e.g. All meals included as per itinerary" />
                    <ATMTextField label="Accommodation Info" name="accommodationInfo" value={values.accommodationInfo} onChange={handleChange} />
                    <div className="sm:col-span-2">
                      <ATMTextField label="Transportation / Backup Info" name="transportationInfo" value={values.transportationInfo} onChange={handleChange} />
                    </div>
                  </div>
                )}

                {formTab === 'details' && (
                  <div className="space-y-4">
                    <ATMTextarea label="Short Description" name="shortDescription" rows={2} value={values.shortDescription} onChange={handleChange} />
                    <ATMTextarea label="Detailed Overview" name="detailedDescription" rows={3} value={values.detailedDescription} onChange={handleChange} />
                    <ATMTextarea label="Highlights (one per line)" name="highlightsText" rows={4} value={values.highlightsText} onChange={handleChange} />
                    <div className="grid sm:grid-cols-2 gap-4">
                      <ATMTextarea label="Inclusions (one per line)" name="inclusionsText" rows={4} value={values.inclusionsText} onChange={handleChange} />
                      <ATMTextarea label="Exclusions (one per line)" name="exclusionsText" rows={4} value={values.exclusionsText} onChange={handleChange} />
                    </div>
                  </div>
                )}

                {formTab === 'media' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-end gap-3">
                      <div className="flex-1 min-w-[200px]">
                        <ATMTextField label="Hero Image URL" name="heroImageUrl" value={values.heroImageUrl} onChange={handleChange} placeholder="/images/expeditions/..." />
                      </div>
                      <ATMButton
                        type="button"
                        variant="outline"
                        leftIcon={<ImageIcon className="h-3.5 w-3.5" />}
                        onClick={() => setPickerCb(() => (url: string) => setFieldValue('heroImageUrl', url))}
                      >
                        Pick Image
                      </ATMButton>
                      {values.heroImageUrl && (
                        <img
                          src={resolvePublicAssetPreviewUrl(values.heroImageUrl)}
                          alt={values.name || 'Preview'}
                          className="h-10 w-16 rounded-md object-cover border border-line shrink-0"
                        />
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-ink">Gallery Image Paths (one per line)</span>
                        <ATMButton
                          type="button"
                          size="sm"
                          variant="ghost"
                          leftIcon={<ImageIcon className="h-3.5 w-3.5" />}
                          onClick={() =>
                            setPickerCb(() => (url: string) =>
                              setFieldValue(
                                'galleryText',
                                values.galleryText ? `${values.galleryText}\n${url}` : url
                              )
                            )
                          }
                        >
                          + Append Image
                        </ATMButton>
                      </div>
                      <ATMTextarea name="galleryText" rows={5} value={values.galleryText} onChange={handleChange} />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-line">
                      <ATMTextField label="SEO Title" name="seoTitle" value={values.seoTitle} onChange={handleChange} />
                      <ATMTextField label="SEO Description" name="seoDescription" value={values.seoDescription} onChange={handleChange} />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-line">
                <ATMButton variant="secondary" onClick={() => setExpModalOpen(false)}>
                  Cancel
                </ATMButton>
                <ATMButton type="submit" isLoading={isSubmitting}>
                  Save Expedition
                </ATMButton>
              </div>
            </Form>
          )}
        </Formik>
      </ATMModal>

      <ATMDrawer
        open={Boolean(itineraryExp)}
        onClose={() => setItineraryExp(null)}
        title={`Itinerary — ${itineraryExp?.name ?? ''}`}
      >
        <div className="space-y-6">
          <div className="rounded-lg border border-primary/20 bg-primary/5 px-3.5 py-2.5 text-xs text-ink">
            Tip: Fill the <strong>Elevation</strong> field (e.g. <code>5,359 m</code>) on days to automatically plot the live interactive SVG Elevation Profile on the website.
          </div>
          <div className="space-y-2.5">
            {itineraryLoading || itineraryFetching ? (
              <ListRowsSkeleton rows={5} compact framed={false} />
            ) : days.map((d, idx) => (
              <div key={d.id} className="p-3.5 rounded-xl border border-line bg-ivory/40 flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-primary uppercase">Day {d.dayNumber}</p>
                  <p className="text-sm font-medium text-ink">{d.title}</p>
                  {(d.startingPoint || d.endingPoint) && (
                    <p className="text-xs text-muted mt-0.5">
                      {d.startingPoint || '?'} → {d.endingPoint || '?'}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <ATMButton variant="ghost" size="sm" onClick={() => handleMoveDay(idx, -1)} disabled={idx === 0}>
                    <ArrowUp className="h-3.5 w-3.5" />
                  </ATMButton>
                  <ATMButton
                    variant="ghost"
                    size="sm"
                    onClick={() => handleMoveDay(idx, 1)}
                    disabled={idx === days.length - 1}
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </ATMButton>
                  <ATMButton variant="ghost" size="sm" onClick={() => setEditingDay(d)}>
                    <Edit2 className="h-3.5 w-3.5" />
                  </ATMButton>
                  <ATMButton
                    variant="ghost"
                    size="sm"
                    title="Duplicate Day"
                    onClick={async () => {
                      if (!itineraryExp) return;
                      try {
                        await duplicateDay({ expeditionId: itineraryExp.id, dayId: d.id }).unwrap();
                        toast.success('Day duplicated.');
                        void triggerWebsiteRevalidate();
                      } catch (err) {
                        toast.error(extractApiError(err).message);
                      }
                    }}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </ATMButton>
                  <ATMButton
                    variant="ghost"
                    size="sm"
                    title="Delete Day"
                    onClick={async () => {
                      if (!itineraryExp) return;
                      try {
                        await deleteDay({ expeditionId: itineraryExp.id, dayId: d.id }).unwrap();
                        toast.success('Day deleted.');
                        void triggerWebsiteRevalidate();
                      } catch (err) {
                        toast.error(extractApiError(err).message);
                      }
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-danger" />
                  </ATMButton>
                </div>
              </div>
            ))}
          </div>

          <PermissionGuard permission={PERMISSIONS.EXPEDITIONS_UPDATE}>
            <div className="border-t border-line pt-4">
              <h4 className="text-sm font-semibold text-ink mb-3">
                {editingDay ? `Edit Day ${editingDay.dayNumber}` : 'Add Itinerary Day'}
              </h4>
              <Formik
                enableReinitialize
                initialValues={{
                  dayNumber: editingDay?.dayNumber ?? days.length + 1,
                  title: editingDay?.title ?? '',
                  description: editingDay?.description ?? '',
                  startingPoint: editingDay?.startingPoint ?? '',
                  endingPoint: editingDay?.endingPoint ?? '',
                  distanceKm: editingDay?.distanceKm ?? (null as number | null),
                  travelDuration: editingDay?.travelDuration ?? '',
                  elevation: editingDay?.elevation ?? '',
                  accommodation: editingDay?.accommodation ?? '',
                  meals: editingDay?.meals ?? '',
                  importantNotes: editingDay?.importantNotes ?? '',
                }}
                validationSchema={itineraryDaySchema}
                onSubmit={async (values, { resetForm, setSubmitting }) => {
                  if (!itineraryExp) return;
                  try {
                    const body = {
                      ...values,
                      distanceKm: values.distanceKm ? Number(values.distanceKm) : null,
                    };
                    if (editingDay) {
                      await updateDay({ expeditionId: itineraryExp.id, dayId: editingDay.id, body }).unwrap();
                      toast.success('Itinerary day updated.');
                      setEditingDay(null);
                      void triggerWebsiteRevalidate();
                    } else {
                      await createDay({ expeditionId: itineraryExp.id, body }).unwrap();
                      toast.success('Itinerary day added.');
                      void triggerWebsiteRevalidate();
                      resetForm();
                    }
                  } catch (err) {
                    toast.error(extractApiError(err).message);
                  } finally {
                    setSubmitting(false);
                  }
                }}
              >
                {({ values, errors, touched, handleChange, setFieldValue, isSubmitting }) => (
                  <Form className="space-y-3">
                    <div className="grid grid-cols-3 gap-3">
                      <ATMTextField
                        label="Day #"
                        name="dayNumber"
                        type="number"
                        value={String(values.dayNumber)}
                        onChange={(e) => setFieldValue('dayNumber', Number(e.target.value))}
                      />
                      <div className="col-span-2">
                        <ATMTextField
                          label="Day Title"
                          name="title"
                          requiredMark
                          value={values.title}
                          onChange={handleChange}
                          error={errors.title}
                          touched={touched.title}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <ATMTextField label="From" name="startingPoint" value={values.startingPoint} onChange={handleChange} />
                      <ATMTextField label="To" name="endingPoint" value={values.endingPoint} onChange={handleChange} />
                      <ATMTextField
                        label="Distance (km)"
                        name="distanceKm"
                        type="number"
                        value={values.distanceKm ? String(values.distanceKm) : ''}
                        onChange={(e) => setFieldValue('distanceKm', e.target.value ? Number(e.target.value) : null)}
                      />
                      <ATMTextField label="Elevation" name="elevation" placeholder="e.g. 3,850 m" value={values.elevation} onChange={handleChange} />
                      <ATMTextField label="Accommodation" name="accommodation" value={values.accommodation} onChange={handleChange} />
                      <ATMTextField label="Meals" name="meals" placeholder="e.g. Breakfast & Dinner" value={values.meals} onChange={handleChange} />
                    </div>
                    <ATMTextarea label="Notes / Description" name="description" rows={2} value={values.description} onChange={handleChange} />
                    <div className="flex gap-2">
                      {editingDay && (
                        <ATMButton variant="secondary" size="sm" onClick={() => setEditingDay(null)}>
                          Cancel Edit
                        </ATMButton>
                      )}
                      <ATMButton type="submit" size="sm" isLoading={isSubmitting}>
                        {editingDay ? 'Update Day' : 'Add Day'}
                      </ATMButton>
                    </div>
                  </Form>
                )}
              </Formik>
            </div>
          </PermissionGuard>
        </div>
      </ATMDrawer>

      <ATMModal
        open={Boolean(versionsExp)}
        onClose={() => setVersionsExp(null)}
        title={`Version History — ${versionsExp?.name ?? ''}`}
      >
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {versionsLoading || versionsFetching ? (
            <ListRowsSkeleton rows={4} compact framed={false} />
          ) : (versionsRes?.data ?? []).length === 0 ? (
            <p className="text-sm text-muted">No prior archived versions yet. Edits automatically snapshot previous revisions.</p>
          ) : (
            (versionsRes?.data ?? []).map((v) => (
              <div key={v.id} className="p-3 rounded-xl border border-line bg-ivory/40">
                <div className="flex justify-between text-xs font-medium text-ink mb-1">
                  <span>Revision v{v.versionNumber}</span>
                  <span className="text-muted">{new Date(v.createdAtUtc).toLocaleString()}</span>
                </div>
                <pre className="text-xs text-muted whitespace-pre-wrap break-all">{v.snapshotJson}</pre>
              </div>
            ))
          )}
        </div>
      </ATMModal>

      <ConfirmDialog
        open={Boolean(deletingExp)}
        onClose={() => setDeletingExp(null)}
        title="Delete Expedition"
        description={`Soft-delete '${deletingExp?.name}'?`}
        isLoading={isDeletingExp}
        onConfirm={async () => {
          if (!deletingExp) return;
          try {
            await deleteExp(deletingExp.id).unwrap();
            toast.success('Expedition deleted.');
            void triggerWebsiteRevalidate();
            setDeletingExp(null);
          } catch (err) {
            toast.error(extractApiError(err).message);
          }
        }}
      />

      <MediaPickerModal
        open={Boolean(pickerCb)}
        onClose={() => setPickerCb(null)}
        uploadCategory="expedition"
        onSelect={(url) => {
          if (pickerCb) pickerCb(url);
        }}
      />
    </div>
  );
};
