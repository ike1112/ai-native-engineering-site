import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { marked } from 'marked';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const siteRoot = path.resolve(__dirname, '..', '..');

export const DEFAULT_CONTENT_REPO_PATH = path.resolve(siteRoot, '..', 'engineering-notebook-content');
export const GENERATED_CONTENT_PATH = path.resolve(siteRoot, 'src', 'generated', 'notebook-content.ts');
export const PUBLIC_MEDIA_PATH = path.resolve(siteRoot, 'public', 'media');

marked.setOptions({
  gfm: true,
  breaks: true,
});

export function resolveContentRepoPath(explicitPath) {
  const chosen = explicitPath || process.env.CONTENT_REPO_PATH || DEFAULT_CONTENT_REPO_PATH;
  return path.resolve(chosen);
}

function normalizeDate(input) {
  if (!input) return '1970-01-01';
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) {
    return String(input);
  }
  return date.toISOString().slice(0, 10);
}

function sortByDateDescending(items) {
  return [...items].sort((left, right) => normalizeDate(right.date).localeCompare(normalizeDate(left.date)));
}

function ensureArray(value) {
  return Array.isArray(value) ? value : [];
}

const WORDS_PER_MINUTE = 220;
const CJK_WORDS_PER_MINUTE = 400; // Chinese/Japanese/Korean read faster when counted by character

