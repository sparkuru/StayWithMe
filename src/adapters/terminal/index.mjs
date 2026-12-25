// Fixed Terminal primitives and the sRGB alpha equivalents of its ambient mixes.
export function terminalColors(color, scheme, firefly) {
    const dark = scheme === 'dark';
    const pastel = firefly && !dark;
    const link = color(firefly ? 'link' : 'primary');
    const onFill = color(pastel ? 'foreground' : 'canvas');
    return {
        canvas: color('canvas'),
        surface: color('surface'),
        'surface-subtle': color('header-surface'),
        'code-surface': color('code-background'),
        text: color('foreground'),
        muted: color('muted'),
        command: color('primary'),
        'command-fill': pastel ? '#b2d59b' : color('primary'),
        'on-command': onFill,
        link,
        warning: color('emphasis'),
        'warning-fill': pastel ? '#f2de79' : color('emphasis'),
        'on-warning': onFill,
        marker: link,
        'marker-border': '#568c87',
        error: dark ? '#e88749' : '#a94612',
        'error-border': '#d95f18',
        border: color('border'),
        focus: dark ? color('emphasis') : '#876700',
        highlight: color('highlight'),
        selection: color('selection'),
        shadow: dark ? '#00000059' : '#2534401f',
        'ambient-slate': dark ? '#616c8c2e' : '#616c8c17',
        'ambient-teal': dark ? '#568c871c' : '#568c8714'
    };
}

function terminal(name, scheme, colors, label) {
    const variables = Object.entries(colors)
        .map(([key, value]) => `    --terminal-color-${key}: ${value};`).join('\n');
    return `.terminal-root[data-terminal-theme='firefly'][data-terminal-palette='${name}'] {
    --terminal-theme-label: "${label}";
    --terminal-color-scheme: ${scheme};
${variables}
}

.terminal-root[data-terminal-palette='${name}'] .astro-code span[style*='--shiki-${scheme}'] {
    color: color-mix(in srgb, var(--shiki-${scheme}) ${scheme === 'dark' ? 75 : 65}%, var(--terminal-color-text));
}
`;
}

export function build(themes, emit) {
    for (const { id, label, palettes, pastel } of themes) {
        for (const { scheme, color, mode } of palettes) {
            const name = id === 'firefly' ? id + '-' + scheme : 'firefly-' + id + '-' + scheme;
            emit('dist/terminal/' + name + '.css',
                terminal(name, scheme, terminalColors(color, scheme, pastel), id === 'firefly' ? mode : label + ' ' + mode));
        }
    }
}
