import { readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

const env = Object.fromEntries(
  readFileSync(new URL('../.env', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#') && line.includes('='))
    .map((line) => {
      const separator = line.indexOf('=')
      return [line.slice(0, separator).trim(), line.slice(separator + 1).trim().replace(/^(['"])(.*)\1$/, '$2')]
    }),
)

const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
})

const [reviewsResult, statsResult, insertResult, updateResult, deleteResult] = await Promise.all([
  supabase.from('reviews').select('id, destination_id, rating, comment, created_at, updated_at').limit(1),
  supabase.from('destination_review_stats').select('destination_id, average_rating, reviews_count').eq('destination_id', 'millpu').maybeSingle(),
  supabase.from('reviews').insert({ user_id: randomUUID(), destination_id: 'millpu', rating: 5, comment: 'Intento anónimo' }),
  supabase.from('reviews').update({ rating: 1, comment: 'Intento anónimo' }).eq('id', randomUUID()),
  supabase.from('reviews').delete().eq('id', randomUUID()),
])

const permissionDenied = (error) => error?.code === '42501' || error?.status === 401 || error?.status === 403

const result = {
  publicReviewsReadable: !reviewsResult.error,
  publicStatsReadable: !statsResult.error,
  anonymousInsertBlocked: permissionDenied(insertResult.error),
  anonymousUpdateBlocked: permissionDenied(updateResult.error),
  anonymousDeleteBlocked: permissionDenied(deleteResult.error),
  reviewErrorCode: reviewsResult.error?.code ?? null,
  statsErrorCode: statsResult.error?.code ?? null,
  millpuStats: statsResult.data ?? null,
}

console.log(JSON.stringify(result, null, 2))
if (
  reviewsResult.error
  || statsResult.error
  || !result.anonymousInsertBlocked
  || !result.anonymousUpdateBlocked
  || !result.anonymousDeleteBlocked
) process.exitCode = 1
