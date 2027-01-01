/** Verify generated HTML navigation and local heading fragments at a real site base. */
import { readdir, readFile, stat } from 'node:fs/promises'
import { join, relative, resolve } from 'node:path'

const [output, base] = process.argv.slice(2)
if (!output || !base?.startsWith('/')) throw new Error('Usage: node check-links.mjs <dist> <base/>')

const directory = resolve(output)
const root = new URL(base.endsWith('/') ? base : base + '/', 'https://mirror.invalid')
const pages = new Map()
const failures = []

async function collect(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name)

    if (entry.isDirectory()) await collect(file)
    else if (entry.name.endsWith('.html')) {
      const rel = relative(directory, file).replaceAll('\\', '/')
      const route = rel.replace(/(?:^|\/)index\.html$/, (match) => match.startsWith('/') ? '/' : '')
      const body = await readFile(file, 'utf8')
      const ids = new Set([...body.matchAll(/\bid="([^"]+)"/gu)].map((match) => match[1]))
      pages.set(new URL(route, root).pathname, { body, ids })
    }
  }
}

await collect(directory)
let checked = 0
for (const [route, { body }] of pages) {
  for (const match of body.matchAll(/<(?:a\s+[^>]*?\bhref|img\s+[^>]*?\bsrc)="([^"]+)"/gu)) {
    const href = match[1].replaceAll('&amp;', '&')
    if (/^(?:https?:|mailto:|tel:|data:|\/\/)/iu.test(href)) continue
    if (/^javascript:/iu.test(href)) {
      failures.push(route + ': unsafe link ' + href)
      continue
    }

    const target = new URL(href, new URL(route, root.origin))
    if (!target.pathname.startsWith(root.pathname)) {
      failures.push(route + ': outside base ' + href)
      continue
    }

    const targetPath = target.pathname.endsWith('/') ? target.pathname : target.pathname + '/'
    const targetPage = pages.get(target.pathname) ?? pages.get(targetPath)
    checked++

    if (targetPage) {
      if (target.hash && !targetPage.ids.has(decodeURIComponent(target.hash.slice(1)))) {
        failures.push(route + ': missing fragment ' + href)
      }
    } else {
      const rel = decodeURIComponent(target.pathname.slice(root.pathname.length))
      const exists = await stat(join(directory, rel)).then(() => true, () => false)
      if (!exists) failures.push(route + ': missing page ' + href)
    }
  }
}

if (failures.length) {
  console.error(failures.join('\n'))
  process.exitCode = 1
} else console.log('Checked ' + checked + ' local links across ' + pages.size + ' HTML pages.')
