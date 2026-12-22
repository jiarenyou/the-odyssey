#!/usr/bin/env npx tsx
/**
 * 《奥德赛：无名之舟》v4.0 — itch.io HTML5 发布校验与打包脚本（M4 Track A · T4.4）
 *
 * 功能：
 *   1. 校验 ./dist 存在、根目录含 index.html、同步 .itch.toml；
 *   2. 校验无破坏 itch.io CDN 子目录的根绝对路径（"/assets/、"/images/、"/audio/、"/fonts/）与外链字体；
 *   3. 校验 itch.io HTML5 平台硬限额（文件总数 < 1,000、总解压体积 < 500 MB、单文件 < 200 MB、路径长度 < 240）；
 *   4. 调用本机或自动下载校验（SHA-256 锁定 v15.32.0）至 /tmp/butler-bin/butler 的官方 butler，
 *      执行离线 `butler validate ./dist` 断言退出码 0；
 *   5. 打包 ./dist 根目录内容为标准 itch.io HTML5 上传包（默认 /tmp/the-odyssey-v1.0.0-itch-html5.zip）。
 *
 * 运行方式：
 *   npx tsx scripts/package-itch.ts
 *   npx tsx scripts/package-itch.ts --skip-external-font-check
 *   npx tsx scripts/package-itch.ts --dist ./dist --out /tmp/the-odyssey-v1.0.0-itch-html5.zip
 */

import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const MAX_FILES = 1000;
const MAX_TOTAL_BYTES = 500 * 1024 * 1024; // 500 MB
const MAX_SINGLE_FILE_BYTES = 200 * 1024 * 1024; // 200 MB
const MAX_PATH_LENGTH = 240;

const BUTLER_VERSION = '15.32.0';
const BUTLER_CACHE_DIR = '/tmp/butler-bin';

interface ButlerAssetSpec {
  assetName: string;
  sha256: string;
}

const BUTLER_ASSETS: Record<string, ButlerAssetSpec> = {
  'darwin-arm64': {
    assetName: 'butler-darwin-arm64.zip',
    sha256: 'b1983cd1d0460cd39f8e6f1d6858c14f49ea0352ae34f0d40a56ffc30007399e',
  },
  'darwin-x64': {
    assetName: 'butler-darwin-amd64.zip',
    sha256: 'fe7607c6227cd735231e4a7376b8148666d84fba63b9e9e6a5e313c5da70466c',
  },
  'linux-x64': {
    assetName: 'butler-linux-amd64.zip',
    sha256: '5db7b053fc9b578b86ffaf3520a12b952eb95c9225171cc5720dfbc9fe4574b3',
  },
  'linux-arm64': {
    assetName: 'butler-linux-arm64.zip',
    sha256: 'cc9421b4d03c5c46d113d8aa402cc4e7a25c45dea96193aa935beb41ec0bda85',
  },
};

interface CliOptions {
  distDir: string;
  outZip: string;
  skipExternalFontCheck: boolean;
  skipButler: boolean;
}

function parseArgs(argv: string[]): CliOptions {
  let distDir = path.join(ROOT_DIR, 'dist');
  let outZip = '/tmp/the-odyssey-v1.0.0-itch-html5.zip';
  let skipExternalFontCheck = false;
  let skipButler = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dist' && argv[i + 1]) {
      distDir = path.resolve(argv[++i]);
    } else if (arg === '--out' && argv[i + 1]) {
      outZip = path.resolve(argv[++i]);
    } else if (arg === '--skip-external-font-check') {
      skipExternalFontCheck = true;
    } else if (arg === '--skip-butler') {
      skipButler = true;
    } else if (arg === '-h' || arg === '--help') {
      console.log(
        'Usage: npx tsx scripts/package-itch.ts [--dist ./dist] [--out /tmp/the-odyssey-v1.0.0-itch-html5.zip] [--skip-external-font-check] [--skip-butler]',
      );
      process.exit(0);
    }
  }

  return { distDir, outZip, skipExternalFontCheck, skipButler };
}

interface WalkedFile {
  absPath: string;
  relPath: string;
  size: number;
}

function walkFiles(baseDir: string, currentDir = baseDir): WalkedFile[] {
  const results: WalkedFile[] = [];
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  for (const entry of entries) {
    const abs = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(baseDir, abs));
    } else if (entry.isFile()) {
      const stat = fs.statSync(abs);
      const rel = path.relative(baseDir, abs).split(path.sep).join('/');
      results.push({ absPath: abs, relPath: rel, size: stat.size });
    }
  }
  return results;
}

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function findExecutableOnPath(cmd: string): string | null {
  const probe = spawnSync('which', [cmd], { encoding: 'utf8' });
  if (probe.status === 0) {
    const resolved = probe.stdout.trim();
    if (resolved && fs.existsSync(resolved)) {
      return resolved;
    }
  }
  return null;
}

