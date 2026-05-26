const db = require('../config/db');

const User = {
  async findByEmail(email) {
    const res = await db.query(
      'SELECT id, username, email, password, created_at FROM users WHERE email = $1',
      [email.toLowerCase().trim()]
    );
    return res.rows[0] || null;
  },

  async findByUsername(username) {
    const res = await db.query(
      'SELECT id, username, email, password, created_at FROM users WHERE username = $1',
      [username.trim()]
    );
    return res.rows[0] || null;
  },

  async findById(id) {
    const res = await db.query(
      'SELECT id, username, email, created_at FROM users WHERE id = $1',
      [id]
    );
    return res.rows[0] || null;
  },

  async create(username, email, passwordHash) {
    const res = await db.query(
      'INSERT INTO users (username, email, password) VALUES ($1, $2, $3) RETURNING id, username, email, created_at',
      [username.trim(), email.toLowerCase().trim(), passwordHash]
    );
    return res.rows[0];
  }
};

module.exports = User;
