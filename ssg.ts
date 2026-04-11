import fs from 'node:fs/promises'
// @ts-expect-error No declaration file
import { render } from './dist/server/entry-server.js'

const INDEX_PATH = './dist/client/index.html'
const PLACEHOLDER = '<!--app-html-->'

const templateHtml = await fs.readFile(INDEX_PATH, 'utf-8')

if (!templateHtml.includes(PLACEHOLDER))
  throw new Error(
    'Template does not contain placeholder. Has the page already been generated?'
  )

const rendered = render()
const html = templateHtml.replace(PLACEHOLDER, rendered.html ?? '')

await fs.writeFile(INDEX_PATH, html)
