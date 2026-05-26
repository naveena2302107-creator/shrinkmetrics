const db = require('../config/db');

const Url = {
  async findByShortCode(shortCode) {
    const res = await db.query(
      'SELECT id, long_url, short_code, custom_alias, user_id, expiry_date, is_public_stats, clicks, created_at FROM urls WHERE short_code = $1',
      [shortCode]
    );
    return res.rows[0] || null;
  },

  async findByCustomAlias(alias) {
    if (!alias) return null;
    const res = await db.query(
      'SELECT id, long_url, short_code, custom_alias, user_id, expiry_date, is_public_stats, clicks, created_at FROM urls WHERE custom_alias = $1',
      [alias.trim()]
    );
    return res.rows[0] || null;
  },

  async findById(id) {
    const res = await db.query(
      'SELECT id, long_url, short_code, custom_alias, user_id, expiry_date, is_public_stats, clicks, created_at FROM urls WHERE id = $1',
      [id]
    );
    return res.rows[0] || null;
  },

  async create({ longUrl, shortCode, customAlias, userId, expiryDate, isPublicStats }) {
    const res = await db.query(
      `INSERT INTO urls (long_url, short_code, custom_alias, user_id, expiry_date, is_public_stats)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, long_url, short_code, custom_alias, user_id, expiry_date, is_public_stats, clicks, created_at`,
      [
        longUrl.trim(),
        shortCode,
        customAlias ? customAlias.trim() : null,
        userId,
        expiryDate || null,
        isPublicStats || false
      ]
    );
    return res.rows[0];
  },

  async findAllByUserId(userId) {
    const res = await db.query(
      'SELECT id, long_url, short_code, custom_alias, user_id, expiry_date, is_public_stats, clicks, created_at FROM urls WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    return res.rows;
  },

  async delete(id, userId) {
    const res = await db.query(
      'DELETE FROM urls WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, userId]
    );
    return res.rowCount > 0;
  },

  async updateLongUrl(id, longUrl, userId) {
    const res = await db.query(
      'UPDATE urls SET long_url = $1 WHERE id = $2 AND user_id = $3 RETURNING id, long_url, short_code, custom_alias, clicks, expiry_date, is_public_stats',
      [longUrl.trim(), id, userId]
    );
    return res.rows[0] || null;
  },

  async updatePublicStats(id, isPublicStats, userId) {
    const res = await db.query(
      'UPDATE urls SET is_public_stats = $1 WHERE id = $2 AND user_id = $3 RETURNING id, is_public_stats',
      [isPublicStats, id, userId]
    );
    return res.rows[0] || null;
  },

  async incrementClicks(id) {
    const res = await db.query(
      'UPDATE urls SET clicks = clicks + 1 WHERE id = $1 RETURNING clicks',
      [id]
    );
    return res.rows[0] ? res.rows[0].clicks : 0;
  }
};

module.exports = Url;
