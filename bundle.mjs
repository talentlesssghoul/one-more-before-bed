import { build } from 'vite'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const target = resolve(process.argv[2] ?? join(here, 'dist', 'index.html'))
const read = (file) => readFile(join(here, file), 'utf8')
const output = await build({
  configFile: false,
  publicDir: false,
  root: here,
  logLevel: 'warn',
  build: {
    write: false,
    target: 'es2020',
    minify: true,
    assetsInlineLimit: 8_000_000,
    modulePreload: false,
    cssCodeSplit: false,
    chunkSizeWarningLimit: 2000,
    rolldownOptions: { input: join(here, 'main.ts'), output: { format: 'iife', codeSplitting: false } },
  },
})
const assets = output.output
const code = assets.filter((c) => c.type === 'chunk')
if (code.length !== 1 || assets.some((c) => c.type === 'asset' && !c.fileName.endsWith('.css')))
  throw Error('Unexpected external dependency')
const css = assets
  .filter((c) => c.type === 'asset')
  .map((c) => c.source)
  .join('\n')
const notices = await Promise.all(
  ['three', 'playfair-display', 'rubik', 'piano', 'ensemble'].map((n) => read('notices/' + n + '.txt')),
)
let html = await read('index.html')
html = html
  .replace('<!-- css -->', () => '<style>' + css + '</style>')
  .replace(
    '<!-- credits -->',
    () =>
      '<pre hidden id="notices">' +
      notices.join('\n\n').replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
      '</pre>',
  )
  .replace(
    '<script type="module" src="./main.ts"></script>',
    () => '<script>' + code[0].code.replace(/<\/script/gi, '<\\/script') + '</script>',
  )
if (/<script[^>]+src=|<link[^>]+href=|url\(["']?(?!["']?data:)[./]/.test(html))
  throw Error('The offline edition cannot request assets')
await mkdir(dirname(target), { recursive: true })
await writeFile(target, html)
console.log('Standalone HTML', Buffer.byteLength(html), 'bytes')
