export const initialAuthState = {
  session: null,
  user: null,
  recoveryMode: false,
}

export function applyAuthEvent(state, event, session) {
  if (event === 'SIGNED_OUT') return { ...initialAuthState }

  return {
    session: session ?? null,
    user: session?.user ?? null,
    recoveryMode: event === 'PASSWORD_RECOVERY'
      ? true
      : event === 'USER_UPDATED'
        ? false
        : state.recoveryMode,
  }
}

export function getPrivateAccessState({ loading, user }) {
  if (loading) return 'loading'
  if (!user) return 'restricted'
  return 'authorized'
}
