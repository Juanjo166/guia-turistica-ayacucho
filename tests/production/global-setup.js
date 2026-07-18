const SPA_PATHS = ['/', '/chat', '/mapa', '/recomendador', '/cuenta', '/favoritos', '/mis-viajes']

export default async function globalSetup(config) {
  const baseURL = config.projects[0]?.use?.baseURL
  if (!baseURL) throw new Error('La configuración productiva no contiene baseURL.')

  for (const path of SPA_PATHS) {
    const response = await fetch(new URL(path, baseURL), {
      redirect: 'error',
      headers: { accept: 'text/html' },
    })
    if (!response.ok) throw new Error(`SMOKE-PROD-02: ${path} respondió HTTP ${response.status}.`)
    const contentType = response.headers.get('content-type') ?? ''
    const body = await response.text()
    if (!contentType.includes('text/html') || !body.includes('id="root"')) {
      throw new Error(`SMOKE-PROD-02: ${path} no devolvió la entrada HTML de la SPA.`)
    }
  }
}
