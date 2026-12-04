import { Buffer } from 'node:buffer'

const STREAM_ORIGINS = {
  verdinha: {
    base: 'https://jvcs2dtro0.zoeweb.tv/z18-live/stream/',
    path: /^(?:playlist|chunklist)\.m3u8$|^media-[a-z0-9_-]+\.mp3$/i,
  },
  executiva: {
    base: 'https://live.ojc.com.br/c2f4/',
    path: /^myStream(?:\.m3u8|-\d+\.ts)$/i,
  },
}

function setHeaders(response, upstream, contentType) {
  response.setHeader('Access-Control-Allow-Origin', '*')
  response.setHeader('Access-Control-Expose-Headers', 'Accept-Ranges, Content-Length, Content-Range')
  response.setHeader('Cache-Control', 'no-store')
  response.setHeader('Content-Type', contentType || upstream.headers.get('content-type') || 'application/octet-stream')
  for (const name of ['accept-ranges', ...(contentType ? [] : ['content-length', 'content-range'])]) {
    const value = upstream.headers.get(name)
    if (value) response.setHeader(name, value)
  }
}

export default async function handler(request, response) {
  if (request.method === 'OPTIONS') {
    response.setHeader('Access-Control-Allow-Origin', '*')
    response.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS')
    response.setHeader('Access-Control-Allow-Headers', 'Range')
    return response.status(204).end()
  }
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.setHeader('Allow', 'GET, HEAD, OPTIONS')
    return response.status(405).json({ error: 'Metodo nao permitido' })
  }

  const { station, path = '' } = request.query || {}
  const source = STREAM_ORIGINS[station]
  const safePath = String(path).replace(/^\/+/, '')
  if (!source || !source.path.test(safePath)) return response.status(404).end()

  const target = new URL(safePath, source.base)
  const headers = { 'Accept-Encoding': 'identity', 'User-Agent': 'RadioFMOnline/1.0' }
  const range = request.headers.range
  if (range) headers.Range = range

  let upstream
  try {
    upstream = await fetch(target, { method: request.method, headers, signal: AbortSignal.timeout(15000) })
  } catch {
    return response.status(502).end()
  }

  let body = upstream.body
  let contentType
  if (upstream.ok && safePath.endsWith('.m3u8')) {
    const manifest = await upstream.text()
    const basePath = safePath.slice(0, safePath.lastIndexOf('/') + 1)
    const rewritten = manifest.replace(/^(?!#)([^\r\n]+)$/gm, (entry) => {
      const nextPath = new URL(entry, `https://local.invalid/${basePath}`).pathname.replace(/^\//, '')
      return `/api/radio-stream?station=${encodeURIComponent(station)}&path=${encodeURIComponent(nextPath)}`
    })
    body = request.method === 'HEAD' ? null : rewritten
    contentType = 'application/vnd.apple.mpegurl'
  }

  setHeaders(response, upstream, contentType)
  response.status(upstream.status)
  if (request.method === 'HEAD' || !body) return response.end()
  if (typeof body === 'string') return response.end(body)
  if (body.getReader) {
    const reader = body.getReader()
    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        if (!response.write(Buffer.from(value))) await new Promise((resolve) => response.once('drain', resolve))
      }
      response.end()
    } catch {
      response.destroy()
    }
    return
  }
  response.end(body)
}
