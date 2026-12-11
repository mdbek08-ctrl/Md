// Saytning asosiy manzili. SITE_URL (masalan https://shveyniy.uz) berilsa, canonical/OG havolalar,
// sitemap va www -> asosiy domen yo'naltirishi shu manzil bo'yicha ishlaydi.
let SITE = null;
if (process.env.SITE_URL) {
  try {
    SITE = new URL(process.env.SITE_URL);
  } catch {
    console.warn(`[site] SITE_URL noto'g'ri: ${process.env.SITE_URL}`);
  }
}

const baseUrl = req => (SITE ? SITE.origin : `${req.protocol}://${req.get('host')}`);

module.exports = { SITE, baseUrl };