// Estimate reading time from the body's word count. Strips code, images, link
// URLs, and HTML so only readable prose is counted. Always derived, never typed.
function computeReadTime(markdown) {
  const text = String(markdown)
    .replace(/```[\s\S]*?```/g, ' ') // fenced code blocks
    .replace(/`[^`]*`/g, ' ') // inline code
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ') // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // links -> keep text, drop url
    .replace(/<[^>]+>/g, ' '); // raw HTML tags

  // Count CJK characters (Chinese, Japanese, Korean)
  const cjkMatch = text.match(/[\u4E00-\u9FFF\u3040-\u309F\u30A0-\u30FF\uAC00-\uD7AF]/g);
  const cjkCharCount = cjkMatch ? cjkMatch.length : 0;

  // Count words (space-separated)
  const words = text.split(/\s+/).filter(Boolean).length;

  // Calculate reading time: use CJK rate for CJK characters, standard rate for English words
  let totalMinutes = 0;
  if (cjkCharCount > 0) {
    totalMinutes += cjkCharCount / CJK_WORDS_PER_MINUTE;
  }
  if (words > 0) {
    totalMinutes += words / WORDS_PER_MINUTE;
  }

  const minutes = Math.max(1, Math.round(totalMinutes));
  return `${minutes} min read`;
}

function createId(frontmatter, filePath) {
  return frontmatter.slug || path.basename(filePath, path.extname(filePath));
}

async function readMarkdownFiles(directory) {
  try {
    const entries = await fs.readdir(directory, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
      .map((entry) => path.join(directory, entry.name));
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function parseEssay(filePath, source) {
  const { data, content } = matter(source);
  const id = createId(data, filePath);
  if (!SLUG_PATTERN.test(id)) {
    throw new Error(
      `Invalid article slug "${id}" in ${filePath}: use lowercase letters, numbers, and hyphens only.`,
    );
  }
  return {
    id,
    status: data.status ?? 'published',
    title: data.title,
    date: data.date,
    readTime: computeReadTime(content),
    category: data.category ?? 'Essay',
    summary: data.summary ?? '',
    content,
    contentHtml: marked.parse(content),
    tags: ensureArray(data.tags),
    cover: data.cover ?? '',
    coverAlt: data.coverAlt ?? '',
  };
}

function assertUniqueSlugs(notes) {
  const seen = new Set();
  for (const note of notes) {
    if (seen.has(note.id)) {
      throw new Error(`Duplicate article slug "${note.id}". Each article needs a unique slug.`);
    }
    seen.add(note.id);
  }
}

function parseBuildLog(filePath, source) {
  const { data, content } = matter(source);
  return {
    id: createId(data, filePath),
    status: data.status ?? 'published',
    title: data.title,
    subtitle: data.subtitle ?? '',
    category: data.category ?? 'Build Log',
    difficulty: data.difficulty ?? 'Intermediate',
    tags: ensureArray(data.tags),
    problem: data.problem ?? '',
    originalDesign: data.originalDesign ?? '',
    gaps: data.gaps ?? '',
    improvements: data.improvements ?? '',
    lessons: data.lessons ?? '',
    decision: data.decision ?? '',
    alternativeConsidered: data.alternativeConsidered ?? '',
    whyRejected: data.whyRejected ?? '',
    evidenceLink: data.evidenceLink ?? '',
    interactiveComponentId: data.interactiveComponentId ?? '',
    systemDiagramSpec: data.systemDiagramSpec ?? '',
    body: content,
    bodyHtml: marked.parse(content),
    date: data.date ?? '',
  };
}

function parseLearningNote(filePath, source) {
  const { data, content } = matter(source);
  return {
    id: createId(data, filePath),
    status: data.status ?? 'published',
    title: data.title,
    author: data.author ?? '',
    source: data.source ?? '',
    sourceType: data.sourceType ?? 'Book',
    date: data.date ?? '',
    keyInsights: ensureArray(data.keyInsights),
    evidence: data.evidence ?? '',
    reflection: data.reflection ?? '',
    actionableTakeaways: ensureArray(data.actionableTakeaways),
    notes: content,
    notesHtml: marked.parse(content),
  };
}

// Only entries with `status: draft` are hidden, and only when drafts are
// excluded. Anything else (published, or no status set) always renders. Drafts
// are shown in local dev so you can preview before publishing, and excluded
// from production builds so they never reach the live site until you flip the
// status to `published`.
function selectVisible(items, includeDrafts) {
  if (includeDrafts) return items;
  return items.filter((item) => item.status !== 'draft');
}

function stripInternalFields({ status, ...rest }) {
  return rest;
}

export async function loadNotebookContent(contentRepoPath, { includeDrafts = false } = {}) {
  const repoRoot = resolveContentRepoPath(contentRepoPath);

  const articlesDir = path.join(repoRoot, 'articles');
  const buildLogsDir = path.join(repoRoot, 'build-logs');
  const learningNotesDir = path.join(repoRoot, 'learning-notes');

  const [articleFiles, buildLogFiles, learningNoteFiles] = await Promise.all([
    readMarkdownFiles(articlesDir),
    readMarkdownFiles(buildLogsDir),
    readMarkdownFiles(learningNotesDir),
  ]);

  const notes = await Promise.all(
    articleFiles.map(async (filePath) => parseEssay(filePath, await fs.readFile(filePath, 'utf8'))),
  );
  const projects = await Promise.all(
    buildLogFiles.map(async (filePath) => parseBuildLog(filePath, await fs.readFile(filePath, 'utf8'))),
  );
  const readingNotes = await Promise.all(
    learningNoteFiles.map(async (filePath) => parseLearningNote(filePath, await fs.readFile(filePath, 'utf8'))),
  );

  assertUniqueSlugs(notes);

  return {
    notes: sortByDateDescending(selectVisible(notes, includeDrafts)).map(stripInternalFields),
    projects: sortByDateDescending(selectVisible(projects, includeDrafts)).map(stripInternalFields),
    readingNotes: sortByDateDescending(selectVisible(readingNotes, includeDrafts)).map(stripInternalFields),
  };
}

export function generateContentModule({ notes, projects, readingNotes }, repoPath) {
  return `/**
 * This file is autogenerated by scripts/content/build-content.mjs
 * Source repo: ${repoPath.replace(/\\/g, '/')}
 */

export const NOTES_DATA = ${JSON.stringify(notes, null, 2)} as const;

export const PROJECTS_DATA = ${JSON.stringify(projects, null, 2)} as const;

export const READING_NOTES_DATA = ${JSON.stringify(readingNotes, null, 2)} as const;
`;
}

// Copy the content repo's media/ into the site's public/media so images
// referenced from Markdown are served by the site. Articles reference them with
// a relative path (e.g. ![alt](media/foo.png)); because the app never changes
// the URL path, that resolves against the site base in both dev and production.
export async function copyMedia(contentRepoPath) {
  const repoRoot = resolveContentRepoPath(contentRepoPath);
  const mediaDir = path.join(repoRoot, 'media');
  try {
    await fs.rm(PUBLIC_MEDIA_PATH, { recursive: true, force: true });
    await fs.cp(mediaDir, PUBLIC_MEDIA_PATH, { recursive: true });
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') {
      return; // no media/ directory yet
    }
    throw error;
  }
}

export async function writeGeneratedContent(contentRepoPath, options = {}) {
  const repoRoot = resolveContentRepoPath(contentRepoPath);
  const notebook = await loadNotebookContent(repoRoot, options);
  const moduleSource = generateContentModule(notebook, repoRoot);

  await fs.mkdir(path.dirname(GENERATED_CONTENT_PATH), { recursive: true });
  await fs.writeFile(GENERATED_CONTENT_PATH, moduleSource, 'utf8');
  await copyMedia(repoRoot);

  return {
    repoRoot,
    outputPath: GENERATED_CONTENT_PATH,
    ...notebook,
  };
}

if (process.argv[1] === __filename) {
  const includeDrafts = process.env.INCLUDE_DRAFTS === 'true';
  const result = await writeGeneratedContent(process.argv[2], { includeDrafts });
  console.log(
    `Generated ${path.relative(siteRoot, result.outputPath)} from ${result.repoRoot} (${result.notes.length} articles, ${result.projects.length} build logs, ${result.readingNotes.length} learning notes${includeDrafts ? ', drafts included' : ''})`,
  );
}
