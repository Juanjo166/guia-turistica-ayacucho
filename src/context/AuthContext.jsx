import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  fetchOwnProfile,
  getSupabaseAuthClient,
  requestPasswordReset as requestPasswordResetService,
  signIn as signInService,
  signOut as signOutService,
  signUp as signUpService,
  updatePassword as updatePasswordService,
} from '../api/authService.js'
import { isSupabaseConfigured } from '../api/supabaseClient.js'
import { AuthContext } from './authContext.js'
import { applyAuthEvent, initialAuthState } from './authState.js'

export default function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(initialAuthState)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState(null)

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthError({ code: 'AUTH_UNAVAILABLE' })
      setLoading(false)
      return undefined
    }

    const auth = getSupabaseAuthClient()
    let isActive = true
    const { data: { subscription } } = auth.onAuthStateChange((event, session) => {
      if (!isActive) return
      setAuthState((current) => applyAuthEvent(current, event, session))
      setAuthError(null)
      setLoading(false)
    })

    auth.getSession()
      .then(({ data, error }) => {
        if (!isActive) return
        if (error) throw error
        setAuthState((current) => applyAuthEvent(current, 'INITIAL_SESSION', data.session))
      })
      .catch((error) => {
        if (isActive) setAuthError(error)
      })
      .finally(() => {
        if (isActive) setLoading(false)
      })

    return () => {
      isActive = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    let isActive = true
    setProfile(null)

    if (!authState.user) return () => { isActive = false }

    fetchOwnProfile(authState.user.id)
      .then((nextProfile) => {
        if (isActive) setProfile(nextProfile)
      })
      .catch((error) => {
        if (isActive) setAuthError(error)
      })

    return () => { isActive = false }
  }, [authState.user])

  const runAuthAction = useCallback(async (action) => {
    setAuthError(null)
    try {
      return await action()
    } catch (error) {
      setAuthError(error)
      throw error
    }
  }, [])

  const signUp = useCallback((credentials) => runAuthAction(() => signUpService(credentials)), [runAuthAction])
  const signIn = useCallback((credentials) => runAuthAction(() => signInService(credentials)), [runAuthAction])
  const requestPasswordReset = useCallback((email, redirectTo) => runAuthAction(() => requestPasswordResetService(email, redirectTo)), [runAuthAction])
  const updatePassword = useCallback((password) => runAuthAction(() => updatePasswordService(password)), [runAuthAction])
  const signOut = useCallback(async () => {
    await runAuthAction(signOutService)
    setAuthState(initialAuthState)
    setProfile(null)
    setAuthError(null)
  }, [runAuthAction])

  const clearAuthError = useCallback(() => setAuthError(null), [])
  const setConfirmedProfile = useCallback((nextProfile) => {
    setProfile((current) => {
      if (!authState.user || nextProfile?.id !== authState.user.id) return current
      return nextProfile
    })
  }, [authState.user])
  const finishRecovery = useCallback(() => {
    setAuthState((current) => ({ ...current, recoveryMode: false }))
  }, [])

  const value = useMemo(() => ({
    session: authState.session,
    user: authState.user,
    profile,
    loading,
    authError,
    recoveryMode: authState.recoveryMode,
    isConfigured: isSupabaseConfigured,
    signUp,
    signIn,
    signOut,
    requestPasswordReset,
    updatePassword,
    clearAuthError,
    setConfirmedProfile,
    finishRecovery,
  }), [authState, profile, loading, authError, signUp, signIn, signOut, requestPasswordReset, updatePassword, clearAuthError, setConfirmedProfile, finishRecovery])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
