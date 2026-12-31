import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Formik, Form } from 'formik';
import { LockKeyhole, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { ATMTextField } from '@/components/atoms/ATMTextField';
import { ATMButton } from '@/components/atoms/ATMButton';
import { loginSchema } from '@/validations/authSchemas';
import { useLoginMutation } from '@/redux/services/authApi';
import { useAppDispatch } from '@/redux/hooks';
import { setCredentials } from '@/redux/slices/authSlice';
import { extractApiError } from '@/utils/apiError';

export const LoginPage: React.FC = () => {
  const [login] = useLoginMutation();
  const [authError, setAuthError] = useState<string | null>(null);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-[11px] font-semibold mb-1">
          <ShieldCheck className="h-3.5 w-3.5" />
          Staff Authentication
        </div>
        <h1 className="text-2xl font-semibold text-ink tracking-tight">Sign in to Admin</h1>
        <p className="text-sm text-muted">
          Enter your Travelinkedd staff credentials to access Operations &amp; Website Studio.
        </p>
      </div>

      {authError && (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-xs font-medium text-danger"
        >
          {authError}
        </div>
      )}

      <Formik
        initialValues={{ email: '', password: '' }}
        validationSchema={loginSchema}
        onSubmit={async (values, { setSubmitting, setErrors }) => {
          setAuthError(null);
          try {
            const res = await login(values).unwrap();
            dispatch(setCredentials(res.data));
            toast.success('Welcome back to Travelinkedd');
            navigate(res.data.user.mustChangePassword ? '/change-password' : '/dashboard');
          } catch (err) {
            const { message, fieldErrors } = extractApiError(err);
            if (fieldErrors) setErrors(fieldErrors);
            setAuthError(message);
            toast.error(message);
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ values, errors, touched, handleChange, handleBlur, isSubmitting }) => (
          <Form className="space-y-4" noValidate>
            <ATMTextField
              label="Work Email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="name@travelinkedd.com"
              value={values.email}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.email}
              touched={touched.email}
              requiredMark
            />
            <ATMTextField
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={values.password}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.password}
              touched={touched.password}
              requiredMark
            />

            <div className="flex items-center justify-between pt-0.5">
              <span className="inline-flex items-center gap-1 text-[11px] text-muted">
                <LockKeyhole className="h-3 w-3 text-primary" />
                HttpOnly Refresh Cookie
              </span>
              <Link to="/forgot-password" className="text-xs font-semibold text-primary hover:underline">
                Forgot password?
              </Link>
            </div>

            <ATMButton type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
              Sign In
            </ATMButton>
          </Form>
        )}
      </Formik>
    </div>
  );
};
