import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { paletteColors } from '../src/core/palette.mjs';

export const platforms = ['typora', 'web', 'terminal', 'firefly'];
export const schemes = ['light', 'dark'];

function check(condition, message) {
    if (!condition) throw new Error(message);
}

// Inspect each component before reading or writing, including dangling links.
export function safe(path, directory = false) {
    let current = '';
    for (const part of path.split('/')) {
        check(/^[\w-][\w.-]*$/.test(part), 'Unsafe path: ' + path);
        current = join(current, part);
        const stat = lstatSync(current, { throwIfNoEntry: false });
        if (!stat) return;
        check(current !== path || directory ? stat.isDirectory() : stat.isFile() && stat.nlink === 1,
            'Unsafe path or link: ' + current);
    }
}

export function read(path) {
    safe(path);
    return readFileSync(path, 'utf8');
}

export function cssTree(base, entry, files, stack = []) {
    check(typeof entry === 'string' && /^(?:[\w-][\w.-]*\/)*[\w-][\w.-]*\.css$/.test(entry),
        'Unsafe CSS path: ' + entry);
    const path = base + '/' + entry;
    check(!stack.includes(path), 'CSS import cycle: ' + [...stack, path].join(' -> '));
    const source = read(path);
    check(!/url\s*\(|@import(?! "[.\w/-]+\.css";)/i.test(source), 'Unsupported CSS reference: ' + path);
    let local = source;
    const flat = source.replace(/@import "([.\w/-]+\.css)";/g, (line, ref) => {
        check(!ref.startsWith('/'), 'Absolute import: ' + ref);
        const next = join(dirname(path), ref);
        if (next === 'src/core/colors.css') {
            const dest = 'core/colors.css';
            local = local.replaceAll(line, '@import "' + relative(dirname(entry), dest) + '";');
            return cssTree('src', dest, files, [...stack, path]);
        }
        check(next.startsWith(base + '/'), 'Unsafe import: ' + ref);
        return cssTree(base, relative(base, next), files, [...stack, path]);
    });
    check(!/@import/i.test(flat), 'Unsupported import: ' + path);
    check(!files.has(entry) || files.get(entry) === local, 'Conflicting CSS: ' + entry);
    files.set(entry, local);
    return flat;
}

export function discover() {
    const root = 'src/themes';
    safe(root, true);
    const ids = new Set();
    const themes = readdirSync(root).sort().map(folder => {
        const base = root + '/' + folder;
        const theme = JSON.parse(read(base + '/theme.json'));
        const { id, label, targets, variants, profile = 'modern', order = 100 } = theme;
        check(typeof id === 'string' && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id)
            && !['web', 'terminal', 'markdown', 'typora', 'palettes'].includes(id), 'Invalid theme id: ' + id);
        check(!ids.has(id), 'Duplicate theme: ' + id);
        ids.add(id);
        check(typeof label === 'string' && label.trim() && !/["\\\x00-\x1f]/.test(label), 'Invalid label: ' + id);
        check(['modern', 'firefly'].includes(profile) && Number.isSafeInteger(order), 'Invalid profile/order: ' + id);
        check(Array.isArray(targets) && targets.length && new Set(targets).size === targets.length
            && targets.every(t => platforms.includes(t)), 'Invalid targets: ' + id);
        check(variants && Object.keys(variants).every(k => [...schemes, 'print'].includes(k)), 'Invalid variants: ' + id);
        const files = new Map();
        const palettes = schemes.map(scheme => {
            const css = cssTree(base, variants[scheme], files);
            return { scheme, css, color: paletteColors(css), mode: scheme === 'light' ? '浅色' : '深色' };
        });
        const print = 'print' in variants ? cssTree(base, variants.print, new Map()) : undefined;
        return { id, label, targets, variants, order, pastel: profile === 'firefly', files, palettes, print };
    });
    check(themes.length, 'No themes found');
    return themes.sort((a, b) => a.order - b.order);
}
