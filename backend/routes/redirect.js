const express = require('express');
const router = express.Router();
const UAParser = require('ua-parser-js');
const Url = require('../models/Url');
const Analytics = require('../models/Analytics');

// Simulated list of countries for demonstration on localhost
const SIMULATED_COUNTRIES = ['India', 'United States', 'Germany', 'United Kingdom', 'Canada', 'Singapore', 'Australia', 'Japan', 'France', 'Netherlands'];

const getHtmlTemplate = (title, header, message, isError = true) => {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title} | ShrinkMetrics</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800&display=swap');
        body {
          margin: 0;
          padding: 0;
          font-family: 'Outfit', sans-serif;
          background: radial-gradient(circle at 50% 50%, #1a1a2e 0%, #0f0c1b 100%);
          color: #f3f4f6;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
        }
        .container {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          padding: 3rem;
          border-radius: 24px;
          text-align: center;
          max-width: 480px;
          width: 90%;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
          animation: fadeIn 0.8s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .icon {
          font-size: 4.5rem;
          margin-bottom: 1.5rem;
          display: inline-block;
          animation: pulse 2s infinite ease-in-out;
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); filter: drop-shadow(0 0 10px rgba(239, 68, 68, 0)); }
          50% { transform: scale(1.08); filter: drop-shadow(0 0 20px rgba(239, 68, 68, 0.4)); }
        }
        h1 {
          font-weight: 800;
          margin: 0 0 1rem 0;
          font-size: 2.2rem;
          background: linear-gradient(135deg, #ff8c00 0%, #e52d27 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        p {
          font-size: 1.1rem;
          line-height: 1.6;
          color: #9ca3af;
          margin-bottom: 2rem;
        }
        .btn {
          display: inline-block;
          background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
          color: white;
          text-decoration: none;
          padding: 0.8rem 2rem;
          border-radius: 12px;
          font-weight: 600;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(99, 102, 241, 0.4);
        }
        .btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(99, 102, 241, 0.6);
        }
        .footer {
          margin-top: 2.5rem;
          font-size: 0.8rem;
          color: #4b5563;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="icon">${isError ? '⚠️' : '🎉'}</div>
        <h1>${header}</h1>
        <p>${message}</p>
        <a href="/" class="btn">Go to Dashboard</a>
        <div class="footer">
          Powered by ShrinkMetrics URL Shortener
        </div>
      </div>
    </body>
    </html>
  `;
};

// @route   GET /r/:shortCode
// @desc    Redirect to original URL and log analytics
// @access  Public
router.get('/:shortCode', async (req, res) => {
  const { shortCode } = req.params;

  try {
    const url = await Url.findByShortCode(shortCode);
    if (!url) {
      return res.status(404).send(getHtmlTemplate('Not Found', 'URL Not Found', 'The shortened link you are looking for does not exist or has been deleted.'));
    }

    // Check expiry
    if (url.expiry_date && new Date(url.expiry_date) <= new Date()) {
      return res.status(410).send(getHtmlTemplate('Expired', 'Link Expired', 'This shortened link has expired and is no longer available.'));
    }

    // Parse user agent
    const userAgentStr = req.headers['user-agent'] || '';
    const parser = new UAParser(userAgentStr);
    const parsedAgent = parser.getResult();

    // Extract device/browser/os details
    const browser = parsedAgent.browser.name || 'Unknown Browser';
    const os = parsedAgent.os.name || 'Unknown OS';
    
    // UAParser device type
    let device = 'Desktop';
    if (parsedAgent.device.type === 'mobile') {
      device = 'Mobile';
    } else if (parsedAgent.device.type === 'tablet') {
      device = 'Tablet';
    }

    // Client IP Address
    let ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
    if (ip.includes(',')) {
      ip = ip.split(',')[0].trim();
    }

    // Approximate Country
    // For localhost testing (IPv4 local loopback or IPv6), assign a random simulated country
    let country = 'Localhost';
    if (ip === '127.0.0.1' || ip === '::1' || ip.startsWith('fe80') || ip.startsWith('::ffff:127.')) {
      const randomIndex = Math.floor(Math.random() * SIMULATED_COUNTRIES.length);
      country = SIMULATED_COUNTRIES[randomIndex];
    } else {
      // If we had a geoip database we would check it, but a simple lookup or headers works
      // Check for Cloudflare country header
      country = req.headers['cf-ipcountry'] || 'Unknown';
    }

    // Log Analytics asynchronously (don't block the redirect)
    Analytics.create({
      urlId: url.id,
      ip,
      userAgent: userAgentStr,
      browser,
      os,
      device,
      country
    }).catch(err => console.error('Error logging analytics:', err));

    // Increment click count asynchronously
    Url.incrementClicks(url.id).catch(err => console.error('Error incrementing clicks:', err));

    // Redirect to original URL
    res.redirect(302, url.long_url);
  } catch (err) {
    console.error('Redirection error:', err);
    res.status(500).send(getHtmlTemplate('Server Error', 'Internal Server Error', 'An error occurred while redirecting. Please try again later.'));
  }
});

module.exports = router;
