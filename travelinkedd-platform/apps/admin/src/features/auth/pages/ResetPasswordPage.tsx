import React from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Formik, Form } from 'formik';
import { toast } from 'sonner';
import { ATMTextField } from '@/components/atoms/ATMTextField';
import { ATMButton } from '@/components/atoms/ATMButton';
import { resetPasswordSchema } from '@/validations/authSchemas';
import { useResetPasswordMutation } from '@/redux/services/authApi';
import { extractApiError } from '@/utils/apiError';

export const ResetPasswordPage: React.FC = () => {
  const [params] = useSearchParams();
  const [resetPassword] = useResetPasswordMutation();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Set a new password</h1>
        <p className="text-sm text-muted mt-1">
          Minimum 10 characters with uppercase, lowercase, digit, and special character.
        </p>
      </div>

      <Formik
        initialValues={{
          token: params.get('token') || '',
          newPassword: '',
          confirmPassword: '',
        }}
        validationSchema={resetPasswordSchema}
        onSubmit={async (values, { setSubmitting }) => {
          try {
            await resetPassword({ token: values.token, newPassword: values.newPassword }).unwrap();
            toast.success('Password reset successfully. Please sign in.');
            navigate('/login');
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
              label="Reset Token"
              name="token"
              value={values.token}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.token}
              touched={touched.token}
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
            <ATMButton type="submit" className="w-full" isLoading={isSubmitting}>
              Reset Password
            </ATMButton>
            <div className="text-center">
              <Link to="/login" className="text-xs text-muted hover:text-primary">
                Back to Sign In
              </Link>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};
