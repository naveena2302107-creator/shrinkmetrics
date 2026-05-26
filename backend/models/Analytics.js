const db = require('../config/db');

const Analytics = {
  async create({ urlId, ip, userAgent, browser, os, device, country }) {
    const res = await db.query(
      `INSERT INTO analytics (url_id, ip, user_agent, browser, os, device, country)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, url_id, timestamp`,
      [urlId, ip, userAgent, browser, os, device, country]
    );
    return res.rows[0];
  },

  async getRecentVisits(urlId, limit = 10) {
    const res = await db.query(
      `SELECT ip, timestamp, browser, os, device, country
       FROM analytics
       WHERE url_id = $1
       ORDER BY timestamp DESC
       LIMIT $2`,
      [urlId, limit]
    );
    return res.rows;
  },

  async getBrowserStats(urlId) {
    const res = await db.query(
      `SELECT COALESCE(browser, 'Unknown') as name, COUNT(*)::int as value
       FROM analytics
       WHERE url_id = $1
       GROUP BY browser
       ORDER BY value DESC`,
      [urlId]
    );
    return res.rows;
  },

  async getOsStats(urlId) {
    const res = await db.query(
      `SELECT COALESCE(os, 'Unknown') as name, COUNT(*)::int as value
       FROM analytics
       WHERE url_id = $1
       GROUP BY os
       ORDER BY value DESC`,
      [urlId]
    );
    return res.rows;
  },

  async getDeviceStats(urlId) {
    const res = await db.query(
      `SELECT COALESCE(device, 'Desktop') as name, COUNT(*)::int as value
       FROM analytics
       WHERE url_id = $1
       GROUP BY device
       ORDER BY value DESC`,
      [urlId]
    );
    return res.rows;
  },

  async getTimelineStats(urlId, daysLimit = 7) {
    const res = await db.query(
      `SELECT TO_CHAR(timestamp, 'YYYY-MM-DD') as date, COUNT(*)::int as clicks
       FROM analytics
       WHERE url_id = $1 AND timestamp >= NOW() - INTERVAL '30 days'
       GROUP BY TO_CHAR(timestamp, 'YYYY-MM-DD')
       ORDER BY date ASC`,
      [urlId]
    );
    return res.rows;
  },

  async getSummary(urlId) {
    // Get total click count, unique visitors count, last visited time
    const summaryRes = await db.query(
      `SELECT 
         COUNT(*)::int as total_clicks,
         COUNT(DISTINCT ip)::int as unique_clicks,
         MAX(timestamp) as last_visited
       FROM analytics
       WHERE url_id = $1`,
      [urlId]
    );
    return summaryRes.rows[0];
  }
};

module.exports = Analytics;
