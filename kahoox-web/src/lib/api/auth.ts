import { apiRequest } from './http'
import type {
  AuthOut,
  ChangePasswordIn,
  LoginIn,
  OkOut,
  RegisterIn,
  UserOut,
  UserUpdateIn,
} from './types'

export const authApi = {
  register: (payload: RegisterIn) =>
    apiRequest<AuthOut>('/api/auth/register', {
      method: 'POST',
      body: payload,
    }),

  login: (payload: LoginIn) =>
    apiRequest<AuthOut>('/api/auth/login', {
      method: 'POST',
      body: payload,
    }),

  me: () => apiRequest<UserOut>('/api/auth/me'),

  updateMe: (payload: UserUpdateIn) =>
    apiRequest<UserOut>('/api/auth/me', {
      method: 'PATCH',
      body: payload,
    }),

  changePassword: (payload: ChangePasswordIn) =>
    apiRequest<OkOut>('/api/auth/change-password', {
      method: 'POST',
      body: payload,
    }),

  logout: () =>
    apiRequest<OkOut>('/api/auth/logout', {
      method: 'POST',
    }),
}
