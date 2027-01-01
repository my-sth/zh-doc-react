/** Compare rendered page IDs against explicit source Markdown heading fragments. */
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

const [content, output] = process.argv.slice(2)
let pages = 0
let anchors = 0
let fences = 0
let extraBlocks = 0

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name)
    if (entry.isDirectory()) {
      await walk(file)
      continue
    }

    if (!file.endsWith('.md')) continue
    const source = await readFile(file, 'utf8')
    const slug = source.match(/^slug:\s*"([^"]+)"/mu)?.[1]

    if (!slug) continue
    const html = (await readFile(join(output, slug, 'index.html'), 'utf8')).replace(/<script\b[^>]*>[\s\S]*?<\/script>/giu, '')
    const tags = [...html.matchAll(/<([a-z][\w:-]*)\b(?:[^"'<>]|"[^"]*"|'[^']*')*>/giu)]
    const ids = new Set(tags.filter((tag) => /^h[1-6]$/u.test(tag[1])).map((tag) => tag[0].match(/\sid="([^"]+)"/u)?.[1]))
    let fence = ''
    let count = 0

    for (const line of source.split(/\r?\n/u)) {
      const marker = line.match(/^\s{0,3}(`{3,}|~{3,})/u)?.[1]

      if (marker) {
        if (!fence) {
          fence = marker
          count++
        } else if (marker[0] === fence[0] && marker.length >= fence.length) fence = ''
        continue
      }

      if (fence) continue
      const anchor = line.match(/^#{2,6}\s+.*\s\{#([^\s{}]+)\}\s*$/u)?.[1]

      if (anchor) {
        assert.ok(ids.has(anchor), slug + ': missing heading ID ' + anchor)
        anchors++
      }
    }

    const rendered = tags.filter((tag) => tag[1] === 'div' && /\sclass="expressive-code"/u.test(tag[0])).length
    assert.ok(rendered >= count, slug + ': missing fenced code blocks')
    extraBlocks += rendered - count // Markdown also supports indented code blocks.
    assert.equal(tags.filter((tag) => tag[1] === 'h1').length, 1, slug + ': one visible H1')
    assert.match(source, /https:\/\/creativecommons\.org\/licenses\/by\/4\.0\//u)
    pages++
    fences += count
  }
}

await walk(content)
console.log({ pages, anchors, fences, extraBlocks })
