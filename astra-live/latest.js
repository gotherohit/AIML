// Shows the newest Astra Live installer from GitHub Releases on the home page card and the docs page.
// If GitHub cannot be reached, the version written in the page stays.
(async () => {
  const BASE = "https://github.com/gotherohit/astra-live/releases/download/v";
  const card = document.getElementById("astra-live");
  const scope = card || document.body;
  const links = [...scope.querySelectorAll(`a[href^="${BASE}"]`)];
  const written = links.length ? links[0].href.slice(BASE.length).split("/")[0] : "";
  if (!written) return;

  let newest;
  try {
    const res = await fetch("https://api.github.com/repos/gotherohit/astra-live/releases?per_page=10");
    if (!res.ok) return;
    // Newest first. A release counts only when its installer is there to download.
    newest = (await res.json())
      .filter((r) => !r.draft && /^v\d+\.\d+\.\d+(-[\w.]+)?$/.test(r.tag_name))
      .map((r) => ({ version: r.tag_name.slice(1), files: r.assets.map((a) => a.name) }))
      .find((r) => r.files.includes(`Astra-Live-Setup-${r.version}.exe`))?.version;
  } catch {
    return;
  }
  if (!newest || newest === written) return;

  const update = (text) => text.split(written).join(newest);
  for (const a of links) a.href = update(a.href);
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.nodeValue.includes(written)) node.nodeValue = update(node.nodeValue);
  }
  if (!card) document.title = update(document.title);
})();
