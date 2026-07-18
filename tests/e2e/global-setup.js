import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { build } from 'vite'

// RQ-CAL-04: sirve un build nuevo y aislado durante cada ejecución E2E.

const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' }

export default async function globalSetup() {
  await build()
  const root = join(process.cwd(), 'dist')
  const server = createServer(async (request, response) => {
    const pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname)
    let file = normalize(join(root, pathname === '/' ? 'index.html' : pathname.slice(1)))
    if (!file.startsWith(root)) { response.writeHead(403).end(); return }
    try { if ((await stat(file)).isDirectory()) file = join(file, 'index.html') } catch { file = join(root, 'index.html') }
    try {
      const content = await readFile(file)
      response.writeHead(200, { 'content-type': mime[extname(file)] ?? 'application/octet-stream' }).end(content)
    } catch { response.writeHead(404).end('Not found') }
  })
  await new Promise((resolve, reject) => server.once('error', reject).listen(4173, '127.0.0.1', resolve))
  return async () => new Promise((resolve) => server.close(resolve))
}
