#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);

function getArg(flag, fallback = '') {
  const idx = args.indexOf(flag);
  if (idx !== -1 && idx + 1 < args.length) {
    return args[idx + 1];
  }
  return fallback;
}

const type = getArg('--type', 'feat').toLowerCase();
const scope = getArg('--scope', 'app');
const message = getArg('--message', '');
const version = getArg('--version', '');

if (!message && !version) {
  console.error(
    'Usage: npm run release-note -- --type <feat|fix|chore|docs> --scope <area> --message "<summary>" [--version X.Y.Z]'
  );
  process.exit(1);
}

const releaseFile = path.resolve(process.cwd(), 'RELEASE_NOTES.md');
if (!fs.existsSync(releaseFile)) {
  console.error('RELEASE_NOTES.md not found.');
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
const sectionMap = {
  feat: '### Added',
  fix: '### Fixed',
  change: '### Changed',
  changed: '### Changed',
  docs: '### Documentation',
  chore: '### Maintenance',
};
const sectionHeader = sectionMap[type] || '### Changed';

let content = fs.readFileSync(releaseFile, 'utf8');

if (version) {
  const newHeader = `## [${version}] — ${today}\n${sectionHeader}\n${message ? `- **${scope}** — ${message}\n` : ''}\n---\n\n`;
  content = content.replace(/^(---\s*\n\n)/m, `$1${newHeader}`);
} else {
  const entry = `- **${scope}** — ${message}`;
  const firstSectionIdx = content.indexOf('## [');
  if (firstSectionIdx === -1) {
    content += `\n## [Unreleased] — ${today}\n${sectionHeader}\n${entry}\n`;
  } else {
    const nextSepIdx = content.indexOf('\n---', firstSectionIdx);
    const blockEnd = nextSepIdx === -1 ? content.length : nextSepIdx;
    const block = content.slice(firstSectionIdx, blockEnd);

    if (block.includes(sectionHeader)) {
      const updatedBlock = block.replace(sectionHeader, `${sectionHeader}\n${entry}`);
      content = content.slice(0, firstSectionIdx) + updatedBlock + content.slice(blockEnd);
    } else {
      const updatedBlock = `${block.trimEnd()}\n\n${sectionHeader}\n${entry}\n`;
      content = content.slice(0, firstSectionIdx) + updatedBlock + content.slice(blockEnd);
    }
  }
}

fs.writeFileSync(releaseFile, content, 'utf8');
console.log(`Updated RELEASE_NOTES.md (${type}/${scope})`);
