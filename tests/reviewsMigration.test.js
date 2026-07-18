import { test } from 'vitest'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const migrationPath = '../supabase/migrations/202607150002_create_reviews.sql'
const sql = readFileSync(new URL(migrationPath, import.meta.url), 'utf8')

test('la migración de reviews se ejecuta después de destinations y favorites', () => {
  const files = readdirSync(new URL('../supabase/migrations/', import.meta.url)).sort()
  assert.ok(files.indexOf('202607150000_create_destinations.sql') < files.indexOf('202607150002_create_reviews.sql'))
  assert.ok(files.indexOf('202607150001_create_favorites.sql') < files.indexOf('202607150002_create_reviews.sql'))
})

test('el esquema valida relaciones, estrellas, comentario y unicidad', () => {
  assert.match(sql, /user_id uuid not null references auth\.users\(id\) on delete cascade/)
  assert.match(sql, /destination_id text not null references public\.destinations\(id\) on delete cascade/)
  assert.match(sql, /rating between 1 and 5/)
  assert.match(sql, /char_length\(btrim\(comment\)\) between 1 and 1000/)
  assert.match(sql, /unique \(user_id, destination_id\)/)
  assert.match(sql, /before update of rating, comment/)
})

test('RLS permite lectura pública y restringe todas las mutaciones por auth.uid', () => {
  assert.match(sql, /alter table public\.reviews enable row level security/)
  assert.match(sql, /for select\s+to anon, authenticated\s+using \(true\)/)
  assert.match(sql, /for insert\s+to authenticated\s+with check \(\(select auth\.uid\(\)\) = user_id\)/)
  assert.match(sql, /for update\s+to authenticated\s+using \(\(select auth\.uid\(\)\) = user_id\)\s+with check/)
  assert.match(sql, /for delete\s+to authenticated\s+using \(\(select auth\.uid\(\)\) = user_id\)/)
  assert.doesNotMatch(sql, /grant (insert|update|delete)[^;]* to anon/i)
})

test('la vista pública deriva promedio y cantidad desde las filas persistidas', () => {
  assert.match(sql, /create view public\.destination_review_stats/)
  assert.match(sql, /with \(security_invoker = true\)/)
  assert.match(sql, /round\(avg\(review\.rating\)::numeric, 1\)/)
  assert.match(sql, /count\(review\.id\)::integer/)
  assert.match(sql, /left join public\.reviews/)
})

