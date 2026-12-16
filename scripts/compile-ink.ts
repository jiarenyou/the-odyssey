import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Compiler, CompilerOptions } from 'inkjs/full';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

export const DEFAULT_MAIN_INK_PATH = path.join(ROOT_DIR, 'src/story/main.ink');
export const DEFAULT_OUTPUT_JSON_PATH = path.join(
  ROOT_DIR,
  'src/story/compiled/odyssey.ink.json',
);

export interface CompileInkResult {
  skipped: boolean;
  ok: boolean;
  outputPath?: string;
  errors: string[];
  warnings: string[];
}

/**
 * 使用 inkjs/full Compiler（支持 INCLUDE 文件展开）编译主 Ink 剧本为 JSON。
 */
export function compileInkFile(
  mainInkPath: string = DEFAULT_MAIN_INK_PATH,
  outputJsonPath: string = DEFAULT_OUTPUT_JSON_PATH,
): CompileInkResult {
  if (!fs.existsSync(mainInkPath)) {
    return {
      skipped: true,
      ok: true,
      errors: [],
      warnings: [],
    };
  }

  const errors: string[] = [];
  const warnings: string[] = [];

  const sourceDir = path.dirname(mainInkPath);
  const rawSource = fs.readFileSync(mainInkPath, 'utf8').replace(/^\uFEFF/, '');
  const fileHandler = {
    ResolveInkFilename: (filename: string): string =>
      path.resolve(sourceDir, filename),
    LoadInkFileContents: (filename: string): string =>
      fs.readFileSync(filename, 'utf8').replace(/^\uFEFF/, ''),
  };

  const options = new CompilerOptions(
    path.basename(mainInkPath),
    [],
    false,
    (message, errorType) => {
      if (errorType === 2) {
        errors.push(message);
      } else if (errorType === 1) {
        warnings.push(message);
      }
    },
    fileHandler,
  );

  let jsonOutput = '';
  try {
    const compiler = new Compiler(rawSource, options);
    const story = compiler.Compile();

    for (const err of compiler.errors) {
      if (!errors.includes(err)) errors.push(err);
    }
    for (const warn of compiler.warnings) {
      if (!warnings.includes(warn)) warnings.push(warn);
    }

    if (errors.length > 0 || !story) {
      return {
        skipped: false,
        ok: false,
        errors,
        warnings,
      };
    }

    const rawJson = story.ToJson();
    if (typeof rawJson !== 'string' || rawJson.trim().length === 0) {
      errors.push('inkjs Compiler succeeded but produced empty JSON output.');
      return {
        skipped: false,
        ok: false,
        errors,
        warnings,
      };
    }

    jsonOutput = rawJson.replace(/^\uFEFF/, '');
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (!errors.includes(msg)) {
      errors.push(msg);
    }
    return {
      skipped: false,
      ok: false,
      errors,
      warnings,
    };
  }

  fs.mkdirSync(path.dirname(outputJsonPath), { recursive: true });
  fs.writeFileSync(outputJsonPath, jsonOutput, { encoding: 'utf8' });

  return {
    skipped: false,
    ok: true,
    outputPath: outputJsonPath,
    errors,
    warnings,
  };
}

function main(): void {
  const result = compileInkFile();

  if (result.skipped) {
    console.log(
      `[compile:ink] ${path.relative(ROOT_DIR, DEFAULT_MAIN_INK_PATH)} 尚未合入（Track D 待合并），跳过编译并返回 0。`,
    );
    process.exit(0);
  }

  for (const warn of result.warnings) {
    console.warn(`[compile:ink][WARN] ${warn}`);
  }

  if (!result.ok) {
    for (const err of result.errors) {
      console.error(`[compile:ink][ERROR] ${err}`);
    }
    console.error(
      `[compile:ink] 编译失败，共 ${result.errors.length} 处错误。`,
    );
    process.exit(1);
  }

  console.log(
    `[compile:ink] 编译成功 -> ${path.relative(ROOT_DIR, result.outputPath ?? DEFAULT_OUTPUT_JSON_PATH)}`,
  );
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(__filename)
) {
  main();
}
