export function build(themes, emit, stylesheet, template) {
    // Keep :scope in the protocol only. A linked stylesheet would target the document.
    function scopedProse(selector) {
        return stylesheet.replaceAll(':scope', selector)
            .replaceAll('ul > li::marker', 'ul:not(.task-list) > li:not(.task-list-item)::marker');
    }
    emit('dist/markdown/prose.css', scopedProse('[data-swm-prose]')
        .replaceAll('var(--article-content-accent)', 'var(--article-content-accent, var(--swm-color-heading-2, currentColor))')
        .replaceAll('var(--article-content-link)', 'var(--article-content-link, var(--swm-color-link, var(--swm-color-primary, currentColor)))'));
    const articles = [];
    for (const { id, palettes } of themes) {
        const article = `[data-article-content][data-content-theme='${id}']`;
        for (const { scheme, css } of palettes) {
            const scope = scheme === 'light' ? article :
                `${article}[data-swm-scheme='dark'],\n[data-terminal-palette$='-dark'] ${article}:not([data-swm-scheme='light'])`;
            articles.push(css.replaceAll(':root', scope), `${scope} { color-scheme: ${scheme}; }`);
        }
    }
    const selector = t => `[data-content-theme="${t.id}"]`;
    const root = '[data-article-content]:is(' + themes.map(selector).join(', ') + ')';
    const links = themes.filter(t => t.pastel).map(t =>
        `    &${selector(t)} { --article-content-link: var(--swm-color-link); }`).join('\n');
    const styles = template.replace('@ROOT@', root).replace('@LINKS@', links);
    emit('dist/web/markdown.css', [...articles, styles, scopedProse(root)].join('\n'));
}
