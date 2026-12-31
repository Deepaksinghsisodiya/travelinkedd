import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Formik, Form } from 'formik';
import type { ColumnDef } from '@tanstack/react-table';
import { CheckCircle, Edit2, Globe, History, Image as ImageIcon, MailCheck, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/data-display/DataTable';
import { ATMButton } from '@/components/atoms/ATMButton';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { ATMTextField } from '@/components/atoms/ATMTextField';
import { ATMSelectField } from '@/components/atoms/ATMSelectField';
import { ATMTextarea } from '@/components/atoms/ATMTextarea';
import { ATMModal } from '@/components/atoms/ATMModal';
import { ListRowsSkeleton } from '@/components/atoms/ATMSkeleton';
import { ATMCheckbox } from '@/components/atoms/ATMCheckbox';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { RichTextEditor } from '@/components/forms/RichTextEditor';
import { MediaPickerModal } from '@/components/cms/MediaPickerModal';
import { extractApiError } from '@/utils/apiError';
import { resolvePublicAssetPreviewUrl, triggerWebsiteRevalidate } from '@/utils/websiteSync';
import {
  useCreateCmsEntryMutation,
  useDeleteCmsEntryMutation,
  useGetCmsEntriesQuery,
  useGetCmsVersionsQuery,
  useGetNotificationHistoryQuery,
  useGetNotificationTemplatesQuery,
  usePublishCmsEntryMutation,
  useRestoreCmsVersionMutation,
  useSendTestNotificationMutation,
  useUpdateCmsEntryMutation,
  useUpdateNotificationTemplateMutation,
} from '@/redux/services/cmsOperationsSystemApi';
import { PUBLICATION_STATUS_LABELS, type PublicationStatus } from '@/types/catalog';
import type { CmsEntryDto, NotificationTemplateDto } from '@/types/cmsOperationsSystem';

const CMS_TYPE_OPTIONS = [
  { value: '', label: 'All Editorial Entries' },
  { value: 'Blog', label: 'Journal / Blogs' },
  { value: 'Testimonial', label: 'Testimonials' },
  { value: 'Faq', label: 'FAQs' },
];

const EDITORIAL_TYPES = new Set(['Blog', 'Testimonial', 'Faq']);

function parseBlogMeta(raw?: string | null): { date: string; readTime: string; image: string; author: string } {
  const defaults = {
    date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    readTime: '3 min read',
    image: '/images/hero/intro-expeditions.png',
    author: 'Travelinkedd Editorial',
  };
  if (!raw?.trim()) return defaults;
  try {
    const parsed = JSON.parse(raw) as Partial<typeof defaults>;
    return {
      date: parsed.date || defaults.date,
      readTime: parsed.readTime || defaults.readTime,
      image: parsed.image || defaults.image,
      author: parsed.author || defaults.author,
    };
  } catch {
    return defaults;
  }
}

export const CmsPage: React.FC = () => {
  const [tab, setTab] = useState<'content' | 'notifications'>('content');
  const [typeFilter, setTypeFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CmsEntryDto | null>(null);
  const [deleting, setDeleting] = useState<CmsEntryDto | null>(null);
  const [versionsTarget, setVersionsTarget] = useState<CmsEntryDto | null>(null);
  const [testingTpl, setTestingTpl] = useState<NotificationTemplateDto | null>(null);
  const [editingTpl, setEditingTpl] = useState<NotificationTemplateDto | null>(null);
  const [pickerCb, setPickerCb] = useState<((url: string) => void) | null>(null);

  const { data: cmsRes, isLoading, isFetching } = useGetCmsEntriesQuery({ contentType: typeFilter || undefined });
  const editorialEntries = useMemo(
    () => (cmsRes?.data ?? []).filter((e) => (typeFilter ? true : EDITORIAL_TYPES.has(e.contentType))),
    [cmsRes, typeFilter]
  );
  const {
    data: versionsRes,
    isLoading: versionsLoading,
    isFetching: versionsFetching,
  } = useGetCmsVersionsQuery(versionsTarget?.id ?? '', { skip: !versionsTarget });
  const { data: tplsRes, isLoading: tplsLoading } = useGetNotificationTemplatesQuery();
  const { data: notifHistoryRes, isLoading: histLoading } = useGetNotificationHistoryQuery();

  const [createCms] = useCreateCmsEntryMutation();
  const [updateCms] = useUpdateCmsEntryMutation();
  const [publishCms] = usePublishCmsEntryMutation();
  const [restoreVersion] = useRestoreCmsVersionMutation();
  const [deleteCms, { isLoading: isDeletingCms }] = useDeleteCmsEntryMutation();
  const [sendTest] = useSendTestNotificationMutation();
  const [updateTemplate] = useUpdateNotificationTemplateMutation();

  const columns = useMemo<ColumnDef<CmsEntryDto, unknown>[]>(
    () => [
      {
        header: 'Title',
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-ink">{row.original.title}</p>
            <p className="text-xs text-muted">
              {row.original.contentType} • /{row.original.slug}
              {row.original.subtitle ? ` • ${row.original.subtitle}` : ''}
            </p>
          </div>
        ),
      },
      {
        header: 'Order',
        cell: ({ row }) => <span className="text-xs text-muted tabular-nums">#{row.original.displayOrder}</span>,
      },
      {
        header: 'Status',
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            <ATMBadge variant={row.original.status === 1 ? 'success' : 'warning'}>
              {PUBLICATION_STATUS_LABELS[row.original.status]}
            </ATMBadge>
            <span className="text-xs text-muted">v{row.original.versionNumber}</span>
          </div>
        ),
      },
      {
        header: 'Actions',
        cell: ({ row }) => (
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
            {row.original.status !== 1 && (
              <ATMButton
                variant="ghost"
                size="sm"
                title="Publish"
                onClick={async () => {
                  try {
                    await publishCms(row.original.id).unwrap();
                    void triggerWebsiteRevalidate();
                    toast.success('Entry published & website synced.');
                  } catch (err) {
                    toast.error(extractApiError(err).message);
                  }
                }}
              >
                <CheckCircle className="h-3.5 w-3.5 text-success" />
              </ATMButton>
            )}
            <ATMButton variant="ghost" size="sm" title="Versions" onClick={() => setVersionsTarget(row.original)}>
              <History className="h-3.5 w-3.5" />
            </ATMButton>
            <ATMButton
              variant="ghost"
              size="sm"
              title="Delete CMS Entry"
              onClick={() => setDeleting(row.original)}
            >
              <Trash2 className="h-3.5 w-3.5 text-danger" />
            </ATMButton>
          </div>
        ),
      },
    ],
    [publishCms]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="CMS & Notifications"
        subtitle="Manage Travelinkedd Journal dispatches, Testimonials, FAQs & automated notification templates."
        actions={
          tab === 'content' && (
            <ATMButton
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
            >
              Create Content Entry
            </ATMButton>
          )
        }
      />

      <div className="saas-card px-4 py-3 flex flex-wrap items-center justify-between gap-3 bg-primary/5 border-primary/20">
        <p className="text-xs text-ink">
          Hero banners, homepage story/inbound strips, navigation mega-menu, gallery, About, Founder &amp; Legal pages are edited visually inside Website Studio.
        </p>
        <Link
          to="/website-builder"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline shrink-0"
        >
          <Globe className="h-3.5 w-3.5" />
          Open Website Studio →
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-line bg-surface p-1">
          <button
            type="button"
            onClick={() => setTab('content')}
            className={`px-4 py-2 text-xs font-medium rounded-lg ${tab === 'content' ? 'bg-primary text-white' : 'text-muted'}`}
          >
            Editorial CMS ({editorialEntries.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('notifications')}
            className={`px-4 py-2 text-xs font-medium rounded-lg ${tab === 'notifications' ? 'bg-primary text-white' : 'text-muted'}`}
          >
            Notification Engine
          </button>
        </div>

        {tab === 'content' && (
          <div className="flex flex-wrap gap-1.5">
            {CMS_TYPE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setTypeFilter(opt.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  typeFilter === opt.value
                    ? 'bg-primary text-white border-primary'
                    : 'bg-surface border-line text-muted hover:text-ink'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === 'content' ? (
        <DataTable
          data={editorialEntries}
          columns={columns}
          isLoading={isLoading || (isFetching && editorialEntries.length === 0)}
        />
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="saas-card p-5 space-y-3">
            <h3 className="text-sm font-semibold text-ink">Notification Templates</h3>
            {tplsLoading ? (
              <ListRowsSkeleton rows={4} compact framed={false} />
            ) : (tplsRes?.data ?? []).map((t) => (
              <div key={t.id} className="p-3.5 rounded-xl border border-line bg-ivory/40 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-semibold text-primary uppercase">
                      {t.templateKey} • {t.channel}
                    </p>
                    <ATMBadge dot variant={t.isActive ? 'success' : 'default'}>
                      {t.isActive ? 'Active' : 'Disabled'}
                    </ATMBadge>
                  </div>
                  <p className="text-sm font-medium text-ink mt-1">{t.subject}</p>
                  <p className="text-xs text-muted mt-1">{t.bodyTemplate}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <ATMButton size="sm" variant="ghost" title="Edit Template" onClick={() => setEditingTpl(t)}>
                    <Edit2 className="h-3.5 w-3.5" />
                  </ATMButton>
                  <ATMButton size="sm" variant="outline" leftIcon={<MailCheck className="h-3.5 w-3.5" />} onClick={() => setTestingTpl(t)}>
                    Test
                  </ATMButton>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-surface border border-line rounded-lg p-5 space-y-3">
            <h3 className="text-sm font-semibold text-ink">Dispatch History</h3>
            {histLoading ? (
              <ListRowsSkeleton rows={4} compact framed={false} />
            ) : (notifHistoryRes?.data ?? []).length === 0 ? (
              <p className="text-xs text-muted">No notifications queued yet.</p>
            ) : (
              (notifHistoryRes?.data ?? []).map((n) => (
                <div key={n.id} className="p-3 rounded-md border border-line text-xs flex justify-between">
                  <div>
                    <p className="font-medium text-ink">
                      {n.templateKey} → {n.recipient}
                    </p>
                    <p className="text-muted">{n.subject}</p>
                  </div>
                  <ATMBadge variant="info">{n.status}</ATMBadge>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <ATMModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit CMS — ${editing.title}` : 'Create CMS Entry'} size="xl">
        <Formik
          enableReinitialize
          initialValues={{
            contentType: editing?.contentType ?? (typeFilter || 'Blog'),
            slug: editing?.slug ?? '',
            title: editing?.title ?? '',
            subtitle: editing?.subtitle ?? '',
            summary: editing?.summary ?? '',
            bodyHtml: editing?.bodyHtml ?? '<p></p>',
            blogDate: parseBlogMeta(editing?.metadataJson).date,
            blogReadTime: parseBlogMeta(editing?.metadataJson).readTime,
            blogImage: parseBlogMeta(editing?.metadataJson).image,
            blogAuthor: parseBlogMeta(editing?.metadataJson).author,
            seoTitle: editing?.seoTitle ?? '',
            seoDescription: editing?.seoDescription ?? '',
            canonicalUrl: editing?.canonicalUrl ?? '',
            status: editing?.status ?? (1 as PublicationStatus),
            displayOrder: editing?.displayOrder ?? 1,
          }}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const { blogDate, blogReadTime, blogImage, blogAuthor, ...rest } = values;
              const payload = {
                ...rest,
                metadataJson:
                  values.contentType === 'Blog'
                    ? JSON.stringify({
                        date: blogDate,
                        readTime: blogReadTime,
                        image: blogImage,
                        author: blogAuthor,
                      })
                    : editing?.metadataJson ?? undefined,
                status: Number(values.status) as PublicationStatus,
                displayOrder: Number(values.displayOrder) || 1,
              };
              if (editing) {
                await updateCms({ id: editing.id, body: payload }).unwrap();
                toast.success('CMS entry updated (revision saved).');
              } else {
                await createCms(payload).unwrap();
                toast.success('CMS entry created.');
              }
              await triggerWebsiteRevalidate();
              setModalOpen(false);
            } catch (err) {
              toast.error(extractApiError(err).message);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ values, handleChange, setFieldValue, isSubmitting }) => (
            <Form className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
              <div className="grid sm:grid-cols-3 gap-3">
                <ATMSelectField
                  label="Content Type"
                  name="contentType"
                  disabled={Boolean(editing)}
                  value={values.contentType}
                  onChange={handleChange}
                  options={CMS_TYPE_OPTIONS.filter((o) => o.value !== '')}
                />
                <ATMTextField label="Title / Author / Question" name="title" requiredMark value={values.title} onChange={handleChange} />
                <ATMTextField label="Slug" name="slug" requiredMark value={values.slug} onChange={handleChange} />
                <ATMTextField label="Category / Trip / FAQ Group" name="subtitle" value={values.subtitle} onChange={handleChange} placeholder="e.g. Booking, 4WD Overland, Sikkim" />
                <ATMTextField label="Display Order" name="displayOrder" type="number" value={String(values.displayOrder)} onChange={(e) => setFieldValue('displayOrder', Number(e.target.value))} />
                <ATMSelectField
                  label="Publication Status"
                  name="status"
                  value={String(values.status)}
                  onChange={(e) => setFieldValue('status', Number(e.target.value))}
                  options={Object.entries(PUBLICATION_STATUS_LABELS).map(([k, v]) => ({ value: k, label: v }))}
                />
              </div>

              {values.contentType === 'Blog' && (
                <div className="p-4 rounded-xl border border-line bg-ivory/40 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Journal Dispatch Details
                  </p>
                  <div className="grid sm:grid-cols-3 gap-3">
                    <ATMTextField label="Author" name="blogAuthor" value={values.blogAuthor} onChange={handleChange} />
                    <ATMTextField label="Publish Date" name="blogDate" value={values.blogDate} onChange={handleChange} />
                    <ATMTextField label="Read Time" name="blogReadTime" value={values.blogReadTime} onChange={handleChange} />
                  </div>
                  <div className="flex items-end gap-2">
                    <div className="flex-1">
                      <ATMTextField label="Cover Image URL" name="blogImage" value={values.blogImage} onChange={handleChange} />
                    </div>
                    <ATMButton
                      type="button"
                      variant="outline"
                      leftIcon={<ImageIcon className="h-3.5 w-3.5" />}
                      onClick={() => setPickerCb(() => (url: string) => setFieldValue('blogImage', url))}
                    >
                      Pick Image
                    </ATMButton>
                    {values.blogImage && (
                      <img
                        src={resolvePublicAssetPreviewUrl(values.blogImage)}
                        alt={values.title}
                        className="h-10 w-16 rounded-lg object-cover border border-line shrink-0"
                      />
                    )}
                  </div>
                </div>
              )}

              <ATMTextarea label="Summary / Excerpt" name="summary" rows={2} value={values.summary} onChange={handleChange} />

              <div>
                <label className="block text-xs font-medium text-ink mb-1.5">Rich Content (TipTap Editor)</label>
                <RichTextEditor value={values.bodyHtml} onChange={(html) => setFieldValue('bodyHtml', html)} />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <ATMTextField label="SEO Title" name="seoTitle" value={values.seoTitle} onChange={handleChange} />
                <ATMTextField label="Canonical URL" name="canonicalUrl" value={values.canonicalUrl} onChange={handleChange} />
              </div>

              <div className="flex justify-end gap-2">
                <ATMButton variant="secondary" onClick={() => setModalOpen(false)}>Cancel</ATMButton>
                <ATMButton type="submit" isLoading={isSubmitting}>Save & Publish</ATMButton>
              </div>
            </Form>
          )}
        </Formik>
      </ATMModal>

      <ATMModal open={Boolean(versionsTarget)} onClose={() => setVersionsTarget(null)} title={`Revisions — ${versionsTarget?.title ?? ''}`}>
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {versionsLoading || versionsFetching ? (
            <ListRowsSkeleton rows={4} compact framed={false} />
          ) : (versionsRes?.data ?? []).map((v) => (
            <div key={v.id} className="p-3 rounded-xl border border-line bg-ivory/40 flex items-center justify-between gap-2">
              <div className="text-xs">
                <p className="font-semibold text-ink">
                  Version v{v.versionNumber} — {v.title}
                </p>
                <p className="text-muted">{new Date(v.createdAtUtc).toLocaleString()}</p>
              </div>
              <ATMButton
                size="sm"
                variant="outline"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={async () => {
                  if (!versionsTarget) return;
                  try {
                    await restoreVersion({ id: versionsTarget.id, versionId: v.id }).unwrap();
                    void triggerWebsiteRevalidate();
                    toast.success(`Restored version v${v.versionNumber}.`);
                    setVersionsTarget(null);
                  } catch (err) {
                    toast.error(extractApiError(err).message);
                  }
                }}
              >
                Restore
              </ATMButton>
            </div>
          ))}
        </div>
      </ATMModal>

      <ATMModal open={Boolean(testingTpl)} onClose={() => setTestingTpl(null)} title={`Send Test — ${testingTpl?.templateKey ?? ''}`} size="sm">
        {testingTpl && (
          <Formik
            initialValues={{ recipient: 'info@travelinkedd.com' }}
            onSubmit={async (values, { setSubmitting }) => {
              try {
                await sendTest({ id: testingTpl.id, recipient: values.recipient }).unwrap();
                toast.success('Test notification queued.');
                setTestingTpl(null);
              } catch (err) {
                toast.error(extractApiError(err).message);
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ values, handleChange, isSubmitting }) => (
              <Form className="space-y-4">
                <ATMTextField label="Test Recipient (Email or Phone)" name="recipient" requiredMark value={values.recipient} onChange={handleChange} />
                <div className="flex justify-end gap-2">
                  <ATMButton variant="secondary" onClick={() => setTestingTpl(null)}>Cancel</ATMButton>
                  <ATMButton type="submit" isLoading={isSubmitting}>Queue Test Send</ATMButton>
                </div>
              </Form>
            )}
          </Formik>
        )}
      </ATMModal>

      <ATMModal open={Boolean(editingTpl)} onClose={() => setEditingTpl(null)} title={`Edit Template — ${editingTpl?.templateKey ?? ''}`}>
        {editingTpl && (
          <Formik
            enableReinitialize
            initialValues={{
              subject: editingTpl.subject,
              bodyTemplate: editingTpl.bodyTemplate,
              isActive: editingTpl.isActive,
            }}
            onSubmit={async (values, { setSubmitting }) => {
              try {
                await updateTemplate({ id: editingTpl.id, ...values }).unwrap();
                toast.success('Notification template updated.');
                setEditingTpl(null);
              } catch (err) {
                toast.error(extractApiError(err).message);
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ values, handleChange, setFieldValue, isSubmitting }) => (
              <Form className="space-y-4">
                <ATMTextField label="Subject Line" name="subject" requiredMark value={values.subject} onChange={handleChange} />
                <ATMTextarea label="Message Template Body" name="bodyTemplate" rows={4} value={values.bodyTemplate} onChange={handleChange} />
                <ATMCheckbox
                  name="isActive"
                  label="Template Active"
                  checked={values.isActive}
                  onChange={(e) => setFieldValue('isActive', e.target.checked)}
                />
                <div className="flex justify-end gap-2">
                  <ATMButton variant="secondary" onClick={() => setEditingTpl(null)}>Cancel</ATMButton>
                  <ATMButton type="submit" isLoading={isSubmitting}>Save Template</ATMButton>
                </div>
              </Form>
            )}
          </Formik>
        )}
      </ATMModal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete CMS Entry"
        description={`Delete '${deleting?.title}' (${deleting?.contentType})?`}
        isLoading={isDeletingCms}
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await deleteCms(deleting.id).unwrap();
            void triggerWebsiteRevalidate();
            toast.success('Entry deleted.');
            setDeleting(null);
          } catch (err) {
            toast.error(extractApiError(err).message);
          }
        }}
      />

      <MediaPickerModal
        open={Boolean(pickerCb)}
        onClose={() => setPickerCb(null)}
        uploadCategory="journal"
        onSelect={(url) => {
          if (pickerCb) pickerCb(url);
        }}
      />
    </div>
  );
};
