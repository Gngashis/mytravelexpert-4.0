import { AdminEnv, jsonResponse, verifyAdminRequest } from './_auth';

const ALLOWED_DATA_FILES = new Set([
  'src/data/cms-config.json',
  'src/data/packages.json',
  'src/data/destinations.json',
  'src/data/hotels.json',
  'src/data/taxis.json',
  'src/data/contact.json'
]);

const UPLOAD_PATH_REGEX = /^public\/uploads\/[a-zA-Z0-9._-]+$/;

function isAllowedRepoPath(filePath: string): boolean {
  if (ALLOWED_DATA_FILES.has(filePath)) return true;
  if (UPLOAD_PATH_REGEX.test(filePath) && !filePath.includes('..')) return true;
  return false;
}

async function ghRequest(
  path: string,
  token: string,
  options: { method?: string; body?: unknown } = {}
) {
  const res = await fetch(`https://api.github.com${path}`, {
    method: options.method || 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'MyTravelExpert-LiveEditor-CF',
      ...(options.body ? { 'Content-Type': 'application/json' } : {})
    },
    ...(options.body ? { body: JSON.stringify(options.body) } : {})
  });
  const text = await res.text();
  let json: any = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { message: text };
  }
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status}: ${json?.message || text || 'Unknown error'}`);
  }
  return json;
}

export async function onRequestPost(context: { request: Request; env: AdminEnv }): Promise<Response> {
  const { request, env } = context;

  if (!(await verifyAdminRequest(request, env))) {
    return jsonResponse({ error: 'Unauthorized. Please log in at /admin.' }, 401);
  }

  const githubToken = env.GITHUB_TOKEN;
  if (!githubToken) {
    return jsonResponse(
      { error: 'GitHub synchronization is not configured on Cloudflare (missing GITHUB_TOKEN).' },
      503
    );
  }

  const repo = env.GITHUB_REPO || 'Gngashis/mytravelexpert-4.0';
  const branch = env.GITHUB_BRANCH || 'main';

  let body: any = {};
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const files = Array.isArray(body?.files) ? body.files : [];
  if (files.length === 0) {
    return jsonResponse({ error: 'No files provided to publish.' }, 400);
  }

  for (const f of files) {
    if (!f || typeof f.path !== 'string' || typeof f.content !== 'string') {
      return jsonResponse({ error: 'Invalid file entry.' }, 400);
    }
    if (!isAllowedRepoPath(f.path)) {
      return jsonResponse({ error: `Path not allowed for live editing: ${f.path}` }, 403);
    }
  }

  const commitMessage =
    typeof body?.commitMessage === 'string' && body.commitMessage.trim().length > 0
      ? body.commitMessage.trim().slice(0, 120)
      : 'cms(live): update site configuration via live editor';

  try {
    const refData = await ghRequest(`/repos/${repo}/git/ref/heads/${branch}`, githubToken);
    const baseCommitSha = refData.object.sha;
    const baseCommit = await ghRequest(`/repos/${repo}/git/commits/${baseCommitSha}`, githubToken);
    const baseTreeSha = baseCommit.tree.sha;

    const treeEntries = [];
    for (const file of files) {
      const encoding = file.encoding === 'base64' ? 'base64' : 'utf-8';
      const blob = await ghRequest(`/repos/${repo}/git/blobs`, githubToken, {
        method: 'POST',
        body: { content: file.content, encoding }
      });
      treeEntries.push({
        path: file.path,
        mode: '100644',
        type: 'blob',
        sha: blob.sha
      });
    }

    const newTree = await ghRequest(`/repos/${repo}/git/trees`, githubToken, {
      method: 'POST',
      body: {
        base_tree: baseTreeSha,
        tree: treeEntries
      }
    });

    const newCommit = await ghRequest(`/repos/${repo}/git/commits`, githubToken, {
      method: 'POST',
      body: {
        message: commitMessage,
        tree: newTree.sha,
        parents: [baseCommitSha],
        author: {
          name: 'Ashis Gurung (Live Editor)',
          email: 'gngashis20@gmail.com',
          date: new Date().toISOString()
        }
      }
    });

    await ghRequest(`/repos/${repo}/git/refs/heads/${branch}`, githubToken, {
      method: 'PATCH',
      body: { sha: newCommit.sha, force: false }
    });

    return jsonResponse({
      ok: true,
      repo,
      branch,
      commitSha: newCommit.sha,
      commitUrl: `https://github.com/${repo}/commit/${newCommit.sha}`,
      filesPublished: files.map((f: any) => f.path)
    });
  } catch (err: any) {
    return jsonResponse(
      { error: err?.message || 'Failed to synchronize changes with GitHub.' },
      502
    );
  }
}
