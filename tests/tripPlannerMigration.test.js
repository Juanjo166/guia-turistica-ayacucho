import { test } from 'vitest'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const sql = readFileSync(new URL('../supabase/migrations/202607150003_create_trip_planner.sql', import.meta.url), 'utf8')

test('crea cabecera, detalle, relaciones, duración y unicidad obligatorias', () => {
  assert.match(sql, /create table public\.trip_plans/)
  assert.match(sql, /days in \(1, 2, 3\)/)
  assert.match(sql, /create table public\.trip_plan_items/)
  assert.match(sql, /references public\.trip_plans\(id\) on delete cascade/)
  assert.match(sql, /references public\.destinations\(id\) on delete cascade/)
  assert.match(sql, /unique \(trip_plan_id, destination_id\)/)
  assert.match(sql, /unique \(trip_plan_id, day_number, position\) deferrable/)
})

test('valida día y reducción de duración en base de datos', () => {
  assert.match(sql, /create function public\.validate_trip_plan_item_day/)
  assert.match(sql, /TRIP_DAY_OUT_OF_RANGE/)
  assert.match(sql, /create function public\.prevent_invalid_trip_duration/)
  assert.match(sql, /TRIP_DAYS_HAVE_ITEMS/)
})

test('define operaciones atómicas seguras y restringe su ejecución', () => {
  assert.match(sql, /create function public\.trip_plan_add_item/)
  assert.match(sql, /create function public\.trip_plan_remove_item/)
  assert.match(sql, /create function public\.trip_plan_reorder_items/)
  assert.match(sql, /security definer[\s\S]*set search_path = ''/)
  assert.match(sql, /grant execute on function public\.trip_plan_reorder_items\(uuid, jsonb\) to authenticated/)
})

test('RLS aísla planes y elementos por auth.uid sin privilegios anon', () => {
  assert.match(sql, /alter table public\.trip_plans enable row level security/)
  assert.match(sql, /alter table public\.trip_plan_items enable row level security/)
  assert.match(sql, /with check \(\(select auth\.uid\(\)\) = user_id\)/)
  assert.match(sql, /exists \(select 1 from public\.trip_plans/)
  assert.match(sql, /revoke all on public\.trip_plans, public\.trip_plan_items from anon, authenticated/)
  assert.doesNotMatch(sql, /grant (select|insert|update|delete)[^;]+ to anon/i)
})

