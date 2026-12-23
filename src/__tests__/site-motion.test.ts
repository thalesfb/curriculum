import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const source = (path: string) => readFileSync(path, 'utf8');

describe('site motion', () => {
  it('gives the portrait its own reduced-motion-aware entrance and hover', () => {
    const hero = source('src/components/Hero.astro');
    const css = source('src/styles/global.css');
    expect(hero).not.toContain('data-reveal="hero-portrait"');
    expect(css).toMatch(/\.hero-portrait-image\s*\{[^}]*animation:\s*portrait-enter/);
    expect(css).toMatch(/\.hero-portrait-image img:hover\s*\{[^}]*transform:/);
    expect(css).toMatch(/@keyframes portrait-enter/);
    expect(css).toMatch(/prefers-reduced-motion:\s*no-preference/);
  });

  it('animates section headings once without hiding their content', () => {
    const layout = source('src/layouts/BaseLayout.astro');
    const css = source('src/styles/global.css');
    expect(layout).toContain("querySelectorAll('.section-heading')");
    expect(layout).toContain("classList.add('section-entered')");
    expect(css).toMatch(/@keyframes section-heading-in/);
    expect(css).toMatch(/\.section-heading\.section-entered\s*\{[^}]*animation:/);
    expect(css).toMatch(/prefers-reduced-motion:\s*no-preference/);
  });

  it('animates content groups as they enter without hiding them first', () => {
    for (const section of ['About', 'Experience', 'Projects', 'Services', 'Contact']) {
      expect(source(`src/components/${section}.astro`)).toContain('data-content-motion');
    }
    const layout = source('src/layouts/BaseLayout.astro');
    const css = source('src/styles/global.css');
    expect(layout).toContain("querySelectorAll('[data-content-motion]')");
    expect(layout).toContain("classList.add('content-entered')");
    expect(css).toMatch(/\[data-content-motion\]\.content-entered[^\{]*\{[^}]*animation:/);
    expect(css).toMatch(/@keyframes content-enter/);
    expect(css).not.toMatch(/\[data-content-motion\][^\{]*\{[^}]*opacity:\s*0(?:\s*;|\s*\})/);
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
