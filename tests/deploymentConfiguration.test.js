import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

describe('RQ-DEP-01 RQ-DEP-02 configuración reproducible de Vercel', () => {
  it('fija build, salida y fallback SPA', () => {
    const config = JSON.parse(read('vercel.json'))
    expect(config.framework).toBe('vite')
    expect(config.installCommand).toBe('npm ci')
    expect(config.buildCommand).toBe('npm run build')
    expect(config.outputDirectory).toBe('dist')
    expect(config.rewrites).toContainEqual({ source: '/(.*)', destination: '/index.html' })
  })

  it('expone únicamente placeholders públicos en el ejemplo', () => {
    const env = read('.env.example')
    expect(env).toContain('VITE_SUPABASE_URL=https://your-project-ref.supabase.co')
    expect(env).toContain('VITE_SUPABASE_ANON_KEY=your-public-anon-or-publishable-key')
    expect(env).not.toMatch(/service_role|AI_API_KEY|eyJ[A-Za-z0-9_-]{20,}/)
  })
})

describe('RQ-DEP-07 RQ-DEP-08 RQ-DEP-09 operación productiva', () => {
  it('mantiene los smoke tests separados de la puerta local', () => {
    const packageJson = JSON.parse(read('package.json'))
    expect(packageJson.scripts['test:smoke:production']).toContain('playwright.production.config.js')
    expect(packageJson.scripts.quality).not.toContain('test:smoke:production')
  })

  it('documenta CORS, evidencia, validación y rollback sin secretos', () => {
    const runbook = read('docs/deployment-production.md')
    const evidence = read('docs/production-deployment-evidence.md')
    for (const term of ['CHAT_ALLOWED_ORIGINS', 'SMOKE-PROD-10', 'Rollback', 'npm run quality']) {
      expect(`${runbook}\n${evidence}`).toContain(term)
    }
    expect(evidence).not.toMatch(/Bearer\s+[A-Za-z0-9._-]+|eyJ[A-Za-z0-9_-]{20,}/)
  })
})
