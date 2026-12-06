// Broken-link check over dist/. SKIP_EXTERNAL=1 checks only internal links (offline runs).
const { LinkChecker } = require('linkinator');
const path = require('path');

(async () => {
  const checker = new LinkChecker();
  const res = await checker.check({
    path: path.join(__dirname, '..', '..', 'dist'),
    recurse: true,
    linksToSkip: process.env.SKIP_EXTERNAL ? ['^https?://(?!localhost)'] : ['linkedin\\.com', '^mailto:']
  });
  const broken = res.links.filter((l) => l.state === 'BROKEN');
  console.log(`checked ${res.links.length} links, broken: ${broken.length}`);
  broken.forEach((l) => console.log(`  ${l.status} ${l.url} (from ${l.parent})`));
  process.exit(broken.length ? 1 : 0);
})();
