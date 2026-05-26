const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { parse } = require('csv-parse/sync');
const Url = require('../models/Url');
const Analytics = require('../models/Analytics');
const auth = require('../middleware/auth');

// Optional auth helper to check public/private stats
const optionalAuth = (req, res, next) => {
  const authHeader = req.header('Authorization');
  if (!authHeader) {
    return next();
  }
  const parts = authHeader.split(' ');
  if (parts.length === 2 && parts[0] === 'Bearer') {
    const token = parts[1];
    const jwt = require('jsonwebtoken');
    const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key_for_hackathon';
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
    } catch (e) {
      // Ignore token validation error, proceed as unauthenticated
    }
  }
  next();
};

// URL validation helper
const isValidUrl = (string) => {
  try {
    const url = new URL(string);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch (_) {
    return false;
  }
};

// Generate random short code
const generateShortCode = async () => {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let isUnique = false;
  let code = '';
  
  while (!isUnique) {
    code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[crypto.randomInt(0, chars.length)];
    }
    
    // Check if code exists in DB
    const existing = await Url.findByShortCode(code);
    if (!existing) {
      isUnique = true;
    }
  }
  return code;
};

// @route   POST api/urls
// @desc    Create a shortened URL
// @access  Private
router.post('/', auth, async (req, res) => {
  const { longUrl, customAlias, expiryDate, isPublicStats } = req.body;
  const userId = req.user.id;

  // Validate long URL
  if (!longUrl) {
    return res.status(400).json({ message: 'Long URL is required' });
  }

  if (!isValidUrl(longUrl)) {
    return res.status(400).json({ message: 'Invalid URL format. Please include http:// or https://' });
  }

  try {
    let shortCode;
    
    // Process custom alias
    if (customAlias && customAlias.trim().length > 0) {
      const trimmedAlias = customAlias.trim();
      
      // Regex check: only alphanumeric, dashes, and underscores
      const aliasRegex = /^[a-zA-Z0-9-_]+$/;
      if (!aliasRegex.test(trimmedAlias)) {
        return res.status(400).json({ message: 'Custom alias can only contain alphanumeric characters, dashes (-), and underscores (_)' });
      }
      
      if (trimmedAlias.length < 3 || trimmedAlias.length > 20) {
        return res.status(400).json({ message: 'Custom alias must be between 3 and 20 characters long' });
      }

      // Check collision in Urls table
      const aliasExists = await Url.findByCustomAlias(trimmedAlias);
      const codeExists = await Url.findByShortCode(trimmedAlias);
      if (aliasExists || codeExists) {
        return res.status(400).json({ message: 'Custom alias or short code is already in use' });
      }
      
      shortCode = trimmedAlias;
    } else {
      shortCode = await generateShortCode();
    }

    // Process expiry date
    let formattedExpiry = null;
    if (expiryDate) {
      formattedExpiry = new Date(expiryDate);
      if (isNaN(formattedExpiry.getTime())) {
        return res.status(400).json({ message: 'Invalid expiry date format' });
      }
      if (formattedExpiry <= new Date()) {
        return res.status(400).json({ message: 'Expiry date must be in the future' });
      }
    }

    const newUrl = await Url.create({
      longUrl,
      shortCode,
      customAlias: customAlias ? customAlias.trim() : null,
      userId,
      expiryDate: formattedExpiry,
      isPublicStats: !!isPublicStats
    });

    res.status(201).json(newUrl);
  } catch (err) {
    console.error('URL shortening error:', err);
    res.status(500).json({ message: 'Server error during URL creation' });
  }
});

// @route   GET api/urls
// @desc    Get all URLs for the logged in user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const urls = await Url.findAllByUserId(req.user.id);
    res.json(urls);
  } catch (err) {
    console.error('Fetch URLs error:', err);
    res.status(500).json({ message: 'Server error fetching URLs' });
  }
});

// @route   PUT api/urls/:id
// @desc    Edit the destination long URL and toggle public stats
// @access  Private
router.put('/:id', auth, async (req, res) => {
  const { longUrl, isPublicStats } = req.body;
  const urlId = req.params.id;
  const userId = req.user.id;

  if (longUrl && !isValidUrl(longUrl)) {
    return res.status(400).json({ message: 'Invalid URL format. Please include http:// or https://' });
  }

  try {
    const url = await Url.findById(urlId);
    if (!url) {
      return res.status(404).json({ message: 'URL not found' });
    }

    if (url.user_id !== userId) {
      return res.status(403).json({ message: 'Access denied: You can only edit your own URLs' });
    }

    let updatedUrl = url;
    if (longUrl) {
      updatedUrl = await Url.updateLongUrl(urlId, longUrl, userId);
    }
    
    if (typeof isPublicStats !== 'undefined') {
      const publicUpdate = await Url.updatePublicStats(urlId, isPublicStats, userId);
      updatedUrl.is_public_stats = publicUpdate.is_public_stats;
    }

    res.json(updatedUrl);
  } catch (err) {
    console.error('Edit URL error:', err);
    res.status(500).json({ message: 'Server error updating URL' });
  }
});