function ensureButlerBinary(): string {
  const fromPath = findExecutableOnPath('butler');
  if (fromPath) {
    return fromPath;
  }

  const cachedBin = path.join(BUTLER_CACHE_DIR, 'butler');
  if (fs.existsSync(cachedBin)) {
    return cachedBin;
  }

  const key = `${process.platform}-${process.arch}`;
  const spec = BUTLER_ASSETS[key];
  if (!spec) {
    throw new Error(
      `Unsupported platform for automatic butler download: ${key}. Install butler manually and add it to PATH.`,
    );
  }

  fs.mkdirSync(BUTLER_CACHE_DIR, { recursive: true });
  const zipPath = path.join(BUTLER_CACHE_DIR, spec.assetName);
  const downloadUrl = `https://github.com/itchio/butler/releases/download/v${BUTLER_VERSION}/${spec.assetName}`;

  console.log(`Downloading pinned butler v${BUTLER_VERSION} (${spec.assetName}) to ${BUTLER_CACHE_DIR} ...`);
  execFileSync('curl', ['-fL', '--silent', '--show-error', '-o', zipPath, downloadUrl], {
    stdio: 'inherit',
  });

  const digest = createHash('sha256').update(fs.readFileSync(zipPath)).digest('hex');
  if (digest !== spec.sha256) {
    fs.rmSync(zipPath, { force: true });
    throw new Error(
      `SHA-256 mismatch for ${spec.assetName}: expected ${spec.sha256}, got ${digest}`,
    );
  }
  console.log(`Verified butler SHA-256: ${digest.slice(0, 16)}... [OK]`);

  execFileSync('unzip', ['-oq', zipPath, '-d', BUTLER_CACHE_DIR], { stdio: 'inherit' });
  fs.rmSync(zipPath, { force: true });

  // butler release zip may place binary at root or in a nested subdir
  if (!fs.existsSync(cachedBin)) {
    const found = walkFiles(BUTLER_CACHE_DIR).find(
      (f) => path.basename(f.absPath) === 'butler',
    );
    if (found) {
      fs.copyFileSync(found.absPath, cachedBin);
    }
  }
  if (!fs.existsSync(cachedBin)) {
    throw new Error(`Failed to locate extracted butler binary under ${BUTLER_CACHE_DIR}`);
  }
  fs.chmodSync(cachedBin, 0o755);
  return cachedBin;
}

function createItchZip(distDir: string, outZip: string): void {
  fs.mkdirSync(path.dirname(outZip), { recursive: true });
  if (fs.existsSync(outZip)) {
    fs.rmSync(outZip, { force: true });
  }

  const hasZipCli = findExecutableOnPath('zip') !== null;
  if (hasZipCli) {
    execFileSync('zip', ['-qr', outZip, '.'], { cwd: distDir, stdio: 'inherit' });
  } else {
    // Fallback to Python stdlib zipfile
    execFileSync(
      'python3',
      [
        '-c',
        `import os, sys, zipfile
dist_dir, out_zip = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(out_zip, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
    for root, _, files in os.walk(dist_dir):
        for fn in sorted(files):
            full = os.path.join(root, fn)
            rel = os.path.relpath(full, dist_dir)
            zf.write(full, rel)
`,
        distDir,
        outZip,
      ],
      { stdio: 'inherit' },
    );
  }

  // Verify index.html is directly at zip root
  const listOut = execFileSync(
    'python3',
    [
      '-c',
      `import sys, zipfile
with zipfile.ZipFile(sys.argv[1], 'r') as zf:
    names = zf.namelist()
    if 'index.html' not in names:
        raise SystemExit('index.html missing from zip root')
    print(len(names))
`,
      outZip,
    ],
    { encoding: 'utf8' },
  ).trim();
  console.log(`Zip archive verified: ${outZip} (${listOut} entries, index.html at root) [OK]`);
}

