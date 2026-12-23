import { BillingInterval, ApiVersion, type BillingConfig } from '@shopify/shopify-api'
import { shopifyApp } from '@shopify/shopify-app-express'
import { BetterSQLiteSessionStorage } from '@minisylar/shopify-app-session-storage-better-sqlite'
// import { restResources } from "@shopify/shopify-api/rest/admin/2026-10";
import { DB_PATH, initDatabase } from './database/database.js'
import { User } from './models/sqlite/user.js'

// ! Initialize the database
initDatabase()

// The transactions with Shopify will always be marked as test transactions, unless NODE_ENV is production.
// See the ensureBilling helper to learn more about billing in this template.
export const billingConfig: BillingConfig = {
  'My Shopify One-Time Charge': {
    // This is an example configuration that would do a one-time charge for $5 (only USD is currently supported)
    amount: 5.0,
    currencyCode: 'USD' as const,
    interval: BillingInterval.OneTime
  }
}

const shopify = shopifyApp({
  api: {
    apiVersion: ApiVersion.October26,
    // restResources, if you need to use REST API @deprecated
    billing: undefined // or replace with billingConfig above to enable example billing
  },
  auth: {
    path: '/api/auth',
    callbackPath: '/api/auth/callback'
  },
  webhooks: {
    path: '/api/webhooks'
  },
  sessionStorage: new BetterSQLiteSessionStorage(DB_PATH), // This should be replaced with your preferred storage strategy
  future: {
    tokenExchange: true,
    // Required by Shopify: apps using non-expiring offline tokens are delisted from January 1, 2027
    // https://shopify.dev/docs/apps/build/security/credentials-and-data/use-expiring-offline-access-tokens
    expiringOfflineAccessTokens: true
  },
  hooks: {
    // Runs every time a new access token is obtained, including on install and reinstall
    afterAuth: async ({ session }) => {
      await User.create({ shop: session.shop })
    }
  }
})

export default shopify
