// Keeps the reader's place when switching language. Heading IDs are translated
// text, so they differ between languages, but section and exercise numbers don't.

const ARTICLE = "#article-container article:not(.side-article)";

const numberIn = (text) => text.match(/\d+(\.\d+)*/)?.[0] ?? null;

// Some translations write titles such as "Exercise 1.5" as a bold paragraph.
const isBoldTitle = (el) =>
  el.children.length === 1 &&
  el.firstElementChild.tagName === "STRONG" &&
  el.textContent.trim() === el.firstElementChild.textContent.trim() &&
  /\d\.\d/.test(el.textContent);

const slugify = (text) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");

/**
 * Lists the headings and bold titles of a page, giving bold titles an ID.
 */
export function collectAnchors(doc) {
  const article = doc.querySelector(ARTICLE);
  if (!article) return [];

  const used = new Set(Array.from(doc.querySelectorAll("[id]"), (el) => el.id));

  return Array.from(article.querySelectorAll("h1, h2, h3, h4, h5, h6, p"))
    .filter((el) => el.tagName !== "P" || isBoldTitle(el))
    .map((element) => {
      if (!element.id) {
        const slug = slugify(element.textContent);
        let id = slug;
        for (let i = 1; used.has(id); i++) id = `${slug}-${i}`;
        used.add(id);
        element.id = id;
        element.dataset.anchor = "";
      }
      return { element, id: element.id, number: numberIn(element.textContent) };
    });
}

/**
 * Pairs anchors that have the same number, keeping both pages in order (longest
 * common subsequence), so "1.5 Functions" and "Exercise 1.5" stay apart.
 */
function pairByNumber(from, to) {
  const same = (i, j) => from[i].number !== null && from[i].number === to[j].number;
  const length = Array.from({ length: from.length + 1 }, () =>
    new Array(to.length + 1).fill(0)
  );

  for (let i = from.length - 1; i >= 0; i--) {
    for (let j = to.length - 1; j >= 0; j--) {
      length[i][j] = same(i, j)
        ? length[i + 1][j + 1] + 1
        : Math.max(length[i + 1][j], length[i][j + 1]);
    }
  }

  const pairs = [];
  for (let i = 0, j = 0; i < from.length && j < to.length; ) {
    if (same(i, j)) pairs.push([i++, j++]);
    else if (length[i + 1][j] >= length[i][j + 1]) i++;
    else j++;
  }
  return pairs;
}

/**
 * Finds the anchor in `to` for `from[index]`. An unpaired anchor is placed
 * proportionally between its nearest paired neighbours.
 */
export function findCounterpart(from, to, index) {
  const pairs = [[-1, -1], ...pairByNumber(from, to), [from.length, to.length]];
  const next = pairs.findIndex(([i]) => i >= index);
  const [i1, j1] = pairs[next];

  if (i1 === index) return to[j1] ?? null;

  const [i0, j0] = pairs[next - 1];
  const j = Math.floor(j0 + ((index - i0) * (j1 - j0)) / (i1 - i0));
  return to[j] ?? null;
}

const hashId = () => decodeURIComponent(window.location.hash.slice(1));

/** Index of the anchor being read, or -1 at the top of the page. */
function currentIndex(anchors) {
  const line = window.innerHeight * 0.25;
  const top = ({ element }) => element.getBoundingClientRect().top;

  // Short sections can put several anchors above the line; trust the URL then.
  const named = anchors.findIndex(({ id }) => id === hashId());
  if (named >= 0 && top(anchors[named]) >= 0 && top(anchors[named]) <= line) {
    return named;
  }

  let current = -1;
  while (current + 1 < anchors.length && top(anchors[current + 1]) <= line) {
    current++;
  }
  return current;
}

async function urlAtSamePlace(href, anchors) {
  const index = currentIndex(anchors);
  if (index < 0) return href;

  const response = await fetch(href);
  if (!response.ok) return href;

  const doc = new DOMParser().parseFromString(await response.text(), "text/html");
  const target = findCounterpart(anchors, collectAnchors(doc), index);
  return target ? `${href}#${encodeURIComponent(target.id)}` : href;
}

/**
 * Call before the math is rendered, so both pages are read the same way.
 */
export default function setupLanguageSwitch() {
  const anchors = collectAnchors(document);

  document.querySelectorAll("nav a.dropdown-item[data-code]").forEach((link) => {
    link.addEventListener("click", async (e) => {
      // Leave "open in new tab" and the like to the browser.
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();

      let url = link.href;
      try {
        url = await urlAtSamePlace(link.href, anchors);
      } catch (error) {
        console.warn("Could not keep the reading position:", error);
      }
      window.location.assign(url);
    });
  });

  // The browser can't jump to an ID that was added after the page loaded.
  const scrollToHash = () =>
    anchors.find(({ id }) => id === hashId())?.element.scrollIntoView();

  if (window.location.hash) {
    requestAnimationFrame(scrollToHash);
    window.addEventListener("load", scrollToHash, { once: true });
  }
}