function main(): void {
  const opts = parseArgs(process.argv.slice(2));
  const errors: string[] = [];
  const warnings: string[] = [];

  console.log('========================================================================');
  console.log('  The Odyssey v4.0 — itch.io HTML5 Package & Validation Gate (T4.4)');
  console.log('========================================================================');

  if (!fs.existsSync(opts.distDir) || !fs.statSync(opts.distDir).isDirectory()) {
    throw new Error(`Build directory not found: ${opts.distDir}. Run "npm run build" first.`);
  }

  const indexPath = path.join(opts.distDir, 'index.html');
  if (!fs.existsSync(indexPath)) {
    throw new Error(`Missing index.html at build root: ${indexPath}`);
  }

  // Sync root .itch.toml into dist/.itch.toml so butler validate checks the manifest
  const rootItchToml = path.join(ROOT_DIR, '.itch.toml');
  const distItchToml = path.join(opts.distDir, '.itch.toml');
  if (fs.existsSync(rootItchToml)) {
    fs.copyFileSync(rootItchToml, distItchToml);
    console.log('Synced root .itch.toml -> dist/.itch.toml');
  } else {
    errors.push('Missing root .itch.toml manifest');
  }

  // Inspect index.html for relative path hygiene & external Google Fonts
  const indexHtml = fs.readFileSync(indexPath, 'utf8');
  const rootAbsAssetPattern = /(?:src|href)\s*=\s*["']\/(?:assets|images|audio|fonts)\//gi;
  const badAbsMatches = indexHtml.match(rootAbsAssetPattern);
  if (badAbsMatches && badAbsMatches.length > 0) {
    errors.push(
      `dist/index.html contains root-absolute asset paths (breaks itch.io subfolder CDN): ${badAbsMatches.join(', ')}`,
    );
  }

  if (/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(indexHtml)) {
    const msg =
      'dist/index.html still references external Google Fonts (fonts.googleapis.com / fonts.gstatic.com)';
    if (opts.skipExternalFontCheck) {
      warnings.push(`${msg} [allowed via --skip-external-font-check pending T4.Int index.html integration]`);
    } else {
      errors.push(`${msg}. Switch index.html to ./fonts/fonts.css or pass --skip-external-font-check during pre-integration testing.`);
    }
  }

  // Walk all dist files and verify itch.io HTML5 limits
  const files = walkFiles(opts.distDir);
  let totalBytes = 0;
  let largestFile: WalkedFile | null = null;

  for (const f of files) {
    totalBytes += f.size;
    if (!largestFile || f.size > largestFile.size) {
      largestFile = f;
    }
    if (f.size >= MAX_SINGLE_FILE_BYTES) {
      errors.push(
        `Single file exceeds 200 MB limit: ${f.relPath} (${formatBytes(f.size)})`,
      );
    }
    const byteLen = Buffer.byteLength(f.relPath, 'utf8');
    if (byteLen >= MAX_PATH_LENGTH) {
      errors.push(
        `Path length exceeds 240 chars (${byteLen}): ${f.relPath}`,
      );
    }
  }

  if (files.length >= MAX_FILES) {
    errors.push(`File count ${files.length} exceeds itch.io HTML5 limit (${MAX_FILES})`);
  }
  if (totalBytes >= MAX_TOTAL_BYTES) {
    errors.push(
      `Total extracted size ${formatBytes(totalBytes)} exceeds itch.io HTML5 limit (500 MB)`,
    );
  }

  // Confirm key production directories are bundled in dist
  const hasAudio = files.some((f) => f.relPath.startsWith('audio/'));
  const hasFonts = files.some((f) => f.relPath.startsWith('fonts/') && f.relPath.endsWith('.woff2'));
  const hasImages = files.some((f) => f.relPath.startsWith('images/'));
  if (!hasAudio) errors.push('dist/ is missing bundled audio/ assets');
  if (!hasFonts) errors.push('dist/ is missing bundled fonts/*.woff2 subsets');
  if (!hasImages) errors.push('dist/ is missing bundled images/ assets');

  console.log(`Files checked   : ${files.length} / ${MAX_FILES} limit`);
  console.log(`Extracted size  : ${formatBytes(totalBytes)} / 500 MB limit`);
  if (largestFile) {
    console.log(`Largest file    : ${largestFile.relPath} (${formatBytes(largestFile.size)})`);
  }

  if (warnings.length > 0) {
    for (const w of warnings) {
      console.log(`[WARN] ${w}`);
    }
  }

  if (errors.length > 0) {
    console.error('\n[FAIL] itch.io pre-package validation failed:');
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  // Offline butler validate ./dist
  if (!opts.skipButler) {
    const butlerBin = ensureButlerBinary();
    const verProbe = spawnSync(butlerBin, ['-V'], { encoding: 'utf8' });
    const ver = `${verProbe.stdout ?? ''}${verProbe.stderr ?? ''}`.trim();
    console.log(`butler binary   : ${butlerBin} (${ver || 'v' + BUTLER_VERSION})`);
    console.log(`Running offline: butler validate ${opts.distDir}`);
    execFileSync(butlerBin, ['validate', opts.distDir], { stdio: 'inherit' });
    console.log('butler validate : EXIT 0 [PASS]');
  } else {
    console.log('butler validate : SKIPPED (--skip-butler)');
  }

  // Package standard itch.io HTML5 zip
  createItchZip(opts.distDir, opts.outZip);
  const zipSize = fs.statSync(opts.outZip).size;
  console.log(`Package archive : ${opts.outZip} (${formatBytes(zipSize)})`);
  console.log('========================================================================');
  console.log('[PASS] itch.io HTML5 build validated and packaged successfully!');
}

main();
