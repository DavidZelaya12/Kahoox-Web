import { apiRequest } from './http'
import type { AuthOut, LoginIn, OkOut, RegisterIn, UserOut } from './types'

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

  logout: () =>
    apiRequest<OkOut>('/api/auth/logout', {
      method: 'POST',
    }),
}
