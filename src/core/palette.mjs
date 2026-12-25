// Resolve simple aliases after collecting declarations so overrides affect core tokens.
export function paletteColors(css) {
    const tokens = new Map();
    for (const [, key, value] of css.replace(/\/\*[^]*?\*\//g, '').matchAll(/--swm-([\w-]+)\s*:\s*([^;]+);/g)) {
        tokens.set(key, value.trim());
    }
    function resolve(key, seen = new Set()) {
        if (seen.has(key)) throw new Error('Circular palette alias: ' + key);
        seen.add(key);
        const value = tokens.get(key);
        const alias = /^var\(--swm-([\w-]+)\)$/.exec(value);
        if (alias) return resolve(alias[1], seen);
        if (/^#[\da-f]{3,4}$/i.test(value)) return '#' + value.slice(1).replace(/./g, '$&$&');
        if (/^#[\da-f]{6}([\da-f]{2})?$/i.test(value)) return value;
        throw new Error(`Invalid or missing palette token --swm-${key}: ${value}`);
    }
    for (const [key, value] of tokens) {
        if (value.startsWith('var(')) resolve(key);
    }
    return name => resolve('color-' + name);
}
