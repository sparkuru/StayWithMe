import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const read = path => readFileSync(path, 'utf8');
const json = path => JSON.parse(read(path));
const output = mkdtempSync(join(tmpdir(), 'swm-pack-'));
const root = process.cwd();
process.once('exit', () => {
    process.chdir(root);
    rmSync(output, { recursive: true, force: true });
});
// npm pack runs prepare. Keep both builds and the extracted package isolated.
const project = join(output, 'project');
function checkLayout() {
    for (const name of ['css', 'themes', 'firefly.theme.json'])
        assert.ok(!existsSync(name), 'Obsolete root output: ' + name);
}
checkLayout();
for (const name of ['package.json', 'scripts', 'src', 'docs', 'license',
    'readme.md', '.npmignore', '.gitignore']) {
    if (existsSync(name)) cpSync(name, join(project, name), { recursive: true, verbatimSymlinks: true });
}
process.chdir(project);
process.env.npm_config_cache = join(output, 'npm-cache');
const themes = readdirSync('src/themes').map(folder => json('src/themes/' + folder + '/theme.json'));
const shipped = ['stay-with-me', 'firefly'];
for (const id of shipped) {
    const theme = themes.find(t => t.id === id);
    for (const target of ['typora', 'web', 'terminal', 'firefly'])
        assert.ok(theme?.targets.includes(target), id + ' ' + target);
}
const families = themes.filter(t => t.targets.includes('firefly')).map(t => t.id).sort();
const protocol = 'dist/firefly/';
const shared = read('src/core/prose.css');
function trackedOutputs(base) {
    return ['dist/typora', 'dist/firefly', 'dist/palettes', 'dist/markdown', 'dist/web', 'dist/terminal'].flatMap(dir =>
        readdirSync(join(base, dir), { recursive: true, withFileTypes: true })
            .filter(entry => !entry.isDirectory() && /\.(css|json)$/.test(entry.name))
            .map(entry => join(entry.parentPath, entry.name).slice(base.length + 1))).sort();
}
function pack() {
    const name = execFileSync('npm', ['pack', '--offline', '--silent', '--pack-destination', output],
        { encoding: 'utf8' }).trim().split('\n').at(-1);
    const archive = join(output, name);
    checkLayout();
    const generated = trackedOutputs(project);
    assert.deepEqual(trackedOutputs(root), generated, 'Stale platform output file list');
    for (const path of generated)
        assert.equal(read(join(root, path)), read(path), 'Stale output: ' + path);
    return { archive, hash: createHash('sha256').update(readFileSync(archive)).digest('hex') };
}
const first = pack();
assert.deepEqual(pack(), first, 'Repeated builds must produce identical archives');
console.log('Package SHA-256', first.hash);
const files = execFileSync('tar', ['-tzf', first.archive], { encoding: 'utf8' })
    .trim().split('\n').map(name => name.replace(/^package\//, ''));
execFileSync('tar', ['-xzf', first.archive, '-C', output]);
process.chdir(join(output, 'package'));
const pkg = json('package.json');
const resolvePackage = createRequire(resolve('package.json')).resolve;
const manifest = json(protocol + 'firefly.theme.json');
assert.equal(manifest.namespace, 'swm');
assert.equal(manifest.schemaVersion, 2);
assert.equal(manifest.version, pkg.version);
const schemes = ['light', 'dark'];
const ids = families.flatMap(f => schemes.map(s => f + '-' + s));
assert.deepEqual(manifest.content.map(t => t.id).sort(), families);
assert.deepEqual(manifest.terminal.map(t => t.id).sort(), ids.sort());
const expected = new Set(['package.json', 'license', 'readme.md', 'docs/firefly.md',
    protocol + 'firefly.theme.json']);
function exported(path, destination = 'dist/' + path) {
    expected.add(destination);
    assert.equal(resolvePackage(pkg.name + '/' + path), resolve(destination));
    const css = read(destination);
    assert.doesNotMatch(css, /@import|:scope|url\(/);
    return css;
}
assert.doesNotMatch(shared, /[@\\,]|url\(|!important|[{}][^{}]*:scope[^{}]*:scope/);
const web = exported('web/markdown.css');
const prose = exported('markdown/prose.css');
for (const css of [web, prose]) {
    assert.match(css, /content:\s*"•\s"/);
    assert.match(css, /li:not\(\.task-list-item\)::marker/);
    assert.doesNotMatch(css, /ol > li::marker\s*\{[^}]*content:/);
    assert.match(css, /h6\s*\{\s*border-left: 0\.16em solid/);
}
assert.doesNotMatch(web, /:root/);
assert.match(prose, /\[data-swm-prose\] blockquote/);
for (const { id, file } of manifest.content) {
    assert.equal(file, 'themes/article-' + id + '.json');
    expected.add(protocol + file);
    assert.equal(json(protocol + file).stylesheet, shared);
}
const terminals = new Map();
for (const { id, targets, variants } of themes) {
    for (const scheme of schemes) {
        const path = id + '/' + scheme + '.css';
        const palette = exported(path, 'dist/palettes/' + path);
        assert.match(palette, /:root/);
        assert.match(palette, /--swm-color-foreground:/);
        const key = id + '-' + scheme;
        if (targets.includes('terminal'))
            terminals.set(key, exported('terminal/' + (id === 'firefly' ? '' : 'firefly-') + key + '.css'));
        if (targets.includes('typora')) typora('dist/typora/' + key + '.css');
    }
    if (targets.includes('typora') && (variants.print || id === 'stay-with-me'))
        typora('dist/typora/' + id + '-print.css');
}
for (const { id, file, scheme } of manifest.terminal) {
    assert.equal(file, 'themes/' + id + '.json');
    expected.add(protocol + file);
    const family = id.slice(0, -scheme.length - 1);
    const terminal = terminals.get(id);
    const colors = json(protocol + file).colors;
    assert.equal(Object.keys(colors).length, 24);
    for (const [key, value] of Object.entries(colors)) {
        assert.match(value, /^#[a-f\d]{6}([a-f\d]{2})?$/i);
        if (terminal !== undefined)
            assert.ok(terminal.includes('--terminal-color-' + key + ': ' + value + ';'), id + ' ' + key);
    }
    const article = json(protocol + 'themes/article-' + family + '.json')[scheme];
    assert.equal(article.text, colors.text);
    assert.equal(article.link, colors.link);
}
function typora(path) {
    assert.ok(path.startsWith('dist/typora/'), path);
    if (expected.has(path)) return;
    expected.add(path);
    const css = read(path);
    assert.ok(css.trim(), path);
    const rest = css.replace(/@import\s+["']([^"']+)["'];/gi, (_, ref) => {
        assert.doesNotMatch(ref, /^(?:[a-z]+:|\/)/i);
        typora(join(dirname(path), ref));
        return '';
    });
    assert.doesNotMatch(rest, /@import|url\(/i);
}
assert.deepEqual(files.filter(name => /(^|\/)firefly\.theme\.json$/.test(name)), [protocol + 'firefly.theme.json']);
assert.deepEqual(files.sort(), [...expected].sort());
console.log(files.length, 'files verified');
