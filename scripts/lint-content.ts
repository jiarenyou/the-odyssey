import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { findBannedWords } from '../src/config/banned-words';
import { normalizeCollectionById } from '../src/kernel/contentRegistry';
import {
  activeCheckDefSchema,
  archetypeDefSchema,
  itemDefSchema,
  sceneDefSchema,
  skillDefSchema,
  thoughtDefSchema,
} from '../src/kernel/schema';
import type {
  ActiveCheckDef,
  ItemDef,
  SceneDef,
  SkillDef,
} from '../src/kernel/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

export interface LintContentResult {
  ok: boolean;
  errors: string[];
  warnings: string[];
  checkedFiles: number;
}

function listFilesRecursive(dir: string, exts: string[]): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'compiled') continue;
      results.push(...listFilesRecursive(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results.sort();
}

function readJsonFile(
  filePath: string,
  errors: string[],
  rootDir: string,
): unknown | null {
  try {
    const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
    return JSON.parse(raw);
  } catch (err) {
    errors.push(
      `[JSON] ${path.relative(rootDir, filePath)} 解析失败：${err instanceof Error ? err.message : String(err)}`,
    );
    return null;
  }
}

function validateCollection<T extends { id: string }>(
  filePath: string,
  wrapperKeys: string[],
  schema: z.ZodType<T, z.ZodTypeDef, unknown>,
  errors: string[],
  rootDir: string,
): Record<string, T> {
  const raw = readJsonFile(filePath, errors, rootDir);
  if (raw === null) return {};

  const record = normalizeCollectionById<T>(raw, wrapperKeys);
  const valid: Record<string, T> = {};

  for (const [id, entry] of Object.entries(record)) {
    const parsed = schema.safeParse(entry);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        errors.push(
          `[Schema] ${path.relative(rootDir, filePath)} -> "${id}" (${issue.path.join('.')}): ${issue.message}`,
        );
      }
    } else {
      valid[parsed.data.id] = parsed.data;
    }
  }
  return valid;
}

function collectInkSymbols(
  inkFiles: string[],
  errors: string[],
  rootDir: string,
): {
  knots: Set<string>;
  checkRefs: Array<{ file: string; line: number; checkId: string }>;
} {
  const knots = new Set<string>();
  const checkRefs: Array<{ file: string; line: number; checkId: string }> = [];

  const KNOT_RE = /^\s*={2,}\s*([A-Za-z0-9_]+)\s*(?:={2,})?\s*$/;
  const STITCH_RE = /^\s*=\s*([A-Za-z0-9_]+)\s*$/;
  const CHECK_TAG_RE = /#check:(?:white|red):([A-Za-z0-9_-]+)/g;
  const OUTSIDE_BRACKET_CHECK_RE =
    /^\s*[*+]\s*(?:\{[^}]*\}\s*)?\[[^\]]*\]\s*#check:(white|red):([A-Za-z0-9_-]+)/;

  for (const filePath of inkFiles) {
    const rel = path.relative(rootDir, filePath);
    const content = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
    const lines = content.split(/\r?\n/);

    let currentKnot = '';
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      const lineNo = i + 1;

      // 忽略单行注释中的内容
      const stripped = line.replace(/\/\/.*$/, '');

      const knotMatch = stripped.match(KNOT_RE);
      if (knotMatch) {
        currentKnot = knotMatch[1];
        knots.add(currentKnot);
        continue;
      }

      const stitchMatch = stripped.match(STITCH_RE);
      if (stitchMatch && currentKnot) {
        knots.add(`${currentKnot}.${stitchMatch[1]}`);
        knots.add(stitchMatch[1]);
        continue;
      }

      // inkjs 2.4.0 语法守卫：#check: 标签必须写在选项方括号 [...] 内部
      if (OUTSIDE_BRACKET_CHECK_RE.test(stripped)) {
        errors.push(
          `[InkChoiceTag] ${rel}:${lineNo} 检测到 #check: 写在选项方括号外！在 inkjs 2.4.0 中必须写在 [...] 内部，如 + [选项文本 #check:white:chk_id]`,
        );
      }

      for (const match of stripped.matchAll(CHECK_TAG_RE)) {
        checkRefs.push({
          file: rel,
          line: lineNo,
          checkId: match[1],
        });
      }
    }
  }

  return { knots, checkRefs };
}

