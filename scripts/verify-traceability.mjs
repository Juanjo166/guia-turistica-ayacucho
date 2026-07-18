import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = new URL('..', import.meta.url)
const read = (path) => readFileSync(new URL(path, root), 'utf8')
const spec = read('openspec/changes/pruebas-calidad/specs/pruebas-calidad.md')
const matrix = read('openspec/changes/pruebas-calidad/traceability.md')
const requirementIds = [...new Set(spec.match(/(?:RQ|RNF)-CAL-\d+/g) ?? [])]
const functionalIds = requirementIds.filter((id) => id.startsWith('RQ-'))

function filesBelow(relative) {
  const start = new URL(relative, root)
  const walk = (path) => readdirSync(path).flatMap((name) => {
    const child = join(path, name)
    return statSync(child).isDirectory() ? walk(child) : [child]
  })
  return walk(fileURLToPath(start)).filter((path) => /\.(?:js|jsx)$/.test(path))
}

const testFiles = filesBelow('tests/')
const testCorpus = testFiles.map((path) => readFileSync(path, 'utf8')).join('\n')
const acceptanceFiles = testFiles.filter((path) => /[\\/](?:components|integration|e2e)[\\/]/.test(path))
const errors = []

for (const id of requirementIds) if (!matrix.includes(`\`${id}\``)) errors.push(`${id} no figura en la matriz.`)
for (const id of functionalIds) if (!testCorpus.includes(id)) errors.push(`${id} no está referenciado por una prueba.`)
for (const path of acceptanceFiles) if (!/RQ-CAL-\d+/.test(readFileSync(path, 'utf8'))) errors.push(`${path} no referencia requisito.`)

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`Trazabilidad válida: ${requirementIds.length} requisitos, ${testFiles.length} archivos de prueba y ${acceptanceFiles.length} suites de aceptación.`)
