import fs from 'fs';
import path from 'path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import { publicRoutes, authRoutes, adminRoutes } from './routes/index.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { MEDIA_DIR, MEDIA_URL } from './config/storage.js';
import { restoreFromDatabase } from './utils/mediaStore.js';
import { resizeImage } from './middleware/resize.js';
import { seoHtml } from './middleware/seoHtml.js';

const app = express();
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' }, contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CLIENT_URL?.split(',') || '*' }));
// gzip HTML/CSS/JS/JSON (a CDN in front may re-compress with Brotli; images and PDFs are skipped)
app.use(compression());
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

// images, videos and brochures from server/media; an uploaded file missing on disk
// (fresh Render deploy) is rebuilt from the database copy on its first request
// ("?w=900" serves a resized WebP copy, see middleware/resize.js; "?download=1" makes the browser save the file)
const forceDownload = (req, res, next) => {
  if (req.query.download) res.attachment(decodeURIComponent(path.basename(req.path)));
  next();
};
app.use(MEDIA_URL, forceDownload, resizeImage,express.static(MEDIA_DIR, { maxAge: '30d', fallthrough: true }), restoreFromDatabase);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api', publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

// Production: serve the built React app (client/dist) from the same server
const CLIENT_DIST = path.resolve(MEDIA_DIR, '../../client/dist');
if (fs.existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST, { index: false, maxAge: '7d' }));
  // each page's title, meta description and H1 are in the HTML itself (middleware/seoHtml.js)
  app.get(/^\/(?!api\/|media\/).*/, seoHtml(path.join(CLIENT_DIST, 'index.html')));
}

app.use(notFound);
app.use(errorHandler);
export default app;