export function lintContentDirectory(
  rootDir: string = ROOT_DIR,
): LintContentResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  let checkedFiles = 0;

  const contentDir = path.join(rootDir, 'src/content');
  const scenesDir = path.join(contentDir, 'scenes');
  const storyDir = path.join(rootDir, 'src/story');
  const publicDir = path.join(rootDir, 'public');
  const publicImagesExist = fs.existsSync(path.join(publicDir, 'images'));

  const contentJsonFiles = listFilesRecursive(contentDir, ['.json']);
  const inkFiles = listFilesRecursive(storyDir, ['.ink']);

  if (contentJsonFiles.length === 0 && inkFiles.length === 0) {
    return {
      ok: true,
      errors: [],
      warnings: [
        'src/content/ 与 src/story/ 均尚未合入（Track D 待合并），跳过内容校验。',
      ],
      checkedFiles: 0,
    };
  }

  let skills: Record<string, SkillDef> = {};
  let items: Record<string, ItemDef> = {};
  let checks: Record<string, ActiveCheckDef> = {};
  const scenes: SceneDef[] = [];

  // 1. Zod 强校验 src/content/*.json
  const skillsPath = path.join(contentDir, 'skills.json');
  if (fs.existsSync(skillsPath)) {
    checkedFiles += 1;
    skills = validateCollection(
      skillsPath,
      ['skills'],
      skillDefSchema,
      errors,
      rootDir,
    );
  }

  const archetypesPath = path.join(contentDir, 'archetypes.json');
  if (fs.existsSync(archetypesPath)) {
    checkedFiles += 1;
    validateCollection(
      archetypesPath,
      ['archetypes'],
      archetypeDefSchema,
      errors,
      rootDir,
    );
  }

  const itemsPath = path.join(contentDir, 'items.json');
  if (fs.existsSync(itemsPath)) {
    checkedFiles += 1;
    items = validateCollection(
      itemsPath,
      ['items'],
      itemDefSchema,
      errors,
      rootDir,
    );
  }

  const thoughtsPath = path.join(contentDir, 'thoughts.json');
  if (fs.existsSync(thoughtsPath)) {
    checkedFiles += 1;
    validateCollection(
      thoughtsPath,
      ['thoughts'],
      thoughtDefSchema,
      errors,
      rootDir,
    );
  }

  const checksPath = path.join(contentDir, 'checks.json');
  if (fs.existsSync(checksPath)) {
    checkedFiles += 1;
    checks = validateCollection(
      checksPath,
      ['checks'],
      activeCheckDefSchema,
      errors,
      rootDir,
    );
  }

  // 2. Zod 强校验 src/content/scenes/*.json
  if (fs.existsSync(scenesDir)) {
    for (const sceneFile of listFilesRecursive(scenesDir, ['.json'])) {
      checkedFiles += 1;
      const raw = readJsonFile(sceneFile, errors, rootDir);
      if (raw === null) continue;
      const parsed = sceneDefSchema.safeParse(raw);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          errors.push(
            `[Schema] ${path.relative(rootDir, sceneFile)} (${issue.path.join('.')}): ${issue.message}`,
          );
        }
      } else {
        scenes.push(parsed.data);
      }
    }
  }

  // 3. 交叉校验：scenes/*.json 的 inkKnot 与 .ink 中 #check: 引用
  if (inkFiles.length > 0) {
    checkedFiles += inkFiles.length;
    const { knots, checkRefs } = collectInkSymbols(inkFiles, errors, rootDir);

    for (const scene of scenes) {
      if (scene.entryKnot && !knots.has(scene.entryKnot)) {
        errors.push(
          `[KnotRef] 场景 "${scene.id}" 的 entryKnot "${scene.entryKnot}" 在 src/story/**/*.ink 中不存在。`,
        );
      }
      for (const hs of scene.hotspots) {
        if (!knots.has(hs.inkKnot)) {
          errors.push(
            `[KnotRef] 场景 "${scene.id}" 热点 "${hs.id}" 的 inkKnot "${hs.inkKnot}" 在 src/story/**/*.ink 中不存在。`,
          );
        }
        if (hs.associatedCheckIds && Object.keys(checks).length > 0) {
          for (const checkId of hs.associatedCheckIds) {
            if (!checks[checkId]) {
              errors.push(
                `[CheckRef] 场景 "${scene.id}" 热点 "${hs.id}" 引用的 associatedCheckId "${checkId}" 在 checks.json 中不存在。`,
              );
            }
          }
        }
      }
    }

    if (fs.existsSync(checksPath)) {
      for (const ref of checkRefs) {
        if (!checks[ref.checkId]) {
          errors.push(
            `[CheckRef] ${ref.file}:${ref.line} 引用的检定 ID "${ref.checkId}" 在 src/content/checks.json 中不存在。`,
          );
        }
      }
    }
  }

  // 4. 美术资源路径存在性校验（当 public/images/ 已合入时强制校验）
  const referencedImages = new Set<string>();
  for (const scene of scenes) referencedImages.add(scene.image);
  for (const skill of Object.values(skills)) referencedImages.add(skill.portrait);
  for (const item of Object.values(items)) referencedImages.add(item.icon);

  if (publicImagesExist) {
    for (const relImage of referencedImages) {
      const normalized = relImage.replace(/^\/+/, '');
      const fullPath = path.join(publicDir, normalized);
      if (!fs.existsSync(fullPath)) {
        errors.push(
          `[AssetMissing] 引用的图片资产不存在：public/${normalized}`,
        );
      }
    }
  } else if (referencedImages.size > 0) {
    warnings.push(
      `public/images/ 尚未合入（Track A 待合并），暂跳过 ${referencedImages.size} 项图片文件存在性校验。`,
    );
  }

  // 5. 全量东方禁词扫描（.ink + src/content/**/*.json，断言 0 命中）
  const filesToScanForBannedWords = [...contentJsonFiles, ...inkFiles];
  for (const filePath of filesToScanForBannedWords) {
    const content = fs.readFileSync(filePath, 'utf8');
    const hits = findBannedWords(content);
    if (hits.length > 0) {
      errors.push(
        `[BannedWords] ${path.relative(rootDir, filePath)} 命中东方禁词：${hits.join('、')}`,
      );
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    checkedFiles,
  };
}

function main(): void {
  const result = lintContentDirectory(ROOT_DIR);

  for (const warn of result.warnings) {
    console.warn(`[lint:content][INFO] ${warn}`);
  }

  if (!result.ok) {
    for (const err of result.errors) {
      console.error(`[lint:content][ERROR] ${err}`);
    }
    console.error(
      `[lint:content] 内容门禁失败，共 ${result.errors.length} 处错误。`,
    );
    process.exit(1);
  }

  console.log(
    `[lint:content] 内容校验通过（已检查 ${result.checkedFiles} 个文件，0 处 Schema/引用/禁词错误）。`,
  );
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(__filename)
) {
  main();
}
