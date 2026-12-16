/**
 * articles/*.md → src/generated/posts.json
 *
 * 記事の正本は articles/*.md、画像の正本は public/images/。
 * npm run dev / build の前に自動で走る。--drafts で draft: true の記事も含める。
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { mdToPortableText } from "./content/md-to-portable-text.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const articlesDir = join(root, "articles");
const outFile = join(root, "src/generated/posts.json");
const includeDrafts = process.argv.includes("--drafts");

const errors = [];
const posts = [];
const slugs = new Map();

/** 記事データ内の画像を集める（hero・本文・カード・吹き出し） */
function collectImageSrcs(value, found = new Set()) {
  if (Array.isArray(value)) value.forEach((v) => collectImageSrcs(v, found));
  else if (value && typeof value === "object") {
    if (value._type === "image" && value.src) found.add(value.src);
    Object.values(value).forEach((v) => collectImageSrcs(v, found));
  }
  return found;
}

function fileExistsInPublic(src) {
  const path = src.split(/[?#]/)[0];
  if (existsSync(join(root, "public", path))) return true;
  try {
    return existsSync(join(root, "public", decodeURIComponent(path)));
  } catch {
    return false;
  }
}

const files = readdirSync(articlesDir)
  .filter((f) => f.endsWith(".md") && !f.startsWith("_") && !f.endsWith(".backup.md"))
  .sort();

for (const file of files) {
  let parsed;
  try {
    parsed = matter(readFileSync(join(articlesDir, file), "utf8"));
  } catch (err) {
    errors.push(`${file}: 先頭の設定欄を読めません（${err.message}）`);
    continue;
  }
  const { data, content } = parsed;
  const draft = data.draft === true || data.draft === "true";
  if (draft && !includeDrafts) continue;

  const title = String(data.title ?? "").trim();
  const slug = String(data.slug ?? "").trim();
  const date = new Date(data.publishedAt ?? Number.NaN);
  const updated = data.updatedAt ? new Date(data.updatedAt) : date;
  if (data.updatedAt && Number.isNaN(updated.getTime())) {
    errors.push(`${file}: updatedAt が日付として読めません（例: "2026-12-16"）`);
    continue;
  }
  if (!title) errors.push(`${file}: title がありません`);
  if (!slug) errors.push(`${file}: slug がありません`);
  if (Number.isNaN(date.getTime())) {
    errors.push(`${file}: publishedAt がないか、日付として読めません（例: "2026-12-16"）`);
  }
  if (slug && slugs.has(slug)) {
    errors.push(`${file}: slug「${slug}」が ${slugs.get(slug)} と重複しています`);
  }
  slugs.set(slug, file);
  if (!title || !slug || Number.isNaN(date.getTime())) continue;

  const heroSrc = String(data.heroImage ?? "").trim().replace(/^(?:\.\/)?public\//, "/");
  const post = {
    _id: slug,
    title,
    slug: { current: slug },
    publishedAt: date.toISOString(),
    updatedAt: updated.toISOString(),
    excerpt: String(data.excerpt ?? ""),
    categories: [data.categories ?? []].flat().map((c) => String(c).trim()).filter(Boolean),
    heroImage: heroSrc
      ? { _type: "image", src: heroSrc, alt: String(data.heroImageAlt ?? "") }
      : null,
    body: await mdToPortableText(content.trim(), { seed: slug }),
  };

  for (const src of collectImageSrcs(post)) {
    if (/^https?:\/\//i.test(src)) {
      console.warn(`注意 ${file}: 外部サイトの画像です（public/images/ への保存を推奨） ${src}`);
    } else if (!src.startsWith("/")) {
      errors.push(`${file}: 画像は /images/... の形で書いてください → ${src}`);
    } else if (!fileExistsInPublic(src)) {
      errors.push(`${file}: 画像が見つかりません → public${src}`);
    }
  }
  posts.push(post);
}

if (errors.length > 0) {
  console.error(`記事の読み込みに失敗しました:\n- ${errors.join("\n- ")}`);
  process.exit(1);
}

posts.sort(
  (a, b) => b.publishedAt.localeCompare(a.publishedAt) || b._id.localeCompare(a._id),
);
mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, JSON.stringify(posts));
console.log(`記事 ${posts.length} 本を読み込みました${includeDrafts ? "（下書き含む）" : ""}`);
