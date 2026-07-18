import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

describe('RQ-CAL-01 RQ-CAL-06 RQ-CAL-07 RQ-CAL-08 controles de calidad', () => {
  test('Vitest es el runner unitario y cobertura exige las cuatro métricas', () => {
    const pkg = JSON.parse(read('package.json'))
    const config = read('vitest.config.js')
    expect(pkg.scripts.test).toBe('vitest run')
    for (const metric of ['statements: 80', 'lines: 80', 'functions: 80', 'branches: 75']) expect(config).toContain(metric)
  })

  test('la puerta completa incluye pruebas, Supabase, E2E, cobertura, lint y build', () => {
    const quality = JSON.parse(read('package.json')).scripts.quality
    for (const command of ['test:traceability', 'npm test', 'test:integration', 'test:e2e', 'test:coverage', 'npm run lint', 'npm run build']) expect(quality).toContain(command)
  })

  test('la matriz y su validador permanecen versionados', () => {
    expect(read('openspec/changes/pruebas-calidad/traceability.md')).toContain('RQ-CAL-08')
    expect(read('scripts/verify-traceability.mjs')).toContain('acceptanceFiles')
  })
})
