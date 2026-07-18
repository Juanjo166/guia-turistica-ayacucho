import { test } from 'vitest'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const sql = readFileSync(new URL('../supabase/migrations/202607150005_create_account_avatars.sql', import.meta.url), 'utf8')
const profiles = readFileSync(new URL('../supabase/migrations/202607140001_create_profiles.sql', import.meta.url), 'utf8')

test('configura bucket público con límite y MIME obligatorios', () => {
  assert.match(sql, /insert into storage\.buckets/)
  assert.match(sql, /'avatars',[\s\S]*true,[\s\S]*2097152/)
  assert.match(sql, /array\['image\/jpeg', 'image\/png', 'image\/webp'\]/)
  assert.match(sql, /on conflict \(id\) do update/)
})

test('aísla insert, update y delete por la primera carpeta del usuario', () => {
  assert.match(sql, /for insert[\s\S]*storage\.foldername\(name\)\)\[1\] = \(select auth\.uid\(\)\)::text/)
  assert.match(sql, /for update[\s\S]*with check/)
  assert.match(sql, /for delete[\s\S]*storage\.foldername\(name\)\)\[1\] = \(select auth\.uid\(\)\)::text/)
  assert.doesNotMatch(sql, /service_role/)
})

test('el perfil existente ya limita columnas y filas al propietario', () => {
  assert.match(profiles, /grant update \(full_name, avatar_url\)/)
  assert.match(profiles, /using \(\(select auth\.uid\(\)\) = id\)/)
  assert.match(profiles, /with check \(\(select auth\.uid\(\)\) = id\)/)
})

