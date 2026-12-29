/** Fragt den Server. In der Handy-App gibt es keinen, dort antwortet handy/www/handy.js mit denselben Daten. */
export async function api(p, method = 'GET', body) {
  if (globalThis.handy) return handy.api(p, method, body);
  const r = await fetch('/api/' + p, { method, ...(body && { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }) }), d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(Error(typeof d.detail === 'string' ? d.detail : 'Der Server antwortet nicht.'), { status: r.status });
  return d;
}
