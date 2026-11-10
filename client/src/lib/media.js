// Media files live in server/media and are served at /media/... by the API server.
// Set VITE_MEDIA_URL (e.g. https://api.example.com) only when the API runs on a different domain.
const MEDIA_BASE = (import.meta.env.VITE_MEDIA_URL || '').replace(/\/$/, '');

export const mediaUrl = (url) => (url && MEDIA_BASE && url.startsWith('/media/') ? MEDIA_BASE + url : url);

// Widths the server makes resized WebP copies at (server/src/middleware/resize.js). An image lists every one up
// to twice its display width, and the browser downloads the smallest that is sharp on that screen.
// (server/src/middleware/seoHtml.js builds the same list to preload the hero banner: keep the two in step.)
export const IMAGE_WIDTHS = [160, 320, 480, 640, 900, 1200, 1400, 1920];
export const imageSrcSet = (url, width) => {
  const max = Math.min(width * 2, 1920);
  const list = IMAGE_WIDTHS.filter((w) => w <= max);
  if (!list.length || list[list.length - 1] < Math.min(width, 1920)) list.push(IMAGE_WIDTHS.find((w) => w >= Math.min(width, 1920)));
  return list.map((w) => `${mediaUrl(`${url}?w=${w}`)} ${w}w`).join(', ');
};

// Downloadable documents (brochures) rather than images
export const isFileUrl = (url = '') => /\.(pdf|zip)(\?|$)/i.test(url);
export const isFile = (m) => m?.type === 'file' || isFileUrl(m?.url);

export const isVideo = (m) => m?.type === 'video' || /\.(mp4|webm|mov)(\?|$)/i.test(m?.url || '');

// Link that saves the file. On our own domain it is the plain file URL (the link's `download` attribute saves it),
// so search engines count the link as pointing at the brochure itself, not a "?download=1" copy of it.
// With media on another domain `download` is ignored by browsers, so "?download=1" makes the server send it as a download.
export const downloadUrl = (url = '') => {
  if (!/^\/media\//.test(url)) return mediaUrl(url);
  return MEDIA_BASE ? `${mediaUrl(url)}?download=1` : url;
};
