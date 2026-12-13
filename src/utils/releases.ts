export interface GitHubReleaseAsset {
  name: string;
  browser_download_url: string;
  size: number;
  digest: string | null;
}

export interface GitHubRelease {
  tag_name: string;
  name: string;
  html_url: string;
  body: string | null;
  published_at: string;
  prerelease: boolean;
  assets: GitHubReleaseAsset[];
}

const REPOSITORY = import.meta.env.VITE_GITHUB_REPOSITORY || "waelsamir28/alg-fast-look";
const RELEASES_API = `https://api.github.com/repos/${REPOSITORY}/releases/latest`;

/** Fetches the latest published (non-draft) release. No credentials are sent. */
export async function fetchLatestRelease(signal?: AbortSignal): Promise<GitHubRelease> {
  const response = await fetch(RELEASES_API, {
    headers: { Accept: "application/vnd.github+json" },
    signal,
  });
  if (!response.ok) {
    if (response.status === 404) throw new Error("لا يوجد إصدار منشور بعد.");
    if (response.status === 403 || response.status === 429) throw new Error("تجاوزت خدمة GitHub حدّ الطلبات المؤقت؛ حاول لاحقاً.");
    throw new Error(`تعذر الاتصال بخدمة الإصدارات (HTTP ${response.status}).`);
  }
  const release = (await response.json()) as GitHubRelease;
  if (!release.tag_name || !Array.isArray(release.assets)) throw new Error("استجابة إصدار GitHub غير صالحة.");
  return release;
}

export function findInstaller(release: GitHubRelease) {
  return release.assets.find((asset) => asset.name.toLowerCase() === "alg-fastlock-setup.exe");
}

export function findChecksums(release: GitHubRelease) {
  return release.assets.find((asset) => asset.name.toLowerCase() === "sha256sums.txt");
}
