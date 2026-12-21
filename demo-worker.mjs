const path = '/api/demo-request';
const recipient = 'sales@flashintel.net';
const sender = 'demo-requests@forms.flashintel.net';
const cap = 12 * 1024;
const limits = { firstname:80, lastname:80, email:254, company:120, message:1500 };
const reply = (status, code, extra = {}) => Response.json({ ok: status === 200, code }, {
  status, headers: { 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff', ...extra }
});
async function readBody(req) {
  const length = req.headers.get('content-length');
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > cap)) return { error:413 };
  if (!req.body) return { error:400 };
  const reader = req.body.getReader();
  const chunks = []; let size = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > cap) { await reader.cancel().catch(() => {}); return { error:413 }; }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size); let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
    return { value: JSON.parse(new TextDecoder('utf-8',{ fatal:true }).decode(bytes)) };
  } catch { return { error:400 }; }
  finally { reader.releaseLock(); }
}
export default { async fetch(req, env) {
  const url = new URL(req.url);
  if (url.pathname === '/api/demo-delivery-check') {
    if (env.DEMO_PREVIEW_ONLY !== '1' || !env.DEMO_TEST_DIGEST ||
        Date.now() >= Number(env.DEMO_TEST_EXPIRY) || req.method !== 'POST') return reply(404,'not_found');
    const secret = req.headers.get('Authorization') || '';
    if (!/^Bearer [a-f0-9]{64}$/.test(secret)) return reply(404,'not_found');
    const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret.slice(7)));
    const hash = Array.from(new Uint8Array(buffer), b => b.toString(16).padStart(2,'0')).join('');
    let diff = 0;
    for (let i=0;i<64;i++) diff |= hash.charCodeAt(i) ^ env.DEMO_TEST_DIGEST.charCodeAt(i);
    if (diff !== 0) return reply(404,'not_found');
    try {
      const result = await env.DEMO_EMAIL.send({
        from:sender,to:recipient,subject:'FlashIntel website demo request',
        text:'FlashIntel delivery test. No customer data. No reply needed.'
      });
      return Response.json({ok:true,messageId:result?.messageId ?? null},{headers:{'Cache-Control':'no-store'}});
    } catch { return reply(503,'delivery_unavailable'); }
  }
  if (url.pathname !== path) return env.ASSETS.fetch(req);
  if (req.method !== 'POST') return reply(405,'method',{ Allow:'POST' });
  if (url.origin !== (env.DEMO_ORIGIN || 'https://flashintel.net') ||
      req.headers.get('origin') !== url.origin ||
      req.headers.get('sec-fetch-site') !== 'same-origin') return reply(403,'origin');
  if (req.headers.get('content-type')?.split(';',1)[0].trim().toLowerCase() !== 'application/json') return reply(415,'content_type');
  if (env.DEMO_PREVIEW_ONLY === '1') {
    const sample = await readBody(req);
    if (sample.error || !sample.value || typeof sample.value !== 'object' || Array.isArray(sample.value))
      return reply(sample.error || 400, 'invalid_body');
    return reply(200,'preview_only');
  }
  if (!env.DEMO_EMAIL?.send || !env.DEMO_IP_LIMIT?.limit || !env.DEMO_TOTAL_LIMIT?.limit) return reply(503,'unavailable');
  const ip = req.headers.get('cf-connecting-ip');
  if (!ip) return reply(503,'unavailable');
  try {
    if (!(await env.DEMO_IP_LIMIT.limit({ key: ip })).success) return reply(429,'rate',{ 'Retry-After':'60' });
    const parsed = await readBody(req);
    if (parsed.error) return reply(parsed.error,'invalid_body');
    const input = parsed.value;
    if (!input || typeof input !== 'object' || Array.isArray(input) ||
        Object.keys(input).some(k => !Object.hasOwn(limits,k) && k !== 'website')) return reply(400,'invalid_fields');
    if (typeof input.website !== 'string' || input.website !== '') return reply(400,'invalid_fields');
    const clean = {};
    for (const [key,max] of Object.entries(limits)) {
      if (typeof input[key] !== 'string') return reply(400,'invalid_fields');
      const value = input[key].trim();
      if (!value || value.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value) ||
          (key !== 'message' && /[\r\n\t]/.test(value))) return reply(400,'invalid_fields');
      clean[key] = value;
    }
    if (!/^[^\s@<>"(),:;\\]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,63}$/.test(clean.email))
      return reply(400,'invalid_fields');
    if (!(await env.DEMO_TOTAL_LIMIT.limit({ key:'demo' })).success) return reply(429,'rate',{ 'Retry-After':'60' });
    await env.DEMO_EMAIL.send({
      from:sender, to:recipient, subject:'FlashIntel website demo request',
      text:['Name: '+clean.firstname+' '+clean.lastname, 'Business email: '+clean.email,
        'Company: '+clean.company, '', 'Message:', clean.message].join('\n')
    });
    return reply(200,'accepted');
  } catch { return reply(503,'unavailable'); }
} };
