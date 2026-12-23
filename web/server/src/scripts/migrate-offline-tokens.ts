/**
 * One-off script: exchanges stored non-expiring offline tokens for expiring ones.
 *
 * Only needed if your app already has installs from before `expiringOfflineAccessTokens` was
 * enabled. Those sessions never expire, so they would otherwise never be replaced.
 * Reads the template's default SQLite session table; adapt the query if you use other storage.
 *
 * Shopify permanently invalidates the old tokens. If a run is interrupted, run it again: the same
 * exchange can be repeated for seven days.
 *
 * Usage: npm run migrate:tokens
 */
import BetterSqlite3 from 'better-sqlite3'
import shopify from '../shopify.js'
import { DB_PATH } from '../database/database.js'

const { sessionStorage } = shopify.config

// Any read waits until the session table exists and is up to date
await sessionStorage.findSessionsByShop('')

const db = new BetterSqlite3(DB_PATH, { readonly: true })
const sessions = db
  .prepare(
    `SELECT shop, accessToken FROM shopify_sessions
     WHERE isOnline = 0 AND expires IS NULL AND accessToken IS NOT NULL`
  )
  .all() as { shop: string; accessToken: string }[]
db.close()

console.log(`Found ${sessions.length} non-expiring offline token(s)`)

let failed = 0
for (const { shop, accessToken } of sessions) {
  try {
    const { session } = await shopify.api.auth.migrateToExpiringToken({
      shop,
      nonExpiringOfflineAccessToken: accessToken
    })
    await sessionStorage.storeSession(session)
    console.log(`Migrated ${shop}`)
  } catch (error) {
    failed++
    console.error(`Failed to migrate ${shop}: ${error instanceof Error ? error.message : error}`)
  }
}

console.log(`Done: ${sessions.length - failed} migrated, ${failed} failed`)
process.exitCode = failed ? 1 : 0
