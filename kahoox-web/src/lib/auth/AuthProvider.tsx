import { useCallback, useEffect, useMemo, type ReactNode } from 'react'
import useSWR, { useSWRConfig } from 'swr'
import { authApi } from '../api/auth'
import { ApiError } from '../api/http'
import { apiKeys } from '../api/keys'
import type {
  AuthOut,
  LoginIn,
  RegisterIn,
  UserOut,
  UserUpdateIn,
} from '../api/types'
import { AuthContext, type AuthContextValue } from './authContext'
import { clearHostToken, getHostToken, setHostToken } from './token'

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data, error, isLoading, mutate } = useSWR<UserOut>(
    apiKeys.me,
    authApi.me,
    {
      isPaused: () => !getHostToken(),
      revalidateOnFocus: false,
      shouldRetryOnError: false,
    },
  )
  const { mutate: mutateAll } = useSWRConfig()

  useEffect(() => {
    if (error instanceof ApiError && error.status === 401) {
      clearHostToken()
      void mutate(undefined, { revalidate: false })
    }
  }, [error, mutate])

  const applyAuth = useCallback(
    (auth: AuthOut) => {
      setHostToken(auth.token)
      void mutateAll(() => true, undefined, { revalidate: false })
      void mutate(auth.user, { revalidate: false })
      return auth.user
    },
    [mutate, mutateAll],
  )

  const login = useCallback(
    async (payload: LoginIn) => applyAuth(await authApi.login(payload)),
    [applyAuth],
  )

  const register = useCallback(
    async (payload: RegisterIn) => applyAuth(await authApi.register(payload)),
    [applyAuth],
  )

  const updateProfile = useCallback(
    async (payload: UserUpdateIn) => {
      const user = await authApi.updateMe(payload)
      void mutate(user, { revalidate: false })
      return user
    },
    [mutate],
  )

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      // Token vencido o backend caído: igual cerramos la sesión local.
    } finally {
      clearHostToken()
      void mutateAll(() => true, undefined, { revalidate: false })
      void mutate(undefined, { revalidate: false })
    }
  }, [mutate, mutateAll])

  const value = useMemo<AuthContextValue>(
    () => ({
      user: data ?? null,
      isLoading: Boolean(getHostToken()) && isLoading,
      login,
      register,
      updateProfile,
      logout,
    }),
    [data, isLoading, login, register, updateProfile, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
