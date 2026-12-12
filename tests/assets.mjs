import { createHash } from 'node:crypto'
import {
  createReadStream,
  createWriteStream,
  existsSync,
  mkdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { execFileSync } from 'node:child_process'

import { digest } from './release.mjs'

export const dir = '.cache/' + digest
const marker = dir + '/.complete'
async function get(url, headers = {}) {
  const response = await fetch(url, { headers })
  if (!response.ok) throw new Error('Public asset download failed, HTTP ' + response.status)
  return response
}

if (!existsSync(marker)) {
  mkdirSync(dir, { recursive: true })
  const archive = dir + '/web.tar.gz'
  try {
    const { token } = await (
      await get('https://ghcr.io/token?scope=repository:goauthentik/server:pull&service=ghcr.io')
    ).json()
    const response = await get('https://ghcr.io/v2/goauthentik/server/blobs/sha256:' + digest, {
      Authorization: 'Bearer ' + token,
    })
    await pipeline(response.body, createWriteStream(archive))
    const hash = createHash('sha256')
    for await (const chunk of createReadStream(archive)) hash.update(chunk)
    if (hash.digest('hex') !== digest) throw new Error('Unexpected release asset digest')
    execFileSync('tar', ['-xzf', archive, '-C', dir, '--exclude=*.map', 'web/dist'])
    writeFileSync(marker, digest)
  } finally {
    rmSync(archive, { force: true })
  }
}
