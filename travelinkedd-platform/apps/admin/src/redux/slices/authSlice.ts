import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthPublicResponse, UserProfile } from '@/types/auth';

interface AuthState {
  accessToken: string | null;
  user: UserProfile | null;
  initialized: boolean;
}

const initialState: AuthState = {
  accessToken: null,
  user: null,
  initialized: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<AuthPublicResponse>) => {
      state.accessToken = action.payload.accessToken;
      state.user = action.payload.user;
      state.initialized = true;
    },
    setUserProfile: (state, action: PayloadAction<UserProfile>) => {
      state.user = action.payload;
      state.initialized = true;
    },
    clearCredentials: (state) => {
      state.accessToken = null;
      state.user = null;
      state.initialized = true;
    },
    markInitialized: (state) => {
      state.initialized = true;
    },
  },
});

export const { setCredentials, setUserProfile, clearCredentials, markInitialized } = authSlice.actions;
export default authSlice.reducer;
