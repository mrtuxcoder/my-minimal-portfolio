export interface PullRequestItem {
  number: number;
  title: string;
  url: string;
  mergedAt?: string;
}

export interface RepositoryGroup {
  name: string;
  repoUrl: string;
  pullRequests: PullRequestItem[];
  totalCount?: number;
}

export interface GitHubIssueSearchItem {
  title: string;
  html_url: string;
  number: number;
  closed_at?: string;
  pull_request?: {
    merged_at?: string;
  };
}

export const HIDDEN_PR_NUMBERS = new Set([23485]);

export function isHiddenPR(item: { html_url?: string; number?: number }): boolean {
  if (item.number && HIDDEN_PR_NUMBERS.has(item.number)) {
    return true;
  }
  if (item.html_url && item.html_url.includes("meshery/meshery/pull/23485")) {
    return true;
  }
  return false;
}

export const allFallbackRepositories: RepositoryGroup[] = [
  {
    name: "meshery/meshery",
    repoUrl: "https://github.com/meshery/meshery",
    pullRequests: [
      {
        number: 24701,
        title: "refactor(pattern): use MeshKit map converters",
        url: "https://github.com/meshery/meshery/pull/24701",
        mergedAt: "2026-11-30T14:38:29Z",
      },
      {
        number: 23485,
        title: "Add Guganraj Rengaraju's introduction to meetings",
        url: "https://github.com/meshery/meshery/pull/23485",
        mergedAt: "2026-11-13T15:05:12Z",
      },
    ],
  },
  {
    name: "meshery/meshery-operator",
    repoUrl: "https://github.com/meshery/meshery-operator",
    pullRequests: [
      {
        number: 977,
        title: "chore(utils): remove unused Endpoint.go",
        url: "https://github.com/meshery/meshery-operator/pull/977",
        mergedAt: "2026-11-30T05:22:14Z",
      },
    ],
  },
  {
    name: "meshery/meshkit",
    repoUrl: "https://github.com/meshery/meshkit",
    pullRequests: [
      {
        number: 1208,
        title: "feat(kubernetes): resolve canonical cluster IDs",
        url: "https://github.com/meshery/meshkit/pull/1208",
        mergedAt: "2026-11-29T14:54:44Z",
      },
      {
        number: 1180,
        title: "[utils/broadcast] Make Broadcaster.Close() idempotent and prevent post-close deadlocks",
        url: "https://github.com/meshery/meshkit/pull/1180",
        mergedAt: "2026-11-17T17:56:00Z",
      },
      {
        number: 1177,
        title: "[utils/broadcast] test: add unit tests for broadcaster lifecycle and concurrency",
        url: "https://github.com/meshery/meshkit/pull/1177",
        mergedAt: "2026-11-17T06:35:14Z",
      },
      {
        number: 1168,
        title: "[generators/artifacthub] Add unit tests for 5xx recovery, retry exhaustion, and transport errors",
        url: "https://github.com/meshery/meshkit/pull/1168",
        mergedAt: "2026-11-14T16:48:42Z",
      },
      {
        number: 1167,
        title: "[ArtifactHub] Add exponential backoff retry for 429 and 5xx responses",
        url: "https://github.com/meshery/meshkit/pull/1167",
        mergedAt: "2026-11-14T08:27:01Z",
      },
    ],
  },
  {
    name: "sandbox-quantum/switch",
    repoUrl: "https://github.com/sandbox-quantum/switch",
    pullRequests: [
      {
        number: 1505,
        title: "fix(telegram): configure explicit network timeouts on application builder",
        url: "https://github.com/sandbox-quantum/switch/pull/1505",
        mergedAt: "2026-11-09T17:05:48Z",
      },
    ],
  },
  {
    name: "se7engoodfellas/zenmix",
    repoUrl: "https://github.com/se7engoodfellas/zenmix",
    pullRequests: [
      {
        number: 39,
        title: "update preview image to match latest UI",
        url: "https://github.com/se7engoodfellas/zenmix/pull/39",
        mergedAt: "2025-12-20T14:58:03Z",
      },
      {
        number: 38,
        title: "Refine active sound states with pastel theme and improve UI consistency ",
        url: "https://github.com/se7engoodfellas/zenmix/pull/38",
        mergedAt: "2025-12-20T12:37:27Z",
      },
      {
        number: 21,
        title: "updated favicon with headphones icon",
        url: "https://github.com/se7engoodfellas/zenmix/pull/21",
        mergedAt: "2025-12-10T14:08:16Z",
      },
    ],
  },
  {
    name: "firstcontributions/first-contributions",
    repoUrl: "https://github.com/firstcontributions/first-contributions",
    pullRequests: [
      {
        number: 102615,
        title: "add Guganraj",
        url: "https://github.com/firstcontributions/first-contributions/pull/102615",
        mergedAt: "2025-08-28T06:29:11Z",
      },
    ],
  },
];

// Fallback total count reflects all merged PRs without hardcoding
export const fallbackTotalCount = allFallbackRepositories.reduce(
  (acc, repo) => acc + repo.pullRequests.length,
  0
);

