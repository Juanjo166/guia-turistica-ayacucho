import { test } from 'vitest'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('el diálogo declara semántica modal y gestión completa de foco', () => {
  const source = read('src/components/auth/AuthDialog.jsx')
  assert.match(source, /role="dialog"/)
  assert.match(source, /aria-modal="true"/)
  assert.match(source, /event\.key === 'Escape'/)
  assert.match(source, /event\.key !== 'Tab'/)
  assert.match(source, /returnFocusElement\?\.focus/)
})

test('todos los formularios usan campos etiquetados y desactivan validación nativa inconsistente', () => {
  const forms = [
    'LoginForm.jsx',
    'RegisterForm.jsx',
    'ForgotPasswordForm.jsx',
    'UpdatePasswordForm.jsx',
  ]
  for (const form of forms) {
    const source = read(`src/components/auth/${form}`)
    assert.match(source, /<form[^>]+noValidate/)
    assert.match(source, /<AuthField/)
    assert.match(source, /disabled=\{submitting/)
  }
})

test('AuthField conecta etiqueta, ayuda, error y estado inválido', () => {
  const source = read('src/components/auth/AuthField.jsx')
  assert.match(source, /<label htmlFor=\{id\}>/)
  assert.match(source, /aria-invalid=\{Boolean\(error\)\}/)
  assert.match(source, /aria-describedby=\{describedBy\}/)
})

test('la interfaz contempla móvil y una ruta privada explícita', () => {
  assert.match(read('src/App.css'), /@media \(max-width: 640px\)/)
  assert.match(read('src/App.jsx'), /window\.location\.pathname === '\/cuenta'/)
  assert.match(read('src/components/auth/AccountPage.jsx'), /<RequireAuth/)
})


