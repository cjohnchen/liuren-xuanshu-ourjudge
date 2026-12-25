// 打包前清理：删除目录下的 *.bak* 遗留备份（曾出现 prompts.js.bak-* 被打进 APK）。
// 用法：node tools/clean_baks.mjs <dir> [<dir> ...]
// 跳过 node_modules / build / dist / .git，避免误扫依赖与构建缓存。
import { readdirSync, statSync, unlinkSync } from 'node:fs';
import { join, relative } from 'node:path';

const roots = process.argv.slice(2);
if (!roots.length) {
  console.error('usage: node tools/clean_baks.mjs <dir>...');
  process.exit(1);
}

const SKIP = new Set(['node_modules', 'build', 'dist', '.git']);
let removed = 0;

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (!SKIP.has(name)) walk(p);
    } else if (/\.bak(-|$|\.)/.test(name)) {
      unlinkSync(p);
      removed += 1;
      console.log('clean_baks: removed', relative('.', p));
    }
  }
}

for (const root of roots) walk(root);
console.log(`clean_baks: removed ${removed} file(s)`);
