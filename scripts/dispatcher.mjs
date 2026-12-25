import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cssTree, discover, platforms, read, safe } from './sources.mjs';
import * as web from '../src/adapters/web/index.mjs';
import * as terminal from '../src/adapters/terminal/index.mjs';
import * as firefly from '../src/adapters/firefly/index.mjs';
import * as typora from '../src/adapters/typora/index.mjs';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const [command, ...args] = process.argv.slice(2);
if (!['build', 'validate'].includes(command)) throw new Error('Expected build or validate');
const options = new Map();
while (args.length) {
    const flag = args.shift();
    const value = args.shift();
    if (!['--theme', '--target'].includes(flag) || options.has(flag) || !value || value.startsWith('-'))
        throw new Error('Invalid option: ' + flag);
    options.set(flag, value);
}
const id = options.get('--theme');
const target = options.get('--target');
if (target && ![...platforms, 'palettes'].includes(target)) throw new Error('Unknown target: ' + target);
const themes = discover();
const selected = themes.filter(t => !id || t.id === id);
if (!selected.length) throw new Error('Unknown theme: ' + id);
if (target && target !== 'palettes' && !selected.some(t => t.targets.includes(target)))
    throw new Error('Unsupported target: ' + target);

const outputs = new Map();
function emit(path, text) {
    safe(path);
    if (outputs.has(path)) throw new Error('Duplicate output: ' + path);
    outputs.set(path, text);
}

if (!target || target === 'palettes') {
    for (const theme of selected) {
        for (const { scheme, css } of theme.palettes) {
            const path = theme.id + '/' + scheme + '.css';
            emit('dist/palettes/' + path, css);
        }
    }
}

// Aggregate files always include every participating family.
const prose = cssTree('src/core', 'prose.css', new Map());
for (const platform of platforms) {
    if (target && target !== platform) continue;
    const enabled = t => t.targets.includes(platform);
    if (!selected.some(enabled)) continue;
    switch (platform) {
        case 'typora': typora.build(selected.filter(enabled), emit); break;
        case 'terminal': terminal.build(selected.filter(enabled), emit); break;
        case 'web': web.build(themes.filter(enabled), emit, prose, cssTree('src/adapters/web', 'markdown.css', new Map())); break;
        case 'firefly': firefly.build(themes.filter(enabled), emit, prose, JSON.parse(read('package.json')).version); break;
    }
}

// Use exact paths from the full build, never globs over a possibly stale tree.
// npm pack runs prepare before reading its file list.
function updatePackageFiles() {
    const source = read('package.json');
    const pkg = JSON.parse(source);
    const paths = [...outputs.keys()];
    paths.push('docs/firefly.md', 'license');
    // Anchor bare filenames too. npm otherwise matches the nested Firefly manifest.
    const files = paths.sort().map(path => './' + path);
    if (JSON.stringify(pkg.files) !== JSON.stringify(files)) {
        pkg.files = files;
        emit('package.json', JSON.stringify(pkg, null, 2) + '\n');
    }
}

if (command === 'build') {
    if (!id && !target) updatePackageFiles();
    for (const [path, text] of outputs) {
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, text);
    }
}
console.log(command, selected.map(t => t.id).join(', '), target ?? 'all targets', outputs.size, 'outputs');
