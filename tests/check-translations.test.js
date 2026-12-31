// @vitest-environment node
import { afterAll, describe, it, expect } from "vitest";
import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const roots = [];

/** Builds a two-language site that only runs the check. */
const build = (files) => {
  const root = mkdtempSync(join(tmpdir(), "translations-"));
  roots.push(root);

  const write = (file, text) => {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  };

  write(
    "hugo.toml",
    `disableKinds = ["taxonomy", "term", "rss", "sitemap"]
[languages.en]
  contentDir = "content.en"
  weight = 1
[languages.ta]
  contentDir = "content.ta"
  weight = 2
`
  );
  for (const layout of ["home", "page", "section"]) {
    write(`layouts/${layout}.html`, `{{ partialCached "check-translations.html" . "t" }}`);
  }
  mkdirSync(join(root, "layouts/_partials"));
  for (const partial of ["check-translations.html", "translation-titles.html"]) {
    copyFileSync(
      join("layouts/_partials", partial),
      join(root, "layouts/_partials", partial)
    );
  }
  Object.entries(files).forEach(([file, text]) => write(file, text));

  const { status, stdout, stderr } = spawnSync("hugo", ["-s", root], { encoding: "utf8" });
  return { status, output: stdout + stderr };
};

const page = (body) => `---\ntitle: A\n---\n${body}`;

afterAll(() => roots.forEach((root) => rmSync(root, { recursive: true, force: true })));

describe("translation check", () => {
  it("accepts translated titles written as headings or bold lines", () => {
    const { status } = build({
      "content.en/a.md": page("## 1.5 Functions\n**Note**\n### Exercise 1.5\n"),
      "content.ta/a.md": page("## 1.5 சார்புகள்\n**பயிற்சி 1.5**\n```\n# code\n```\n"),
    });

    expect(status).toBe(0);
  });

  it("fails and names the titles one language lacks", () => {
    const { status, output } = build({
      "content.en/a.md": page("## 1.4 Relations\n### Exercise 1.4\n### Summary\n"),
      "content.ta/a.md": page("## 1.4 உறவுகள்\n"),
    });

    expect(status).not.toBe(0);
    expect(output).toContain("en has 3 titles, ta has 1");
    expect(output).toContain("only in en: Exercise 1.4");
    expect(output).toContain("after 1.4: en has 1 [Summary], ta has 0");
  });

  it("fails on an untranslated page", () => {
    const { status, output } = build({ "content.en/a.md": page("## A\n") });

    expect(status).not.toBe(0);
    expect(output).toContain('has no "ta" page');
  });
});
