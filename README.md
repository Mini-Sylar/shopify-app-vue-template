# Shopify App Template Using Vue 🟢

[![MadeWithVueJs.com shield](https://madewithvuejs.com/storage/repo-shields/4969-shield.svg)](https://madewithvuejs.com/p/shopify-vue-app-template/shield-link)

![Screenshot](https://drive.google.com/uc?id=1VKbiGd09QJ9c_TjpffQ5zasqxVLzqfgc)

A template for building Shopify apps using Vue.js as the frontend. It is based on the [Shopify App Node](https://github.com/Shopify/shopify-app-template-node) template.

> [!TIP]
> Want typed routes and auto-generated API documentation for the Express server? Check out [express-typed-router](https://github.com/Mini-Sylar/express-typed-router), a companion package from the same author.

---

## Documentation

For detailed documentation and guides on how to use this template, visit:
[![Documentation](https://img.shields.io/badge/documentation-view%20docs-blue?style=for-the-badge&logo=github)](https://shopifyvue.uagency.org/)

## Supporting This Project

If you find this template useful, you can support its development through:

[![GitHub Sponsors](https://img.shields.io/github/sponsors/Mini-Sylar?style=for-the-badge&logo=githubsponsors&logoColor=white&color=EA4AAA)](https://github.com/sponsors/Mini-Sylar)

You can also:
- Star ⭐ this repository
- Report bugs or suggest features
- Submit pull requests to improve the template
- Share it with others who might find it useful


## Getting Started

1. Clone this repository 
```bash
npx degit Mini-Sylar/shopify-app-vue-template your-app-name

# for typescript
npx degit Mini-Sylar/shopify-app-vue-template#typescript your-app-name 
```
2. Run `npm install` in the root directory
3. Run `npm run dev:reset` to configure your app (Initial setup only!)
4. Run `npm run dev` to start the app (Subsequent runs)
5. See `package.json` for other scripts


### Folder Structure

#### Updated Structure:
```
root/
├── client/                 # Frontend Vue app, See client README.md
├── server/                 # Backend Node.js app
│   ├── database/           # DB configuration (default: SQLite)
│   ├── models/             # Models for User and Webhook
│   ├── routes/             # Default product routes
│   ├── scripts/            # One-off scripts (offline token migration)
│   ├── services/           # Shopify product creator
│   ├── utils/              # Utilities (locale, webhook processing)
│   ├── webhook/            # Webhook handlers (GDPR compliance included)
│   ├── index.js            # Entry point
│   └── shopify.js          # Shopify configuration
```

- **Prettier** and **ESLint** configurations are now project-wide.
- ESLint updated to use the new flat config.

---

### Shortcut Commands

| Command                 | Description                                                             |
|-------------------------|-------------------------------------------------------------------------|
| `npm run shopify`       | Run Shopify CLI commands                                               |
| `npm run build`         | Build the project (frontend and backend)                              |
| `npm run dev`           | Start the development server                                           |
| `npm run dev:reset`     | Reset Shopify configuration                                            |
| `npm run dev:webhook`   | Trigger a webhook. Use `<domain>/api/webhooks` when asked for a domain |
| `npm run info`          | Display info about the Shopify app                                    |
| `npm run generate`      | Generate a theme extension                                            |
| `npm run deploy`        | Deploy the app                                                        |
| `npm run migrate:tokens`| Replace stored non-expiring offline tokens (see Shopify Requirements)  |
| `npm run show:env`      | Show environment variables for production deployment                  |
| `npm run lint`          | Run ESLint on the entire project                                      |
| `npm run lint:server`   | Run ESLint on the server only                                         |
| `npm run lint:client`   | Run ESLint on the client only                                         |
| `npm run format:server` | Run Prettier formatting on the server                                 |
| `npm run format:client` | Run Prettier formatting on the client                                 |
| `npm run client:install`| Install client dependencies                                           |
| `npm run client:uninstall`| Uninstall client dependencies                                       |
| `npm run server:install`| Install server dependencies                                           |
| `npm run server:uninstall`| Uninstall server dependencies                                       |


## Shopify Requirements

The template handles these for you:

- Session token authentication with token exchange, without cookies or local storage
- [Expiring offline access tokens](https://shopify.dev/docs/apps/build/security/credentials-and-data/use-expiring-offline-access-tokens)
- The mandatory [compliance webhooks](https://shopify.dev/docs/apps/build/compliance/privacy-law-compliance), as configured in `shopify.app.example.toml`
- GraphQL Admin API `2026-10`

You still need to:

1. **Configure an [IP allowlist](https://shopify.dev/docs/apps/build/security/credentials-and-data/restrict-api-access-to-your-ip-addresses)** in the Dev Dashboard. Shopify removes public apps without one on January 15, 2027.
2. **Migrate existing installs.** If your app was installed before `expiringOfflineAccessTokens` was enabled, back up your database, then run `npm run migrate:tokens` once on your server. Shopify permanently invalidates the old tokens.
3. **Return or delete customer data** in `web/server/src/webhooks/webhooks.js` if your app stores any.
4. **[Declare your network access](https://shopify.dev/docs/apps/build/security/storefront/declare-network-access)** if you add a theme app extension, app proxy or web pixel.

---

## FAQ

<details>
<summary>How do I deploy this app?</summary>

#### Using My Own Server (Linux VPS/Render.com/Heroku)
1. Set up your domain, e.g., `https://shopify-vue.minisylar.com`.
2. Run `npm run show:env` to retrieve environment variables:

```
SHOPIFY_API_KEY=<YOUR_KEY>
SHOPIFY_API_SECRET=<YOUR_SECRET>
SCOPES="write_products,read_products"
HOST=https://shopify-vue.minisylar.com
```

#### Using Dockerfile
- Add the variables in the environment section of your hosting service (e.g., Render).
- Build and deploy the Dockerfile.
- For manual deployment:

```bash
docker build --build-arg SHOPIFY_API_KEY=<your_api_key> \
--build-arg SCOPES=<your_scopes> --build-arg HOST=<your_host> -t <image_name>:<tag> .

# The secret is passed at runtime so it is never stored in the image
docker run -p 8081:8081 -e PORT=8081 -e SHOPIFY_API_SECRET=<your_api_secret> <image_name>:<tag>
```

> **Note:** Omit `<` and `>` when providing values. Store secrets securely if using CI/CD pipelines.

</details>

<details>
<summary>How do I use MySQL or PostgreSQL for production?</summary>

#### MySQL Example
```diff
- import { BetterSQLiteSessionStorage } from "@minisylar/shopify-app-session-storage-better-sqlite";
+ import { MySQLSessionStorage } from "@shopify/shopify-app-session-storage-mysql";

sessionStorage:
  process.env.NODE_ENV === "production"
    ? MySQLSessionStorage.withCredentials(
        process.env.DATABASE_HOST,
        process.env.DATABASE_SESSION,
        process.env.DATABASE_USER,
        process.env.DATABASE_PASSWORD,
        { connectionPoolLimit: 100 }
      )
    : new BetterSQLiteSessionStorage(DB_PATH),
```

#### PostgreSQL Example
```diff
+ import { PostgreSQLSessionStorage } from "@shopify/shopify-app-session-storage-postgresql";

sessionStorage: PostgreSQLSessionStorage.withCredentials(
  process.env.DATABASE_HOST,
  process.env.DATABASE_SESSION,
  process.env.DATABASE_USER,
  process.env.DATABASE_PASSWORD
);
```

</details>

<details>
<summary>How to call external APIs?</summary>

Always call APIs from the server and forward responses to the frontend:

```javascript
app.get("/api/external-api", async (_req, res) => {
  try {
    const response = await fetch("https://dummyjson.com/products", { method: "GET" });
    if (response.ok) {
      res.status(200).send(await response.json());
    } else {
      res.status(500).send({ error: "Failed to fetch data" });
    }
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});
```

</details>

<details>
<summary>How to resolve CORS errors?</summary>

- Verify configuration in `shopify.<your_app>.toml`.
- Ensure the dev domain matches the preview URL.
- Run `npm run dev:reset` to reset the config, then `npm run deploy` to push changes.

</details>

<details>
<summary>How to update my scopes?</summary>

1. Update the `scopes` in your `.toml` file. See [Shopify Access Scopes](https://shopify.dev/docs/api/usage/access-scopes).
2. Run `npm run deploy`.
3. Uninstall and reinstall the app in the Shopify admin dashboard.

</details>

---

## Screenshots

![Screenshot](https://drive.google.com/uc?id=1p32XhaiVRQ9eSAmNQ1Hk2T-V5hmb9CFa)

![Screenshot](https://drive.google.com/uc?id=1yCr3lc3yqzgyV3ZiTSJjlIEVPtNY27LX)

---

## App Submission

Built an app using this template? Submit it here: [App submission form](https://forms.gle/K8VGCqvcvfBRSug58).


---

