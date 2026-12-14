const express = require('express');
const fs = require('fs');
const path = require('path');
const { buildSitemapXml } = require('../services/seoService');

/**
 * Builds the storefront & admin HTML page router for the given frontend root.
 * @param {string} frontendPath
 * @returns {import('express').Router}
 */
function createPageRoutes(frontendPath) {
  const router = express.Router();

  router.get('/robots.txt', (req, res) => {
    const robotsFile = path.join(frontendPath, 'robots.txt');
    if (fs.existsSync(robotsFile)) {
      res.type('text/plain');
      return res.sendFile(robotsFile);
    }
    res.type('text/plain').send('User-agent: *\nAllow: /\nSitemap: /sitemap.xml\n');
  });

function resolveSafeOrigin(req) {
  if (process.env.PUBLIC_SITE_URL) return String(process.env.PUBLIC_SITE_URL).replace(/\/+$/, '');
  const rawHost = String(req.get('host') || '').trim().toLowerCase();
  const allowedHosts = new Set(['localhost:5000', '127.0.0.1:5000', 'localhost:3000', '127.0.0.1:3000', 'rentique.in', 'www.rentique.in']);
  if (process.env.FRONTEND_URL) {
    try { allowedHosts.add(new URL(process.env.FRONTEND_URL).host.toLowerCase()); } catch (_) {}
  }
  if (allowedHosts.has(rawHost)) return `${req.protocol}://${rawHost}`;
  return `http://127.0.0.1:${process.env.PORT || 5000}`;
}

  router.get('/sitemap.xml', async (req, res) => {
    try {
      const origin = resolveSafeOrigin(req);
      const xml = await buildSitemapXml(origin);
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.send(xml);
    } catch (err) {
      const fallback = path.join(frontendPath, 'sitemap.xml');
      if (fs.existsSync(fallback)) return res.sendFile(fallback);
      return res.status(500).send('Unable to generate sitemap');
    }
  });

  const servePage = (pageName) => (req, res) => {
    const file = path.join(frontendPath, pageName);
    if (fs.existsSync(file)) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      return res.sendFile(file);
    }
    return res.status(404).send(`Page ${pageName} not found.`);
  };

  const pageMap = [
    ['/', 'index.html'],
    ['/index.html', 'index.html'],
    ['/products', 'products.html'],
    ['/products.html', 'products.html'],
    ['/product', 'products.html'],
    ['/product/:id', 'product.html'],
    ['/categories', 'categories.html'],
    ['/categories.html', 'categories.html'],
    ['/occasions', 'occasions.html'],
    ['/occasions.html', 'occasions.html'],
    ['/checklist', 'checklist.html'],
    ['/checklist.html', 'checklist.html'],
    ['/reminders', 'reminders.html'],
    ['/reminders.html', 'reminders.html'],
    ['/group-planner', 'group-planner.html'],
    ['/group-planner.html', 'group-planner.html'],
    ['/wishlist', 'wishlist.html'],
    ['/wishlist.html', 'wishlist.html'],
    ['/notifications', 'notifications.html'],
    ['/notifications.html', 'notifications.html'],
    ['/list-item', 'list-item.html'],
    ['/list-item.html', 'list-item.html'],
    ['/basket-builder', 'basket-builder.html'],
    ['/basket-builder.html', 'basket-builder.html'],
    ['/demand-radar', 'demand-radar.html'],
    ['/demand-radar.html', 'demand-radar.html'],
    ['/pricing', 'pricing.html'],
    ['/pricing.html', 'pricing.html'],
    ['/checkout', 'checkout.html'],
    ['/checkout.html', 'checkout.html'],
    ['/checkout/:quoteId', 'checkout.html'],
    ['/dashboard', 'dashboard.html'],
    ['/dashboard.html', 'dashboard.html'],
    ['/my-rentals', 'my-rentals.html'],
    ['/my-rentals.html', 'my-rentals.html'],
    ['/login', 'login.html'],
    ['/login.html', 'login.html'],
    ['/signup', 'signup.html'],
    ['/signup.html', 'signup.html'],
    ['/register', 'signup.html'],
    ['/terms', 'terms.html'],
    ['/terms.html', 'terms.html'],
    ['/terms-and-conditions', 'terms.html'],
    ['/admin', 'admin.html'],
    ['/admin.html', 'admin.html'],
    ['/admin/inventory', 'admin-inventory.html'],
    ['/admin-inventory.html', 'admin-inventory.html'],
    ['/admin/operations', 'admin-operations.html'],
    ['/admin-operations.html', 'admin-operations.html'],
    ['/admin/pricelists', 'admin-pricelists.html'],
    ['/admin-pricelists.html', 'admin-pricelists.html'],
    ['/admin/reports', 'admin-reports.html'],
    ['/admin-reports.html', 'admin-reports.html']
  ];

  router.get('/admin', (req, res) => res.redirect('/admin/inventory'));
  for (const [routePath, htmlFile] of pageMap) {
    router.get(routePath, servePage(htmlFile));
  }

  return router;
}

module.exports = createPageRoutes;

