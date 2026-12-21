import { Router } from 'express';
import Product from '../models/Product.js';
import Project from '../models/Project.js';

const router = Router();

router.get('/robots.txt', (req, res) => {
  const siteUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: ${siteUrl}/sitemap.xml\n`
  );
});

router.get('/sitemap.xml', async (_req, res) => {
  try {
    const siteUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const [products, projects] = await Promise.all([
      Product.find({ isPublished: true }).select('slug updatedAt'),
      Project.find({ isPublished: true }).select('slug updatedAt'),
    ]);

    const staticRoutes = ['', '/products', '/categories', '/projects', '/about', '/reviews', '/contact', '/cart'];
    const urls = [
      ...staticRoutes.map((route) => ({
        loc: `${siteUrl}${route}`,
        lastmod: new Date().toISOString(),
      })),
      ...products.map((p) => ({
        loc: `${siteUrl}/products/${p.slug}`,
        lastmod: p.updatedAt.toISOString(),
      })),
      ...projects.map((pr) => ({
        loc: `${siteUrl}/projects?project=${pr.slug}`,
        lastmod: pr.updatedAt.toISOString(),
      })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.type('application/xml').send(xml);
  } catch {
    res.status(500).send('Error generating sitemap');
  }
});

export default router;
