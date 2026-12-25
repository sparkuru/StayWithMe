import { cssTree } from '../../../scripts/sources.mjs';

const modern = ['shared/colors.css', 'shared/fonts.css', 'shared/editor.css',
    'variants/modern/fonts.css', 'variants/modern/editor.css'];

export function build(themes, emit) {
    function publish(name, css) {
        emit('dist/typora/' + name, css);
    }
    for (const { id, palettes, variants, files, pastel, print } of themes) {
        const styles = new Map();
        const entries = pastel ? ['variants/firefly/editor.css'] : modern;
        const adapter = 'adapters/typora/';
        for (const entry of entries) cssTree('src/adapters/typora', entry, styles);
        for (const [path, css] of styles) publish(id + '/' + adapter + path, css);
        for (const [path, css] of files) publish(id + '/' + path, css);
        for (const { scheme } of palettes) {
            const imports = [variants[scheme], ...entries.map(e => adapter + e)];
            const overrides = pastel ? '' : cssTree('src/adapters/typora', scheme + '.css', new Map());
            publish(id + '-' + scheme + '.css',
                imports.map(path => `@import "${id}/${path}";\n`).join('') + overrides);
        }
        if (print !== undefined) publish(id + '-print.css', print);
    }
}