// Fallback displayed repositories filters out hidden PRs like #23485
export const fallbackRepositories: RepositoryGroup[] = allFallbackRepositories
  .map((repo) => ({
    ...repo,
    totalCount: repo.pullRequests.length,
    pullRequests: repo.pullRequests.filter((pr) => !isHiddenPR(pr)),
  }))
  .filter((repo) => repo.pullRequests.length > 0);

export function parseGitHubIssuesToRepositories(
  items: GitHubIssueSearchItem[],
  totalApiCount?: number
): {
  repositories: RepositoryGroup[];
  totalCount: number;
} {
  // Total count includes ALL merged PRs (derived dynamically from API total_count or items.length)
  const totalCount =
    typeof totalApiCount === "number" && totalApiCount > 0
      ? totalApiCount
      : items.length;

  const repoMap = new Map<string, RepositoryGroup>();
  const repoTotalCounts = new Map<string, number>();

  for (const item of items) {
    const match = item.html_url.match(
      /https:\/\/github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/
    );
    if (!match) continue;

    const owner = match[1];
    const repo = match[2];
    const repoFullName = `${owner}/${repo}`;
    const repoUrl = `https://github.com/${owner}/${repo}`;

    // Track total merged PRs for this repository from the complete PR list
    repoTotalCounts.set(
      repoFullName,
      (repoTotalCounts.get(repoFullName) || 0) + 1
    );

    if (isHiddenPR(item)) continue;

    if (!repoMap.has(repoFullName)) {
      repoMap.set(repoFullName, {
        name: repoFullName,
        repoUrl,
        pullRequests: [],
      });
    }

    const prItem: PullRequestItem = {
      number: item.number,
      title: item.title,
      url: item.html_url,
      mergedAt: item.pull_request?.merged_at || item.closed_at,
    };

    repoMap.get(repoFullName)!.pullRequests.push(prItem);
  }

  // Set repository totalCount and sort pull requests in each repository by mergedAt descending
  for (const repo of repoMap.values()) {
    repo.totalCount = repoTotalCounts.get(repo.name) ?? repo.pullRequests.length;
    repo.pullRequests.sort(
      (a, b) =>
        new Date(b.mergedAt || 0).getTime() - new Date(a.mergedAt || 0).getTime()
    );
  }

  // Sort repositories by their latest pull request's mergedAt descending
  const repositories = Array.from(repoMap.values()).sort((a, b) => {
    const latestA = new Date(a.pullRequests[0]?.mergedAt || 0).getTime();
    const latestB = new Date(b.pullRequests[0]?.mergedAt || 0).getTime();
    return latestB - latestA;
  });

  return { repositories, totalCount };
}

const GITHUB_FETCH_TIMEOUT_MS = 4000;
const FAILURE_COOLDOWN_MS = 15_000;

let cachedLiveResult: {
  repositories: RepositoryGroup[];
  totalCount: number;
  source: "live";
} | null = null;
let lastFailedAt = 0;

export async function getGitHubPRs(): Promise<{
  repositories: RepositoryGroup[];
  totalCount: number;
  source: "live" | "fallback";
}> {
  if (lastFailedAt > 0 && Date.now() - lastFailedAt < FAILURE_COOLDOWN_MS) {
    return (
      cachedLiveResult ?? {
        repositories: fallbackRepositories,
        totalCount: fallbackTotalCount,
        source: "fallback",
      }
    );
  }

  try {
    const url =
      "https://api.github.com/search/issues?q=is:pr+is:merged+author:mrtuxcoder+-user:mrtuxcoder&sort=updated&order=desc&per_page=100";

    const headers: Record<string, string> = {
      Accept: "application/vnd.github.v3+json",
      "User-Agent": "mrtuxcoder-portfolio",
    };

    if (process.env.GITHUB_TOKEN) {
      headers["Authorization"] = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const response = await fetch(url, {
      headers,
      signal: AbortSignal.timeout(GITHUB_FETCH_TIMEOUT_MS),
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      console.warn(
        `[github-prs] GitHub API returned status ${response.status}; using fallback data.`
      );
      return (
        cachedLiveResult ?? {
          repositories: fallbackRepositories,
          totalCount: fallbackTotalCount,
          source: "fallback",
        }
      );
    }

    const data = await response.json();
    const items: GitHubIssueSearchItem[] = data.items || [];
    const rawTotal =
      typeof data.total_count === "number" ? data.total_count : items.length;
    const parsed = parseGitHubIssuesToRepositories(items, rawTotal);

    lastFailedAt = 0;
    cachedLiveResult = {
      repositories: parsed.repositories,
      totalCount: parsed.totalCount,
      source: "live",
    };
    return cachedLiveResult;
  } catch (error) {
    lastFailedAt = Date.now();
    const message =
      error instanceof Error ? error.message : "Unknown network error";
    console.warn(`[github-prs] GitHub API unavailable (${message}); using fallback data.`);
    return (
      cachedLiveResult ?? {
        repositories: fallbackRepositories,
        totalCount: fallbackTotalCount,
        source: "fallback",
      }
    );
  }
}
