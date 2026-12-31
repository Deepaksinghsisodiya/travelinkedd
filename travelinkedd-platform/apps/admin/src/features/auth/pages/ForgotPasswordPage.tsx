import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Formik, Form } from 'formik';
import { toast } from 'sonner';
import { ATMTextField } from '@/components/atoms/ATMTextField';
import { ATMButton } from '@/components/atoms/ATMButton';
import { forgotPasswordSchema } from '@/validations/authSchemas';
import { useForgotPasswordMutation } from '@/redux/services/authApi';
import { extractApiError } from '@/utils/apiError';

export const ForgotPasswordPage: React.FC = () => {
  const [forgotPassword] = useForgotPasswordMutation();
  const [sent, setSent] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Reset your password</h1>
        <p className="text-sm text-muted mt-1">
          Enter your staff email address to receive a password reset token.
        </p>
      </div>

      {sent ? (
        <div className="bg-ivory border border-line rounded-xl p-5 space-y-3 text-sm text-ink">
          <p>If an account exists for that email, reset instructions have been queued.</p>
          <Link to="/login" className="text-xs font-semibold text-primary hover:underline inline-block">
            Return to Sign In
          </Link>
        </div>
      ) : (
        <Formik
          initialValues={{ email: '' }}
          validationSchema={forgotPasswordSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              await forgotPassword(values).unwrap();
              setSent(true);
              toast.success('Reset instructions requested');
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
                label="Staff Email"
                name="email"
                type="email"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.email}
                touched={touched.email}
                requiredMark
              />
              <ATMButton type="submit" className="w-full" isLoading={isSubmitting}>
                Send Reset Link
              </ATMButton>
              <div className="text-center">
                <Link to="/login" className="text-xs text-muted hover:text-primary">
                  Back to Sign In
                </Link>
              </div>
            </Form>
          )}
        </Formik>
      )}
    </div>
  );
};
