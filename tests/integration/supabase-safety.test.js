import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'

const script = readFileSync(new URL('../liveSupabaseQuality.mjs', import.meta.url), 'utf8')

describe('RQ-CAL-03 RQ-CAL-05 integración Supabase protegida', () => {
  test('exige autorización remota y usa dos identidades aisladas', () => {
    expect(script).toMatch(/allow-configured-project/)
    expect(script).toMatch(/clients\[0\]/)
    expect(script).toMatch(/clients\[1\]/)
    expect(script).toMatch(/cross/)
  })

  test('cubre datos, Storage, RPC y Edge Function', () => {
    for (const surface of ['destinations', 'profiles', 'avatars', 'favorites', 'reviews', 'trip_plans', 'trip_plan_add_item', 'user_recommendation_preferences', 'chat-turistico-ia']) expect(script).toContain(surface)
  })
})
