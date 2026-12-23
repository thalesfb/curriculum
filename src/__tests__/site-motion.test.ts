import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const source = (path: string) => readFileSync(path, 'utf8');

describe('site motion', () => {
  it('keeps reading content visible without scroll-triggered reveals', () => {
    for (const section of ['About', 'Experience', 'Projects', 'Services', 'Contact']) {
      expect(source(`src/components/${section}.astro`)).not.toContain('data-reveal');
    }
  });

  it('avoids decorative scaling and shadows on non-interactive surfaces', () => {
    const projects = source('src/components/Projects.astro');
    const footer = source('src/components/Footer.astro');
    expect(projects).not.toMatch(/hover:shadow|transition-\[border-color,box-shadow,transform\]/);
    expect(footer).not.toMatch(/hover:scale|transition-\[opacity,transform\]/);
  });

  it('does not animate anchor navigation by default', () => {
    const css = source('src/styles/global.css');
    expect(css).not.toMatch(/scroll-behavior:\s*smooth/);
    expect(css).toMatch(/prefers-reduced-motion:\s*reduce/);
  });

  it('avoids covering controls with the floating contact button after resizing or scrolling', () => {
    const layout = source('src/layouts/BaseLayout.astro');
    expect(layout).toContain('getBoundingClientRect()');
    expect(layout).toMatch(/addEventListener\('scroll'/);
    expect(layout).toMatch(/addEventListener\('resize'/);
    expect(layout).toContain('contactFab.inert = isCovered');
  });
});
