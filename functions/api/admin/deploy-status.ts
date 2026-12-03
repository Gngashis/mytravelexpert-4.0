import { AdminEnv, jsonResponse, verifyAdminRequest } from './_auth';

export async function onRequestGet(context: { request: Request; env: AdminEnv }): Promise<Response> {
  const { request, env } = context;

  if (!(await verifyAdminRequest(request, env))) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  const githubToken = env.GITHUB_TOKEN;
  if (!githubToken) {
    return jsonResponse({ error: 'GITHUB_TOKEN not configured' }, 503);
  }

  const urlObj = new URL(request.url);
  const sha = urlObj.searchParams.get('sha');
  if (!sha || !/^[a-f0-9]{7,40}$/i.test(sha)) {
    return jsonResponse({ error: 'Invalid commit sha' }, 400);
  }

  const repo = env.GITHUB_REPO || 'Gngashis/mytravelexpert-4.0';

  try {
    const statusRes = await fetch(`https://api.github.com/repos/${repo}/commits/${sha}/status`, {
      headers: {
        Authorization: `Bearer ${githubToken}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'MyTravelExpert-LiveEditor-CF'
      }
    });
    const statusJson: any = statusRes.ok ? await statusRes.json() : null;
    const statuses = Array.isArray(statusJson?.statuses) ? statusJson.statuses : [];
    const cfStatus = statuses.find((s: any) =>
      String(s.context || '').toLowerCase().includes('cloudflare')
    );

    return jsonResponse({
      sha,
      state: cfStatus?.state || statusJson?.state || 'pending',
      description: cfStatus?.description || 'Waiting for Cloudflare Pages deployment...',
      targetUrl: cfStatus?.target_url || null
    });
  } catch (err: any) {
    return jsonResponse({ error: err?.message || 'Status lookup failed' }, 502);
  }
}
