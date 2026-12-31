import * as Yup from 'yup';

export const loginSchema = Yup.object({
  email: Yup.string().email('Enter a valid email address').required('Email is required'),
  password: Yup.string().min(6, 'Minimum 6 characters').required('Password is required'),
});

export const forgotPasswordSchema = Yup.object({
  email: Yup.string().email('Enter a valid email address').required('Email is required'),
});

const strongPasswordRule = Yup.string()
  .min(10, 'Password must be at least 10 characters')
  .matches(/[A-Z]/, 'Include at least one uppercase letter')
  .matches(/[a-z]/, 'Include at least one lowercase letter')
  .matches(/[0-9]/, 'Include at least one digit')
  .matches(/[^a-zA-Z0-9]/, 'Include at least one special character')
  .required('Password is required');

export const resetPasswordSchema = Yup.object({
  token: Yup.string().required('Reset token is required'),
  newPassword: strongPasswordRule,
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('newPassword')], 'Passwords do not match')
    .required('Confirm your new password'),
});

export const changePasswordSchema = Yup.object({
  currentPassword: Yup.string().required('Current password is required'),
  newPassword: strongPasswordRule,
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('newPassword')], 'Passwords do not match')
    .required('Confirm your new password'),
});
