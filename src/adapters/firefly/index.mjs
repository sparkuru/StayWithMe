import { terminalColors } from '../terminal/index.mjs';

export function contentColors(color, firefly) {
    return {
        text: color('foreground'),
        muted: color('muted'),
        surface: color('canvas'),
        'surface-raised': color('surface'),
        border: color('border'),
        link: color(firefly ? 'link' : 'primary'),
        focus: color('primary'),
        // heading-1 is the Typora banner background. Firefly draws text only.
        heading: color('primary'),
        accent: color('heading-2'),
        'code-text': color('code-text'),
        'code-background': color('code-background')
    };
}

export const typography = {
    headingFont: 'serif',
    lineHeight: 1.35,
    paragraphGapEm: 1.35,
    preIndentCh: 4
};


export function build(themes, emit, stylesheet, version) {
    function resource(file, data) {
        const json = JSON.stringify(data, null, 2) + '\n';
        emit('dist/firefly/' + file, json);
    }
    const manifest = { schemaVersion: 2, namespace: 'swm', version, terminal: [], content: [] };
    for (const { id, label, palettes, pastel } of themes) {
        const content = {};
        for (const { scheme, mode, color } of palettes) {
            const localId = id + '-' + scheme;
            const file = 'themes/' + localId + '.json';
            manifest.terminal.push({ id: localId, label: label + ' ' + mode, scheme, file });
            resource(file, { colors: terminalColors(color, scheme, pastel) });
            content[scheme] = contentColors(color, pastel);
        }
        const file = 'themes/article-' + id + '.json';
        manifest.content.push({ id, label, file });
        resource(file, { ...content, typography, stylesheet });
    }
    resource('firefly.theme.json', manifest);
}
