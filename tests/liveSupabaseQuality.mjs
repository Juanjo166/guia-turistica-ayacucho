import { readFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import assert from 'node:assert/strict'
import { createClient } from '@supabase/supabase-js'

const env = Object.fromEntries(readFileSync(new URL('../.env', import.meta.url), 'utf8').split(/\r?\n/).map((line) => line.trim()).filter((line) => line && !line.startsWith('#') && line.includes('=')).map((line) => {
  const at = line.indexOf('=')
  return [line.slice(0, at).trim(), line.slice(at + 1).trim().replace(/^(['"])(.*)\1$/, '$2')]
}))
const url = process.env.SUPABASE_TEST_URL || env.VITE_SUPABASE_URL
const key = process.env.SUPABASE_TEST_ANON_KEY || env.VITE_SUPABASE_ANON_KEY
assert.ok(url && key, 'Faltan SUPABASE_TEST_URL/SUPABASE_TEST_ANON_KEY o variables Vite equivalentes.')
const parsed = new URL(url)
const local = ['127.0.0.1', 'localhost'].includes(parsed.hostname)
assert.ok(local || process.argv.includes('--allow-configured-project'), 'Un Supabase remoto requiere --allow-configured-project; producción no debe usarse.')

const memoryStorage = () => {
  const values = new Map()
  return { getItem: (name) => values.get(name) ?? null, setItem: (name, value) => values.set(name, value), removeItem: (name) => values.delete(name) }
}
const makeClient = () => createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storage: memoryStorage() } })
const suffix = `quality-${Date.now()}-${randomBytes(3).toString('hex')}`
const password = `Aya${randomBytes(10).toString('hex')}9`
const configuredAccounts = [0, 1].map((index) => ({
  email: process.env[`SUPABASE_TEST_USER_${index === 0 ? 'A' : 'B'}_EMAIL`] || env[`SUPABASE_TEST_USER_${index === 0 ? 'A' : 'B'}_EMAIL`],
  password: process.env[`SUPABASE_TEST_USER_${index === 0 ? 'A' : 'B'}_PASSWORD`] || env[`SUPABASE_TEST_USER_${index === 0 ? 'A' : 'B'}_PASSWORD`] || process.env.SUPABASE_TEST_PASSWORD || env.SUPABASE_TEST_PASSWORD,
}))
const useConfiguredAccounts = configuredAccounts.every(({ email, password: configuredPassword }) => email && configuredPassword)
const clients = [makeClient(), makeClient()]
const users = []
const created = { favorites: [], reviews: [], plans: [], avatars: [], preferences: [] }

async function must(query, label) {
  const result = await query
  assert.ifError(result.error, label)
  return result.data
}

try {
  for (let index = 0; index < clients.length; index += 1) {
    const account = useConfiguredAccounts ? configuredAccounts[index] : { email: `${suffix}-${index}@outlook.com`, password }
    if (useConfiguredAccounts) {
      const login = await must(clients[index].auth.signInWithPassword(account), `login ${index}`)
      assert.ok(login.session && login.user, 'Las credenciales técnicas no crearon una sesión.')
      users.push(login.user)
    } else {
      const data = await must(clients[index].auth.signUp({ email: account.email, password: account.password, options: { data: { full_name: `Quality User ${index}` } } }), `signup ${index}`)
      assert.ok(data.user && data.session, 'El proyecto requiere confirmación: configura dos usuarios confirmados SUPABASE_TEST_USER_A/B_* para la integración.')
      users.push(data.user)
    }
  }

  const catalog = await must(clients[0].from('destinations').select('id,name,latitude,longitude').limit(2), 'catálogo')
  assert.ok(catalog.length > 0)
  const destinationId = catalog[0].id

  const ownProfile = await must(clients[0].from('profiles').select('id').eq('id', users[0].id).maybeSingle(), 'perfil propio')
  assert.equal(ownProfile.id, users[0].id)
  const crossProfiles = await must(clients[1].from('profiles').select('id').eq('id', users[0].id), 'perfil cruzado')
  assert.equal(crossProfiles.length, 0)

  const png = Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64'))
  const avatarPath = `${users[0].id}/${suffix}.png`
  await must(clients[0].storage.from('avatars').upload(avatarPath, png, { contentType: 'image/png' }), 'avatar propio')
  created.avatars.push(avatarPath)
  const crossAvatar = await clients[1].storage.from('avatars').upload(`${users[0].id}/cross-${suffix}.png`, png, { contentType: 'image/png' })
  assert.ok(crossAvatar.error, 'Otro usuario no debe escribir en la carpeta de avatar ajena.')

  await must(clients[0].from('favorites').insert({ user_id: users[0].id, destination_id: destinationId }), 'favorito')
  created.favorites.push(destinationId)
  const crossFavorites = await must(clients[1].from('favorites').select('destination_id').eq('user_id', users[0].id), 'favorito cruzado')
  assert.equal(crossFavorites.length, 0)

  const review = await must(clients[0].from('reviews').insert({ user_id: users[0].id, destination_id: destinationId, rating: 5, comment: `Reseña ${suffix}` }).select('id').single(), 'reseña')
  created.reviews.push(review.id)
  const crossReview = await clients[1].from('reviews').update({ rating: 1, comment: 'No permitido' }).eq('id', review.id).select('id')
  assert.ifError(crossReview.error)
  assert.equal(crossReview.data.length, 0)

  const plan = await must(clients[0].from('trip_plans').insert({ user_id: users[0].id, name: `Viaje ${suffix}`, days: 2 }).select('id').single(), 'plan')
  created.plans.push(plan.id)
  const item = await must(clients[0].rpc('trip_plan_add_item', { p_trip_plan_id: plan.id, p_destination_id: destinationId, p_day_number: 1 }), 'RPC plan')
  assert.equal(item.destination_id, destinationId)
  const crossPlans = await must(clients[1].from('trip_plans').select('id').eq('id', plan.id), 'plan cruzado')
  assert.equal(crossPlans.length, 0)

  await must(clients[0].from('user_recommendation_preferences').upsert({ user_id: users[0].id, tourism_type: 'nature', days: 2, budget: 'medium', activity_level: 'moderate', travel_party: 'couple' }), 'preferencias')
  created.preferences.push(users[0].id)
  const crossPreferences = await must(clients[1].from('user_recommendation_preferences').select('user_id').eq('user_id', users[0].id), 'preferencias cruzadas')
  assert.equal(crossPreferences.length, 0)

  const chat = await clients[0].functions.invoke('chat-turistico-ia', { body: { sessionId: `chat-${suffix.padEnd(20, '0')}`, messages: [{ role: 'user', content: '¿Dónde se encuentra Millpu?' }] } })
  assert.ifError(chat.error)
  assert.equal(chat.data?.message?.role, 'assistant')
  assert.ok(chat.data.message.content)

  console.log(JSON.stringify({ requirement: 'RQ-CAL-03', users: 2, catalog: true, profileRls: true, storageRls: true, favoritesRls: true, reviewsRls: true, tripsRpcRls: true, preferencesRls: true, chatEdge: true }))
} finally {
  if (users[0]) {
    await clients[0].from('user_recommendation_preferences').delete().eq('user_id', users[0].id)
    await clients[0].from('trip_plans').delete().in('id', created.plans)
    await clients[0].from('reviews').delete().in('id', created.reviews)
    for (const destinationId of created.favorites) await clients[0].from('favorites').delete().eq('destination_id', destinationId)
    if (created.avatars.length) await clients[0].storage.from('avatars').remove(created.avatars)
  }
  await Promise.all(clients.map((client) => client.auth.signOut({ scope: 'local' })))
}
