// Usage: node scripts/measure.mjs [port] [seconds]
// Prints the size of a document and of a client navigation response, how many
// copies of the product list each one carries, and requests per second.
import http from 'node:http'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { computeCacheBustingSearchParam } = require(
  'next/dist/shared/lib/router/utils/cache-busting-search-param.js'
)

const port = Number(process.argv[2] ?? 3200)
const seconds = Number(process.argv[3] ?? 10)
const concurrency = 16
const agent = new http.Agent({ keepAlive: true, maxSockets: concurrency })

// The router state of /shop/kitchen, sent when navigating to /shop/garden.
const stateTree = encodeURIComponent(
  JSON.stringify([
    '',
    {
      children: [
        'shop',
        {
          children: [
            ['category', 'kitchen', 'd', null],
            { children: ['__PAGE__', {}] },
          ],
        },
      ],
    },
  ])
)
const rscParam = await computeCacheBustingSearchParam(
  undefined,
  undefined,
  stateTree,
  '/shop/kitchen'
)

const requests = {
  document: {
    path: '/shop/garden',
    headers: { cookie: 'currency=USD' },
  },
  navigation: {
    path: `/shop/garden?_rsc=${rscParam}`,
    headers: {
      cookie: 'currency=USD',
      rsc: '1',
      'next-router-state-tree': stateTree,
      'next-url': '/shop/kitchen',
    },
  },
}

function get({ path, headers }) {
  return new Promise((resolve, reject) => {
    http
      .get({ host: '127.0.0.1', port, path, headers, agent }, (res) => {
        const chunks = []
        res.on('data', (c) => chunks.push(c))
        res.on('end', () =>
          resolve({ status: res.statusCode, body: Buffer.concat(chunks) })
        )
      })
      .on('error', reject)
  })
}

async function throughput(request) {
  let done = 0
  let failed = 0
  const end = Date.now() + seconds * 1000
  const start = Date.now()
  await Promise.all(
    Array.from({ length: concurrency }, async () => {
      while (Date.now() < end) {
        const { status } = await get(request)
        if (status === 200) done++
        else failed++
      }
    })
  )
  return { rps: done / ((Date.now() - start) / 1000), failed }
}

const rows = []
for (const [name, request] of Object.entries(requests)) {
  const { status, body } = await get(request)
  const text = body.toString('utf8')
  // Each copy of the product list contains the marker 100 times.
  const copies = (text.match(/REPRO_MARKER/g) ?? []).length / 100
  const embedsRuntimePrefetch = /\\?"p\\?":\\?"\$[0-9a-f]+/.test(text)
  for (let i = 0; i < 200; i++) await get(request)
  const { rps, failed } = await throughput(request)
  rows.push({
    response: name,
    status,
    'size (bytes)': body.length,
    'copies of the product list': copies,
    'includes second render (p)': embedsRuntimePrefetch,
    'requests/s': Math.round(rps),
    failed,
  })
}
console.table(rows)
agent.destroy()
