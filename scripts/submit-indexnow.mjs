const DEFAULT_SITE_URL = "https://purplethistleprint.com";
const DEFAULT_INDEXNOW_KEY = "b4f9c2e8a1d746039e5b2c8f4a71d6e0";
const MAX_ATTEMPTS = 3;
const RETRY_DELAY_MS = 15_000;

const siteUrl = (process.env.SITE_URL || DEFAULT_SITE_URL)
  .trim()
  .replace(/\/+$/, "");
const indexNowKey = (process.env.INDEXNOW_KEY || DEFAULT_INDEXNOW_KEY).trim();

if (!siteUrl.startsWith("https://")) {
  console.error(`SITE_URL must be an https:// URL (got "${siteUrl}").`);
  process.exit(1);
}

if (!indexNowKey) {
  console.error("INDEXNOW_KEY must not be empty.");
  process.exit(1);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchText(url, label) {
  const response = await fetch(url, {
    redirect: "follow",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    throw new Error(`${label} returned HTTP ${response.status} (${url})`);
  }
  return response.text();
}

async function submitOnce() {
  const sitemapUrl = `${siteUrl}/sitemap.xml`;
  const keyLocation = `${siteUrl}/${indexNowKey}.txt`;
  const expectedOrigin = new URL(siteUrl).origin;

  const sitemapXml = await fetchText(sitemapUrl, "Sitemap");
  const matches = Array.from(sitemapXml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi));
  const urlSet = new Set();

  for (const match of matches) {
    const candidate = match[1]?.trim();
    if (!candidate) continue;
    try {
      const parsed = new URL(candidate);
      if (parsed.origin === expectedOrigin) {
        urlSet.add(candidate);
      }
    } catch {
      // Ignore malformed <loc> entries.
    }
  }

  const urlList = Array.from(urlSet);
  if (urlList.length === 0) {
    throw new Error(`No canonical URLs found in ${sitemapUrl} for ${expectedOrigin}.`);
  }

  const keyBody = (await fetchText(keyLocation, "IndexNow key file")).trim();
  if (keyBody !== indexNowKey) {
    throw new Error(
      `IndexNow key verification mismatch at ${keyLocation} (expected "${indexNowKey}").`
    );
  }

  const host = new URL(siteUrl).host;
  const payload = {
    host,
    key: indexNowKey,
    keyLocation,
    urlList,
  };

  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15_000),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(
      `IndexNow API returned HTTP ${response.status}${errorText ? `: ${errorText}` : ""}`
    );
  }

  console.log(
    `Submitted ${urlList.length} URLs to IndexNow (HTTP ${response.status}) for ${host}.`
  );
}

async function runWithRetries() {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      await submitOnce();
      return;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (attempt >= MAX_ATTEMPTS) {
        throw new Error(
          `IndexNow submission failed after ${MAX_ATTEMPTS} attempts: ${message}`
        );
      }
      console.warn(
        `Attempt ${attempt}/${MAX_ATTEMPTS} failed (${message}); retrying in ${RETRY_DELAY_MS / 1000}s...`
      );
      await sleep(RETRY_DELAY_MS);
    }
  }
}

runWithRetries().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