// @route   DELETE api/urls/:id
// @desc    Delete a shortened URL
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  const urlId = req.params.id;
  const userId = req.user.id;

  try {
    const url = await Url.findById(urlId);
    if (!url) {
      return res.status(404).json({ message: 'URL not found' });
    }

    if (url.user_id !== userId) {
      return res.status(403).json({ message: 'Access denied: You can only delete your own URLs' });
    }

    const success = await Url.delete(urlId, userId);
    if (success) {
      res.json({ message: 'URL deleted successfully', id: urlId });
    } else {
      res.status(400).json({ message: 'Unable to delete URL' });
    }
  } catch (err) {
    console.error('Delete URL error:', err);
    res.status(500).json({ message: 'Server error deleting URL' });
  }
});

// @route   POST api/urls/bulk
// @desc    Bulk URL shortening via CSV data
// @access  Private
router.post('/bulk', auth, async (req, res) => {
  const { csvText } = req.body;
  const userId = req.user.id;

  if (!csvText) {
    return res.status(400).json({ message: 'CSV content is required' });
  }

  try {
    // Parse CSV: expected columns: longUrl, customAlias, expiryDate
    // Supports headers, but will check if the row has a header and skip it
    const records = parse(csvText, {
      skip_empty_lines: true,
      trim: true
    });

    const results = [];
    const errors = [];

    for (let i = 0; i < records.length; i++) {
      const row = records[i];
      let longUrl = row[0];
      let customAlias = row[1] || null;
      let expiryDateStr = row[2] || null;

      // Skip header row if matches
      if (i === 0 && (longUrl.toLowerCase().includes('url') || longUrl.toLowerCase().includes('link'))) {
        continue;
      }

      if (!longUrl) {
        errors.push({ row: i + 1, message: 'URL is missing' });
        continue;
      }

      if (!isValidUrl(longUrl)) {
        errors.push({ row: i + 1, url: longUrl, message: 'Invalid URL format (must start with http/https)' });
        continue;
      }

      let shortCode;
      if (customAlias) {
        const trimmedAlias = customAlias.trim();
        const aliasRegex = /^[a-zA-Z0-9-_]+$/;
        
        if (!aliasRegex.test(trimmedAlias) || trimmedAlias.length < 3 || trimmedAlias.length > 20) {
          errors.push({ row: i + 1, url: longUrl, message: `Invalid custom alias "${trimmedAlias}"` });
          continue;
        }

        const aliasExists = await Url.findByCustomAlias(trimmedAlias);
        const codeExists = await Url.findByShortCode(trimmedAlias);
        if (aliasExists || codeExists) {
          errors.push({ row: i + 1, url: longUrl, message: `Custom alias "${trimmedAlias}" is already taken` });
          continue;
        }
        shortCode = trimmedAlias;
      } else {
        shortCode = await generateShortCode();
      }

      let expiryDate = null;
      if (expiryDateStr) {
        const exp = new Date(expiryDateStr);
        if (!isNaN(exp.getTime()) && exp > new Date()) {
          expiryDate = exp;
        } else {
          errors.push({ row: i + 1, url: longUrl, message: `Invalid or past expiry date "${expiryDateStr}"` });
          continue;
        }
      }

      try {
        const newUrl = await Url.create({
          longUrl,
          shortCode,
          customAlias: customAlias ? customAlias.trim() : null,
          userId,
          expiryDate,
          isPublicStats: false
        });
        results.push(newUrl);
      } catch (dbErr) {
        errors.push({ row: i + 1, url: longUrl, message: dbErr.message });
      }
    }

    res.status(200).json({
      successCount: results.length,
      errorCount: errors.length,
      results,
      errors
    });
  } catch (err) {
    console.error('Bulk upload error:', err);
    res.status(500).json({ message: 'Server error processing CSV' });
  }
});

// @route   GET api/urls/stats/:shortCode
// @desc    Get analytics for a specific URL
// @access  Public (if stats are public) / Private (if owner)
router.get('/stats/:shortCode', optionalAuth, async (req, res) => {
  const { shortCode } = req.params;

  try {
    const url = await Url.findByShortCode(shortCode);
    if (!url) {
      return res.status(404).json({ message: 'Short URL not found' });
    }

    // Check permissions
    const isOwner = req.user && req.user.id === url.user_id;
    if (!url.is_public_stats && !isOwner) {
      return res.status(403).json({ message: 'Access denied: These statistics are private' });
    }

    // Fetch analytical aggregations
    const summary = await Analytics.getSummary(url.id);
    const recent = await Analytics.getRecentVisits(url.id, 15);
    const browsers = await Analytics.getBrowserStats(url.id);
    const operatingSystems = await Analytics.getOsStats(url.id);
    const devices = await Analytics.getDeviceStats(url.id);
    const timeline = await Analytics.getTimelineStats(url.id);

    res.json({
      urlInfo: {
        id: url.id,
        longUrl: url.long_url,
        shortCode: url.short_code,
        customAlias: url.custom_alias,
        expiryDate: url.expiry_date,
        isPublicStats: url.is_public_stats,
        clicks: url.clicks,
        createdAt: url.created_at,
        isOwner
      },
      analytics: {
        summary: {
          totalClicks: summary.total_clicks || 0,
          uniqueClicks: summary.unique_clicks || 0,
          lastVisited: summary.last_visited || null
        },
        recentVisits: recent,
        browsers,
        operatingSystems,
        devices,
        timeline
      }
    });
  } catch (err) {
    console.error('Stats fetch error:', err);
    res.status(500).json({ message: 'Server error fetching analytics' });
  }
});

module.exports = router;
