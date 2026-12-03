import { createContext } from 'react'
import type { LoginIn, RegisterIn, UserOut, UserUpdateIn } from '../api/types'

export type AuthContextValue = {
  user: UserOut | null
  isLoading: boolean
  login: (payload: LoginIn) => Promise<UserOut>
  register: (payload: RegisterIn) => Promise<UserOut>
  updateProfile: (payload: UserUpdateIn) => Promise<UserOut>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
