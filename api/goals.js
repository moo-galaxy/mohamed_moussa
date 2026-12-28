// GET: يرجّع الأهداف للجميع. POST: يتأكد من الباسورد ويحفظ.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY = 'goals2027';

async function redis(...cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || r.status);
  return j.result;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (!URL_ || !TOKEN || !process.env.GOALS_PASSWORD) return res.status(500).json({ error: 'setup' });
    const current = JSON.parse((await redis('GET', KEY)) || 'null');
    if (req.method === 'GET') return res.status(200).json({ data: current });
    if (req.method !== 'POST') return res.status(405).end();

    // حماية من التخمين: 10 محاولات غلط كل ربع ساعة
    const fails = 'fails:' + String(req.headers['x-forwarded-for'] || '').split(',')[0];
    if (Number(await redis('GET', fails)) >= 10) return res.status(429).json({ error: 'wait' });
    const { password, data, base } = req.body || {};
    if (password !== process.env.GOALS_PASSWORD) {
      await redis('INCR', fails);
      await redis('EXPIRE', fails, 900);
      return res.status(401).json({ error: 'password' });
    }
    if (!data) return res.status(200).json({ data: current });
    if (!Array.isArray(data.goals) || JSON.stringify(data).length > 200000) return res.status(400).json({ error: 'data' });
    // لو جهاز تاني حفظ بعد ما الصفحة دي اتفتحت، متكتبش فوقه
    if (current && current.updated !== base) return res.status(409).json({ data: current });
    data.updated = Date.now();
    await redis('SET', KEY, JSON.stringify(data));
    return res.status(200).json({ data });
  } catch (e) {
    return res.status(500).json({ error: 'server' });
  }
};
