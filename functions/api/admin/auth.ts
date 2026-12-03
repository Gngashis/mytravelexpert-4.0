import {
  AdminEnv,
  buildClearSessionCookie,
  buildSessionCookie,
  clearFailedAttempts,
  createSessionToken,
  getClientIp,
  isRateLimited,
  jsonResponse,
  recordFailedAttempt,
  verifyAdminPassword,
  verifyAdminRequest
} from './_auth';

export async function onRequestGet(context: { request: Request; env: AdminEnv }): Promise<Response> {
  const authenticated = await verifyAdminRequest(context.request, context.env);
  return jsonResponse({
    authenticated,
    configured: Boolean(context.env.ADMIN_PASSWORD && context.env.GITHUB_TOKEN)
  });
}

export async function onRequestDelete(context: { request: Request; env: AdminEnv }): Promise<Response> {
  return jsonResponse(
    { authenticated: false },
    200,
    { 'Set-Cookie': buildClearSessionCookie(context.request) }
  );
}

export async function onRequestPost(context: { request: Request; env: AdminEnv }): Promise<Response> {
  const { request, env } = context;

  if (!env.ADMIN_PASSWORD) {
    return jsonResponse(
      { error: 'Admin authentication is not configured on Cloudflare (missing ADMIN_PASSWORD).' },
      503
    );
  }

  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return jsonResponse(
      { error: 'Too many failed login attempts. Please wait 15 minutes and try again.' },
      429
    );
  }

  let body: any = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const password = typeof body?.password === 'string' ? body.password : '';
  if (!verifyAdminPassword(password, env)) {
    recordFailedAttempt(ip);
    return jsonResponse({ error: 'Invalid administrator password.' }, 401);
  }

  clearFailedAttempts(ip);
  const token = await createSessionToken(env);
  if (!token) {
    return jsonResponse({ error: 'Failed to create session token.' }, 500);
  }

  return jsonResponse(
    { authenticated: true },
    200,
    { 'Set-Cookie': buildSessionCookie(token, request) }
  );
}
