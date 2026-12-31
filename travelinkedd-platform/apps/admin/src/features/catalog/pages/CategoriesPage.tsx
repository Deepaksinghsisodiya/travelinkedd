import React, { useMemo, useState } from 'react';
import { triggerWebsiteRevalidate } from '@/utils/websiteSync';
import { Formik, Form } from 'formik';
import type { ColumnDef } from '@tanstack/react-table';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/data-display/DataTable';
import { ATMButton } from '@/components/atoms/ATMButton';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { ATMTextField } from '@/components/atoms/ATMTextField';
import { ATMTextarea } from '@/components/atoms/ATMTextarea';
import { ATMCheckbox } from '@/components/atoms/ATMCheckbox';
import { ATMModal } from '@/components/atoms/ATMModal';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { PermissionGuard } from '@/app/guards/RouteGuards';
import { PERMISSIONS } from '@/constants/permissions';
import { extractApiError } from '@/utils/apiError';
import { categorySchema } from '@/validations/catalogSchemas';
import {
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useGetCategoriesQuery,
  useUpdateCategoryMutation,
} from '@/redux/services/catalogApi';
import type { CategoryDto } from '@/types/catalog';

const slugify = (v: string) =>
  v
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const CategoriesPage: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryDto | null>(null);
  const [deleting, setDeleting] = useState<CategoryDto | null>(null);

  const { data, isLoading } = useGetCategoriesQuery();
  const [createCategory] = useCreateCategoryMutation();
  const [updateCategory] = useUpdateCategoryMutation();
  const [deleteCategory, { isLoading: isDeleting }] = useDeleteCategoryMutation();

  const columns = useMemo<ColumnDef<CategoryDto, unknown>[]>(
    () => [
      {
        header: 'Order',
        accessorKey: 'displayOrder',
      },
      {
        header: 'Category',
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-ink">{row.original.name}</p>
            <p className="text-xs text-muted">{row.original.slug}</p>
          </div>
        ),
      },
      {
        header: 'Status',
        cell: ({ row }) => (
          <ATMBadge variant={row.original.isActive ? 'success' : 'default'}>
            {row.original.isActive ? 'Active' : 'Inactive'}
          </ATMBadge>
        ),
      },
      {
        header: 'Actions',
        cell: ({ row }) => (
          <PermissionGuard permission={PERMISSIONS.DESTINATIONS_MANAGE}>
            <div className="flex gap-1.5">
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
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expedition Categories"
        subtitle="Motorcycle, 4WD Self-Drive, Guided Himalayan, Luxury, and Private categories."
        actions={
          <PermissionGuard permission={PERMISSIONS.DESTINATIONS_MANAGE}>
            <ATMButton
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
            >
              Add Category
            </ATMButton>
          </PermissionGuard>
        }
      />

      <DataTable data={data?.data ?? []} columns={columns} isLoading={isLoading} />

      <ATMModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Category — ${editing.name}` : 'Create Category'}
      >
        <Formik
          enableReinitialize
          initialValues={{
            name: editing?.name ?? '',
            slug: editing?.slug ?? '',
            description: editing?.description ?? '',
            featuredImageUrl: editing?.featuredImageUrl ?? '',
            displayOrder: editing?.displayOrder ?? 1,
            isActive: editing?.isActive ?? true,
            seoTitle: editing?.seoTitle ?? '',
            seoDescription: editing?.seoDescription ?? '',
          }}
          validationSchema={categorySchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              if (editing) {
                await updateCategory({ id: editing.id, body: values }).unwrap();
                toast.success('Category updated.');
              } else {
                await createCategory(values).unwrap();
                toast.success('Category created.');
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
              <ATMTextField
                label="Category Name"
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
                label="Display Order"
                name="displayOrder"
                type="number"
                value={String(values.displayOrder)}
                onChange={(e) => setFieldValue('displayOrder', Number(e.target.value))}
              />
              <ATMTextarea label="Description" name="description" value={values.description} onChange={handleChange} />
              <ATMCheckbox
                name="isActive"
                label="Category Active"
                checked={values.isActive}
                onChange={(e) => setFieldValue('isActive', e.target.checked)}
              />
              <div className="flex justify-end gap-2">
                <ATMButton variant="secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </ATMButton>
                <ATMButton type="submit" isLoading={isSubmitting}>
                  Save Category
                </ATMButton>
              </div>
            </Form>
          )}
        </Formik>
      </ATMModal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete Category"
        description={`Delete '${deleting?.name}'? Categories linked to expeditions cannot be removed.`}
        isLoading={isDeleting}
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await deleteCategory(deleting.id).unwrap();
            toast.success('Category deleted.');
            void triggerWebsiteRevalidate();
            setDeleting(null);
          } catch (err) {
            toast.error(extractApiError(err).message);
          }
        }}
      />
    </div>
  );
};
