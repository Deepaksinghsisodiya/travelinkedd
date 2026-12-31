import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Formik, Form } from 'formik';
import { toast } from 'sonner';
import { ATMTextField } from '@/components/atoms/ATMTextField';
import { ATMButton } from '@/components/atoms/ATMButton';
import { PageHeader } from '@/components/shared/PageHeader';
import { changePasswordSchema } from '@/validations/authSchemas';
import { useChangePasswordMutation, useGetMeQuery } from '@/redux/services/authApi';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setUserProfile } from '@/redux/slices/authSlice';
import { extractApiError } from '@/utils/apiError';

export const ChangePasswordPage: React.FC = () => {
  const user = useAppSelector((s) => s.auth.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [changePassword] = useChangePasswordMutation();
  const { refetch } = useGetMeQuery();

  return (
    <div className="max-w-xl mx-auto">
      <PageHeader
        title="Change Password"
        subtitle={
          user?.mustChangePassword
            ? 'Password change is required before accessing Travelinkedd modules.'
            : 'Update your account password.'
        }
      />

      <div className="bg-surface border border-line rounded-lg p-5 sm:p-6">
        <Formik
          initialValues={{ currentPassword: '', newPassword: '', confirmPassword: '' }}
          validationSchema={changePasswordSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              await changePassword({
                currentPassword: values.currentPassword,
                newPassword: values.newPassword,
              }).unwrap();
              const updated = await refetch().unwrap();
              if (updated.data) dispatch(setUserProfile(updated.data));
              toast.success('Password updated successfully');
              navigate('/dashboard');
            } catch (err) {
              toast.error(extractApiError(err).message);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ values, errors, touched, handleChange, handleBlur, isSubmitting }) => (
            <Form className="space-y-4" noValidate>
              <ATMTextField
                label="Current Password"
                name="currentPassword"
                type="password"
                value={values.currentPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.currentPassword}
                touched={touched.currentPassword}
                requiredMark
              />
              <ATMTextField
                label="New Password"
                name="newPassword"
                type="password"
                value={values.newPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.newPassword}
                touched={touched.newPassword}
                requiredMark
              />
              <ATMTextField
                label="Confirm New Password"
                name="confirmPassword"
                type="password"
                value={values.confirmPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.confirmPassword}
                touched={touched.confirmPassword}
                requiredMark
              />
              <ATMButton type="submit" isLoading={isSubmitting}>
                Update Password
              </ATMButton>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};
