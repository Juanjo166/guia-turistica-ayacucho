import { test } from 'vitest'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const migration = readFileSync(new URL('../supabase/migrations/202607160001_create_chat_rate_limits.sql', import.meta.url), 'utf8')
const docs = readFileSync(new URL('../docs/chat-turistico-ia.md', import.meta.url), 'utf8')

test('la cuota usa tabla aislada, RLS y funciones atómicas exclusivas de service_role', () => {
  assert.match(migration, /create table public\.chat_rate_limits/)
  assert.match(migration, /alter table public\.chat_rate_limits enable row level security/)
  assert.match(migration, /create or replace function public\.consume_chat_rate_limit/)
  assert.match(migration, /for update/)
  assert.match(migration, /grant execute on function public\.consume_chat_rate_limit[\s\S]*to service_role/)
  assert.match(migration, /revoke all on table public\.chat_rate_limits from public, anon, authenticated/)
})

test('la cuota limita concurrencia, ventana, día y retiene solo hashes efímeros', () => {
  assert.match(migration, /active_request_id uuid/)
  assert.match(migration, /limiter\.window_count >= p_window_limit/)
  assert.match(migration, /limiter\.day_count >= p_daily_limit/)
  assert.match(migration, /updated_at < current_time - interval '2 days'/)
  assert.doesNotMatch(migration, /message|content|question|response/)
})

test('la documentación cubre secretos, despliegue, rotación y rollback', () => {
  for (const term of ['AI_API_KEY', 'AI_MODEL', 'CHAT_RATE_LIMIT_SALT', 'CHAT_ALLOWED_ORIGINS', 'supabase functions deploy chat-turistico-ia', 'Rotación de la clave', 'Rollback']) {
    assert.match(docs, new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
  }
  assert.match(docs, /No agregar ninguna de estas variables con prefijo `VITE_`/)
})

