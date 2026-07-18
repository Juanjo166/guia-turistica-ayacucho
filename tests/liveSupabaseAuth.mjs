import { readFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

function readEnvironment() {
  const entries = readFileSync(new URL('../.env', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#') && line.includes('='))
    .map((line) => {
      const separator = line.indexOf('=')
      const key = line.slice(0, separator).trim()
      const value = line.slice(separator + 1).trim().replace(/^(['"])(.*)\1$/, '$2')
      return [key, value]
    })
  return Object.fromEntries(entries)
}

function memoryStorage() {
  const values = new Map()
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  }
}

function client(url, key, storage = memoryStorage()) {
  return createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: false, detectSessionInUrl: false, storage },
  })
}

const env = readEnvironment()
const url = env.VITE_SUPABASE_URL
const key = env.VITE_SUPABASE_ANON_KEY
if (!url || !key) throw new Error('Faltan variables públicas de Supabase.')

const suffix = `${Date.now()}-${randomBytes(4).toString('hex')}`
const password = `Aya${randomBytes(9).toString('hex')}8`
const nextPassword = `Wari${randomBytes(9).toString('hex')}9`
const accounts = [
  { email: `openspec-a-${suffix}@example.com`, fullName: 'OpenSpec Usuario A' },
  { email: `openspec-b-${suffix}@example.com`, fullName: 'OpenSpec Usuario B' },
]

const storages = [memoryStorage(), memoryStorage()]
const clients = storages.map((storage) => client(url, key, storage))
const signups = []

for (let index = 0; index < clients.length; index += 1) {
  const { data, error } = await clients[index].auth.signUp({
    email: accounts[index].email,
    password,
    options: { data: { full_name: accounts[index].fullName } },
  })
  signups.push({ data, error })
}

const result = {
  signupErrorCodes: signups.map(({ error }) => error ? (error.code || `HTTP_${error.status || 'UNKNOWN'}`) : null),
  backendReachable: signups.every(({ error }) => error?.name !== 'TypeError'),
  signupRequestsAccepted: signups.every(({ error }) => !error),
  usersCreated: signups.every(({ data }) => Boolean(data.user)),
  sessionsCreated: signups.every(({ data }) => Boolean(data.session)),
  profilesOwnReadable: false,
  crossProfileReadBlocked: false,
  crossProfileUpdateBlocked: false,
  sessionRestored: false,
  passwordUpdatedAndLoginWorks: false,
  recoveryRequestAccepted: false,
  signOutClearsSession: false,
  anonymousProfileReadBlocked: false,
}

const anon = client(url, key)
const { data: anonymousProfiles, error: anonymousError } = await anon.from('profiles').select('id').limit(1)
result.anonymousProfileErrorCode = anonymousError ? (anonymousError.code || `HTTP_${anonymousError.status || 'UNKNOWN'}`) : null
result.anonymousProfileReadBlocked = anonymousError?.code === '42501' || (!anonymousError && anonymousProfiles.length === 0)

if (result.sessionsCreated) {
  const ids = signups.map(({ data }) => data.user.id)
  const ownChecks = await Promise.all(clients.map((current, index) => current.from('profiles').select('id').eq('id', ids[index]).maybeSingle()))
  result.profilesOwnReadable = ownChecks.every(({ data, error }, index) => !error && data?.id === ids[index])

  const { data: crossRead, error: crossReadError } = await clients[0].from('profiles').select('id').eq('id', ids[1])
  result.crossProfileReadBlocked = !crossReadError && crossRead.length === 0

  const { data: crossUpdate, error: crossUpdateError } = await clients[0]
    .from('profiles')
    .update({ full_name: 'Acceso cruzado no permitido' })
    .eq('id', ids[1])
    .select('id')
  result.crossProfileUpdateBlocked = !crossUpdateError && crossUpdate.length === 0

  const restoredClient = client(url, key, storages[0])
  const { data: restored } = await restoredClient.auth.getSession()
  result.sessionRestored = restored.session?.user?.id === ids[0]

  const { error: updateError } = await clients[0].auth.updateUser({ password: nextPassword })
  await clients[0].auth.signOut({ scope: 'local' })
  const { data: loginData, error: loginError } = await clients[0].auth.signInWithPassword({ email: accounts[0].email, password: nextPassword })
  result.passwordUpdatedAndLoginWorks = !updateError && !loginError && loginData.user?.id === ids[0]

  await clients[0].auth.signOut({ scope: 'local' })
  const { data: afterSignOut } = await clients[0].auth.getSession()
  result.signOutClearsSession = !afterSignOut.session
}

const { error: recoveryError } = await clients[0].auth.resetPasswordForEmail(accounts[0].email, {
  redirectTo: 'http://localhost:5173/actualizar-contrasena',
})
result.recoveryRequestAccepted = !recoveryError

console.log(JSON.stringify(result, null, 2))

if (!result.backendReachable || !result.usersCreated) process.exitCode = 1
