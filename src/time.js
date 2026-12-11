// O'zbekiston vaqti: UTC+5, yozgi vaqt yo'q. Bazada vaqt UTC'da saqlanadi (SQLite datetime('now')),
// sahifalarda esa Toshkent vaqtida ko'rsatiladi — server qaysi vaqt mintaqasida bo'lishidan qat'i nazar.
const OFFSET_MS = 5 * 3600 * 1000;

// '2026-12-11 01:40:00' (UTC) -> '2026-12-11 06:40:00' (Toshkent)
function localTime(utc) {
  const d = new Date(String(utc || '').replace(' ', 'T') + 'Z');
  if (Number.isNaN(d.getTime())) return String(utc || '');
  return new Date(d.getTime() + OFFSET_MS).toISOString().slice(0, 19).replace('T', ' ');
}

// Toshkent bo'yicha bugungi (yoki n kun oldingi) sana: 'YYYY-MM-DD'
const localDate = (daysAgo = 0) => new Date(Date.now() + OFFSET_MS - daysAgo * 86400000).toISOString().slice(0, 10);

module.exports = { localTime, localDate };
