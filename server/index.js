import 'dotenv/config'
import bcrypt from 'bcryptjs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { createApp } from './app.js'
import { connectToDatabase } from './db.js'

const projectDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..'
)

async function startServer() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim()
  const adminPassword = process.env.ADMIN_PASSWORD
  const sessionSecret = process.env.SESSION_SECRET

  if (!adminEmail || !adminPassword || adminPassword.length < 8) {
    throw new Error('Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 8 characters in .env.')
  }
  if (!sessionSecret || sessionSecret.length < 32) {
    throw new Error('Set a SESSION_SECRET of at least 32 characters in .env.')
  }

  const { client, database } = await connectToDatabase()
  const adminPasswordHash = await bcrypt.hash(adminPassword, 12)
  const app = createApp({
    database,
    adminEmail,
    adminPasswordHash,
    sessionSecret,
    staticDirectory:
      process.env.NODE_ENV === 'production'
        ? path.join(projectDirectory, 'dist')
        : undefined,
  })
  const port = Number(process.env.API_PORT) || Number(process.env.PORT) || 3001
  const host =
    process.env.HOST ||
    (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1')
  const server = app.listen(port, host, () => {
    console.log(`Hospital API listening on http://${host}:${port}`)
  })

  const shutdown = () => {
    server.close(async () => {
      await client.close()
      process.exit(0)
    })
  }

  process.once('SIGINT', shutdown)
  process.once('SIGTERM', shutdown)
}

startServer().catch((error) => {
  console.error('Hospital backend could not start:', error.message)
  process.exitCode = 1
})
