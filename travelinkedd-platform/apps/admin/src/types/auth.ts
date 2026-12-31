export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  mustChangePassword: boolean;
  roles: string[];
  permissions: string[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthPublicResponse {
  accessToken: string;
  expiresAtUtc: string;
  user: UserProfile;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface UserSession {
  id: string;
  ipAddress?: string;
  userAgent?: string;
  lastActivityAtUtc: string;
  expiresAtUtc: string;
  isRevoked: boolean;
}
