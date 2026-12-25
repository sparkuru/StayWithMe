import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import {
    cpSync, existsSync, lstatSync, mkdtempSync, readFileSync, readdirSync,
    renameSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFileSync(path, 'utf8');
const json = path => JSON.parse(read(path));

function fixture(t) {
    const temp = mkdtempSync(join(tmpdir(), 'swm-dispatch-'));
    t.after(() => rmSync(temp, { recursive: true, force: true }));
    const dir = join(temp, 'project');
    const env = { ...process.env, npm_config_cache: join(temp, 'npm-cache') };
    const path = name => join(dir, name);
    for (const name of ['package.json', 'scripts', 'src']) {
        cpSync(join(root, name), path(name), { recursive: true, verbatimSymlinks: true });
    }
    function run(script, args = [], failure = false) {
        const result = spawnSync('npm', ['run', script, '--', ...args],
            { cwd: dir, env, encoding: 'utf8' });
        for (const obsolete of ['css', 'themes', 'firefly.theme.json', 'dist/firefly/light.css', 'dist/firefly/dark.css'])
            assert.ok(!existsSync(path(obsolete)), obsolete);
        if (result.error) throw result.error;
        const log = result.stdout + result.stderr;
        assert.equal(result.signal, null, log);
        if (failure) assert.ok(result.status > 0, log);
        else assert.equal(result.status, 0, log);
    }
    function edit(id, change) {
        const file = path('src/themes/' + id + '/theme.json');
        const theme = json(file);
        change(theme, dirname(file));
        writeFileSync(file, JSON.stringify(theme));
    }
    return { path, run, edit };
}

function snapshot(dir) {
    return Object.fromEntries(readdirSync(dir, { recursive: true }).map(name => {
        const file = join(dir, name);
        const stat = lstatSync(file, { bigint: true });
        return [name, [stat.mtimeNs, stat.isFile() && readFileSync(file)]];
    }));
}

test('validate leaves sources and generated files untouched', t => {
    const { run, path } = fixture(t);
    for (const built of [false, true]) {
        if (built) run('build');
        const before = snapshot(path('.'));
        run('validate');
        assert.deepEqual(snapshot(path('.')), before);
    }
});

test('full build publishes v2 resources for every Firefly family', t => {
    const { run, path } = fixture(t);
    run('build');
    const manifest = json(path('dist/firefly/firefly.theme.json'));
    assert.equal(manifest.schemaVersion, 2);
    assert.equal(manifest.namespace, 'swm');
    assert.equal(manifest.version, json(path('package.json')).version);
    const families = readdirSync(path('src/themes'))
        .map(folder => json(path('src/themes/' + folder + '/theme.json')))
        .filter(theme => theme.targets.includes('firefly')).map(theme => theme.id).sort();
    for (const id of ['firefly', 'stay-with-me']) assert.ok(families.includes(id));
    assert.deepEqual(manifest.content.map(item => item.id).sort(), families);
    assert.deepEqual(manifest.terminal.map(item => item.id).sort(),
        families.flatMap(id => [id + '-dark', id + '-light']).sort());
    for (const { id, file } of manifest.content) {
        assert.equal(file, 'themes/article-' + id + '.json');
        assert.match(json(path('dist/firefly/' + file)).stylesheet, /:scope/);
    }
    for (const { id, file, scheme } of manifest.terminal) {
        assert.equal(file, 'themes/' + id + '.json');
        assert.ok(id.endsWith('-' + scheme));
        assert.match(json(path('dist/firefly/' + file)).colors.text, /^#[\da-f]{6}([\da-f]{2})?$/i);
    }
    assert.equal(readdirSync(path('dist/firefly/themes')).filter(name => name.endsWith('.json')).length, families.length * 3);
});

test('discovery builds and packs a copied theme with a renamed variant', t => {
    const { run, path, edit } = fixture(t);
    const used = readdirSync(path('src/themes')).map(folder => json(path('src/themes/' + folder + '/theme.json')).id);
    let id = 'aurora';
    while (used.includes(id) || existsSync(path('src/themes/' + id))) id += '-copy';
    cpSync(path('src/themes/stay-with-me'), path('src/themes/' + id), { recursive: true });
    edit(id, (theme, dir) => {
        theme.id = id;
        theme.label = 'Aurora';
        const old = join(dir, theme.variants.light);
        renameSync(old, join(dirname(old), 'sunrise.css'));
        theme.variants.light = theme.variants.light.replace(/[^/]+$/, 'sunrise.css');
    });
    run('validate');
    run('build', ['--theme', id, '--target', 'palettes']);
    assert.match(read(path('dist/palettes/' + id + '/light.css')), /--swm-color-foreground:/);
    assert.ok(!existsSync(path('dist/palettes/stay-with-me/light.css')));
    assert.ok(!existsSync(path('dist/firefly/firefly.theme.json')));
    run('build');
    const entry = json(path('dist/firefly/firefly.theme.json')).content.find(item => item.id === id);
    assert.equal(entry?.label, 'Aurora');
    assert.match(json(path('dist/firefly/' + entry.file)).stylesheet, /:scope/);
    for (const name of ['docs', 'license', 'readme.md'])
        cpSync(join(root, name), path(name), { recursive: true });
    execFileSync(process.execPath, ['scripts/check-package.mjs'], { cwd: path('.') });
});

const outputs = {
    palettes: 'dist/palettes/stay-with-me/light.css',
    terminal: 'dist/terminal/firefly-stay-with-me-dark.css',
    typora: 'dist/typora/stay-with-me-light.css',
    web: 'dist/web/markdown.css',
    firefly: 'dist/firefly/themes/article-stay-with-me.json',
};

test('each partial build restores its target and preserves unrelated outputs', t => {
    const { run, path } = fixture(t);
    run('build');
    for (const [target, file] of Object.entries(outputs)) {
        const expected = read(path(file));
        const unrelated = target === 'web' ? outputs.terminal : outputs.web;
        const original = read(path(unrelated));
        writeFileSync(path(unrelated), '/* locally edited */');
        rmSync(path(file));
        run('build', ['--target', target]);
        assert.equal(read(path(file)), expected);
        assert.equal(read(path(unrelated)), '/* locally edited */');
        writeFileSync(path(unrelated), original);
    }
    writeFileSync(path('dist/palettes/firefly/light.css'), '/* unrelated family */');
    run('build', ['--theme', 'stay-with-me']);
    assert.equal(read(path('dist/palettes/firefly/light.css')), '/* unrelated family */');
});

test('Typora entries resolve all imports inside a standalone css directory', t => {
    const { run, path } = fixture(t);
    run('build', ['--target', 'typora']);
    const css = path('standalone');
    cpSync(path('dist/typora'), css, { recursive: true });
    const visited = new Set();
    function visit(file) {
        assert.ok(file.startsWith(css + '/'), file);
        if (visited.has(file)) return;
        visited.add(file);
        const source = read(file);
        assert.ok(source.trim(), file);
        const rest = source.replace(/@import\s+(?:url\(\s*)?["']?([^"'\s);]+)["']?\s*\)?\s*;/gi,
            (_, ref) => {
                assert.doesNotMatch(ref, /^(?:[a-z]+:|\/)/i);
                visit(resolve(dirname(file), ref));
                return '';
            });
        assert.doesNotMatch(rest, /@import|url\(/i);
    }
    for (const id of ['stay-with-me-light', 'stay-with-me-dark', 'stay-with-me-print',
        'firefly-light', 'firefly-dark']) visit(join(css, id + '.css'));
});

for (const [name, mutate] of Object.entries({
    'duplicate ID': theme => { theme.id = 'firefly'; },
    'missing variant': theme => { theme.variants.light = 'missing.css'; },
    'absolute path': (theme, dir) => { theme.variants.light = resolve(dir, theme.variants.light); },
    'directory escape': (theme, dir) => {
        cpSync(join(dir, theme.variants.light), join(dir, '../outside.css'));
        theme.variants.light = '../outside.css';
    },
    'escaping symlink': (theme, dir) => {
        const file = join(dir, theme.variants.light);
        const outside = join(dir, '../outside.css');
        renameSync(file, outside);
        symlinkSync(outside, file);
    },
    'unknown target': theme => { theme.targets.push('unknown'); },
})) {
    test('validate and build reject ' + name, t => {
        const { run, edit } = fixture(t);
        edit('stay-with-me', mutate);
        run('validate', [], true);
        run('build', [], true);
    });
}

test('build rejects an unknown CLI target', t => {
    fixture(t).run('build', ['--target', 'unknown'], true);
});
