import fs from 'node:fs';
import path from 'node:path';

const USERNAME = 'shruhood';
const ORGS = ['Digital-India-Project', 'Kathal-OS', 'bake-web', 'wendoro'];

const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'shruhood-universe-updater',
};

if (process.env.GITHUB_TOKEN) {
  headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
}

/**
 * @param {string} url
 */
async function fetchJson(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status} for ${url}`);
  }
  return res.json();
}

/**
 * @param {string} type
 */
function formatEventAction(type) {
  switch (type) {
    case 'PushEvent':
      return 'Pushed commits to';
    case 'CreateEvent':
      return 'Created repository or branch in';
    case 'WatchEvent':
      return 'Starred repository';
    case 'ForkEvent':
      return 'Forked repository';
    case 'PullRequestEvent':
      return 'Updated pull request in';
    case 'IssuesEvent':
      return 'Updated issue in';
    case 'ReleaseEvent':
      return 'Published release in';
    default:
      return 'Activity in';
  }
}

/**
 * @param {string} iso
 */
function formatShortDate(iso) {
  try {
    return new Date(iso).toISOString().slice(0, 10);
  } catch {
    return iso;
  }
}

/**
 * @param {string} filePath
 * @param {string} replacement
 */
function replaceMarkerBlock(filePath, replacement) {
  if (!fs.existsSync(filePath)) return false;
  const startMarker = '<!-- AUTO-STATS:START -->';
  const endMarker = '<!-- AUTO-STATS:END -->';
  const content = fs.readFileSync(filePath, 'utf8');
  const startIdx = content.indexOf(startMarker);
  const endIdx = content.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) return false;

  const updated =
    content.slice(0, startIdx + startMarker.length) +
    '\n' +
    replacement.trim() +
    '\n' +
    content.slice(endIdx);

  if (updated !== content) {
    fs.writeFileSync(filePath, updated, 'utf8');
    return true;
  }
  return false;
}

async function main() {
  const userRaw = await fetchJson(`https://api.github.com/users/${USERNAME}`);
  const reposRaw = await fetchJson(
    `https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated`
  );
  const eventsRaw = await fetchJson(
    `https://api.github.com/users/${USERNAME}/events/public?per_page=15`
  ).catch(() => []);

  const user = {
    login: userRaw.login,
    name: userRaw.name,
    bio: userRaw.bio,
    blog: userRaw.blog,
    location: userRaw.location,
    company: userRaw.company,
    public_repos: userRaw.public_repos ?? 0,
    followers: userRaw.followers ?? 0,
    following: userRaw.following ?? 0,
    avatar_url: userRaw.avatar_url,
    html_url: userRaw.html_url,
    created_at: userRaw.created_at,
  };

  const userRepos = Array.isArray(reposRaw)
    ? reposRaw.map((r) => ({
        id: r.id,
        name: r.name,
        full_name: r.full_name,
        description: r.description,
        html_url: r.html_url,
        homepage: r.homepage || null,
        language: r.language,
        stargazers_count: r.stargazers_count ?? 0,
        forks_count: r.forks_count ?? 0,
        updated_at: r.updated_at,
        topics: Array.isArray(r.topics) ? r.topics : [],
        fork: Boolean(r.fork),
        ownerLogin: r.owner?.login ?? USERNAME,
      }))
    : [];

  const events = Array.isArray(eventsRaw)
    ? eventsRaw.slice(0, 8).map((ev) => ({
        id: String(ev.id),
        type: ev.type,
        repoName: ev.repo?.name ?? 'github/repository',
        createdAt: ev.created_at,
        actionLabel: formatEventAction(ev.type),
      }))
    : [];

  /** @type {Record<string, any>} */
  const orgStats = {};
  for (const org of ORGS) {
    try {
      const orgJson = await fetchJson(`https://api.github.com/users/${org}`);
      const orgReposJson = await fetchJson(
        `https://api.github.com/users/${org}/repos?per_page=30&sort=updated`
      ).catch(() => []);

      const parsedRepos = Array.isArray(orgReposJson)
        ? orgReposJson.map((r) => ({
            id: r.id,
            name: r.name,
            full_name: r.full_name,
            description: r.description,
            html_url: r.html_url,
            homepage: r.homepage || null,
            language: r.language,
            stargazers_count: r.stargazers_count ?? 0,
            forks_count: r.forks_count ?? 0,
            updated_at: r.updated_at,
            topics: Array.isArray(r.topics) ? r.topics : [],
            fork: Boolean(r.fork),
            ownerLogin: org,
          }))
        : [];

      const stars = parsedRepos.reduce((acc, r) => acc + r.stargazers_count, 0);
      /** @type {Map<string, number>} */
      const langCounts = new Map();
      for (const r of parsedRepos) {
        if (r.language) langCounts.set(r.language, (langCounts.get(r.language) ?? 0) + 1);
      }
      const primaryLanguage =
        Array.from(langCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

      orgStats[org] = {
        orgLogin: org,
        publicRepos: orgJson.public_repos ?? parsedRepos.length,
        stars,
        primaryLanguage,
        bio: orgJson.bio || null,
        repos: parsedRepos,
      };
    } catch {
      // skip if unavailable
    }
  }

  const userStars = userRepos.reduce((acc, r) => acc + r.stargazers_count, 0);
  const orgStars = Object.values(orgStats).reduce((acc, o) => acc + (o.stars || 0), 0);
  const orgReposTotal = Object.values(orgStats).reduce(
    (acc, o) => acc + (o.publicRepos || 0),
    0
  );

  const generatedAt = new Date().toISOString();
  const snapshot = {
    generatedAt,
    user,
    userRepos,
    orgStats,
    events,
  };

  const publicDir = path.resolve(process.cwd(), 'public');
  fs.mkdirSync(publicDir, { recursive: true });
  fs.writeFileSync(
    path.join(publicDir, 'live-stats.json'),
    JSON.stringify(snapshot, null, 2) + '\n',
    'utf8'
  );

  const recentReposRows = userRepos
    .slice(0, 4)
    .map(
      (r) =>
        `| [\`${r.name}\`](${r.html_url}) | ${r.language ?? '—'} | ${r.stargazers_count} | ${formatShortDate(r.updated_at)} |`
    )
    .join('\n');

  const recentEventsList =
    events.length > 0
      ? events
          .slice(0, 4)
          .map(
            (ev) =>
              `- ${ev.actionLabel} [\`${ev.repoName}\`](https://github.com/${ev.repoName}) · \`${formatShortDate(ev.createdAt)}\``
          )
          .join('\n')
      : `- Active across [\`github.com/${USERNAME}\`](https://github.com/${USERNAME})`;

  const markdownBlock = `
<div align="center">

| Followers | Following | Personal Repos | Ecosystem Repos | Total Public Stars |
| :---: | :---: | :---: | :---: | :---: |
| **${user.followers}** | **${user.following}** | **${user.public_repos}** | **${user.public_repos + orgReposTotal}** | **${userStars + orgStars}** |

</div>

**Latest Public Repositories**

| Repository | Language | Stars | Updated |
| :--- | :--- | :---: | :---: |
${recentReposRows}

**Recent Public Activity**

${recentEventsList}

<sub>Auto-synced via GitHub Actions · Last updated \`${formatShortDate(generatedAt)}\`</sub>
`;

  replaceMarkerBlock(path.resolve(process.cwd(), 'README.md'), markdownBlock);
  replaceMarkerBlock(path.resolve(process.cwd(), 'profile/README.md'), markdownBlock);
  console.log(
    `Updated live-stats.json and README markers (followers=${user.followers}, following=${user.following}, repos=${user.public_repos + orgReposTotal}, stars=${userStars + orgStars})`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
