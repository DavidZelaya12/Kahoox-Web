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

  // Vacía la caché de la sesión anterior sin tocar `/me`; si el vaciado
  // llegara después de escribir el usuario, la guarda se quedaría cargando.
  const clearOtherCaches = useCallback(
    () =>
      mutateAll((key) => key !== apiKeys.me, undefined, { revalidate: false }),
    [mutateAll],
  )

  const applyAuth = useCallback(
    async (auth: AuthOut) => {
      setHostToken(auth.token)
      await clearOtherCaches()
      await mutate(auth.user, { revalidate: false })
      return auth.user
    },
    [mutate, clearOtherCaches],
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
      await clearOtherCaches()
      await mutate(undefined, { revalidate: false })
    }
  }, [mutate, clearOtherCaches])

  const value = useMemo<AuthContextValue>(
    () => ({
      user: data ?? null,
      // SWR deja `isLoading` en true si la petición empezó en pausa (sin
      // token); con el usuario ya en caché no hay nada que esperar.
      isLoading: Boolean(getHostToken()) && !data && isLoading,
      login,
      register,
      updateProfile,
      logout,
    }),
    [data, isLoading, login, register, updateProfile, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
