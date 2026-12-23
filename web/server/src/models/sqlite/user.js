export const User = {
  userTableName: 'users_dev',
  db: null,
  ready: null,

  create: async function ({ shop }) {
    await this.ready
    const existingUser = await this.read(shop)
    if (existingUser) return existingUser

    // Single statement, so concurrent first requests can't insert the same shop twice
    const query = `
      INSERT INTO ${this.userTableName} (shop)
      SELECT ? WHERE NOT EXISTS (SELECT 1 FROM ${this.userTableName} WHERE shop = ?)
    `
    await this.__query(query, [shop, shop])

    const user = await this.read(shop)
    if (!user || !this.db) throw new Error('Failed to create user record')
    return user
  },

  update: async function (id, { shop }) {
    await this.ready
    const query = `UPDATE ${this.userTableName} SET shop=? WHERE id=?`
    await this.__query(query, [shop, id])
    return true
  },

  read: async function (shop) {
    await this.ready
    const query = `SELECT * FROM ${this.userTableName} WHERE shop=?`
    const rows = await this.__query(query, [shop])
    if (!Array.isArray(rows) || rows?.length !== 1) return undefined
    return rows[0]
  },

  delete: async function (shop) {
    await this.ready
    const query = `DELETE FROM ${this.userTableName} WHERE shop=?`
    await this.__query(query, [shop])
    return true
  },

  /* Private */

  __hasUserTable: async function () {
    const query = `
      SELECT name FROM sqlite_schema
      WHERE type = 'table' AND name = ?;
    `
    const rows = await this.__query(query, [this.userTableName])
    return Array.isArray(rows) && rows.length === 1
  },

  /* Initializes the connection with the app's better-sqlite3 database */
  init: async function (db) {
    console.log(`initiating Dev User Model: ${this.userTableName}`)
    this.db = db
    if (!this.db) throw new Error('Database not provided')

    const userTable = await this.__hasUserTable()
    if (userTable) {
      this.ready = Promise.resolve()
    } else {
      const query = `
        CREATE TABLE ${this.userTableName} (
          id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
          shop VARCHAR(511) NOT NULL
        )
      `
      this.ready = this.__query(query)
    }
  },

  /* Perform a query on the database. Used by the various CRUD methods. */
  __query: function (sql, params = []) {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'))
        return
      }
      try {
        const statement = this.db.prepare(sql)
        const result = statement.reader ? statement.all(...params) : statement.run(...params)
        resolve(result)
      } catch (err) {
        reject(err)
      }
    })
  }
}
