import { cp, mkdir, rm } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const project = path.dirname(fileURLToPath(import.meta.url))
const output = path.join(project, 'dist')
await rm(output, { recursive: true, force: true })
await mkdir(output, { recursive: true })
await cp(path.join(project, 'index.html'), path.join(output, 'index.html'))
await cp(path.join(project, 'src'), path.join(output, 'src'), { recursive: true })
const threeOutput = path.join(output, 'src', 'vendor')
await mkdir(threeOutput, { recursive: true })
await cp(
  path.join(project, 'node_modules', 'three', 'build', 'three.module.js'),
  path.join(threeOutput, 'three.module.js')
)
console.log(`Built static site: ${output}`)
