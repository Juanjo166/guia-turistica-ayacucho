import { test } from 'vitest'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const sql = readFileSync(new URL('../supabase/migrations/202607150006_create_recommendation_preferences.sql', import.meta.url), 'utf8')
const permissionFix = readFileSync(new URL('../supabase/migrations/202607150007_fix_recommendation_preferences_upsert_grant.sql', import.meta.url), 'utf8')

test('crea una fila por usuario con FK, timestamps y actualización automática', () => {
  assert.match(sql, /create table public\.user_recommendation_preferences/)
  assert.match(sql, /user_id uuid primary key references auth\.users\(id\) on delete cascade/)
  assert.match(sql, /created_at timestamptz not null/)
  assert.match(sql, /create trigger recommendation_preferences_updated_at/)
})

test('restringe todos los valores enumerados y días de uno a tres', () => {
  assert.match(sql, /tourism_type in \('culture', 'history', 'nature', 'architecture', 'mixed'\)/)
  assert.match(sql, /days in \(1, 2, 3\)/)
  assert.match(sql, /budget in \('low', 'medium', 'high'\)/)
  assert.match(sql, /activity_level in \('low', 'moderate', 'high'\)/)
  assert.match(sql, /travel_party in \('solo', 'couple', 'family', 'group'\)/)
})

test('habilita RLS para cada operación y excluye anon', () => {
  assert.match(sql, /alter table public\.user_recommendation_preferences enable row level security/)
  for (const operation of ['select', 'insert', 'update', 'delete']) assert.match(sql, new RegExp(`for ${operation} to authenticated`))
  assert.match(sql, /using \(\(select auth\.uid\(\)\) = user_id\)/)
  assert.match(sql, /with check \(\(select auth\.uid\(\)\) = user_id\)/)
  assert.match(sql, /revoke all on table public\.user_recommendation_preferences from anon/)
  assert.doesNotMatch(sql, /grant [^;]+ to anon/i)
})

test('el upsert puede usar user_id como conflicto sin debilitar RLS', () => {
  assert.match(sql, /grant update \(user_id, tourism_type, days, budget, activity_level, travel_party\)/)
  assert.match(permissionFix, /grant update \(user_id\)[\s\S]*to authenticated/)
  assert.doesNotMatch(permissionFix, /to anon|disable row level security/i)
  assert.match(sql, /for update to authenticated[\s\S]*using \(\(select auth\.uid\(\)\) = user_id\)[\s\S]*with check \(\(select auth\.uid\(\)\) = user_id\)/)
})

