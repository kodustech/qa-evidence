// S11 harness: real errors.ts / blocked-before-api.ts at merge fc7aaa22fe vs first parent 1a0f44b096 (git show extraction, imports made relative)
const dir = process.argv[2]; const which = process.argv[3];
const { runtimeErrorMessage } = await import(`${dir}/${which}/errors.ts`);
const messages = { 403: undefined, 404: 'This environment no longer exists.', fallback: "Couldn't load the environment" };
class TypedFetchError extends Error { constructor(statusCode, body) { super('x'); this.statusCode = statusCode; this.body = body; } }
const cases = {
  'body-less 403 (WAF page, body undefined)': new TypedFetchError(403, undefined),
  'API 403 {statusCode:403,message}': new TypedFetchError(403, { statusCode: 403, message: 'organizationId does not match the authenticated organization' }),
  '404 from the API': new TypedFetchError(404, { statusCode: 404, message: 'Not Found' }),
};
const out = {};
for (const [k, e] of Object.entries(cases)) out[k] = runtimeErrorMessage(e, { 404: messages[404], fallback: messages.fallback });
if (which === 'merge') {
  const b = await import(`${dir}/merge/blocked-before-api.ts`);
  out['BLOCKED_BEFORE_API_MESSAGE (WEB_NODE_ENV=' + (process.env.WEB_NODE_ENV || '') + ')'] = b.BLOCKED_BEFORE_API_MESSAGE;
  out['template(id + canary query)'] = b.blockedRouteTemplate('/api/proxy/api/parameters/create-or-update-code-review/0b6c3f7e-1111-4a2b-9c3d-123456789abc?x=canary2945');
  out['template(trailing slash)'] = b.blockedRouteTemplate('/api/proxy/api/parameters/create-or-update-code-review/');
  out['template(absolute url, secret id)'] = b.blockedRouteTemplate('https://qa.web.kodus.io/api/proxy/api/runtime/secrets/CANARY_SECRET-123?token=abc');
}
console.log(JSON.stringify({ version: which, ...out }, null, 1));
