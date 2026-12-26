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

  it('keeps section motion grouped instead of adding a separate heading animation', () => {
    const layout = source('src/layouts/BaseLayout.astro');
    const css = source('src/styles/global.css');
    expect(layout).not.toContain("querySelectorAll('.section-heading')");
    expect(css).not.toMatch(/@keyframes section-heading-in/);
    expect(css).toMatch(/prefers-reduced-motion:\s*reduce/);
  });

  it('reveals full section groups with the established fade and upward motion', () => {
    for (const section of ['About', 'Experience', 'Projects', 'Services']) {
      expect(source(`src/components/${section}.astro`)).toContain('data-reveal');
      expect(source(`src/components/${section}.astro`)).not.toContain('data-content-motion');
    }
    expect(source('src/components/Contact.astro').match(/data-reveal/g)?.length).toBeGreaterThanOrEqual(2);
    const layout = source('src/layouts/BaseLayout.astro');
    const css = source('src/styles/global.css');
    expect(layout).toContain("querySelectorAll('[data-reveal]')");
    expect(layout).toContain("classList.add('is-visible')");
    expect(layout).toMatch(/threshold:\s*0\.12/);
    expect(layout).toContain("rootMargin: '0px 0px -40px 0px'");
    expect(css).toMatch(/\.motion-ready\s+\[data-reveal\]\s*\{[^}]*opacity:\s*0/);
    expect(css).toMatch(/\.motion-ready\s+\[data-reveal\]\s*\{[^}]*translateY\(0\.75rem\)/);
    expect(css).toMatch(/opacity\s+500ms/);
    expect(css).toMatch(/transform\s+500ms/);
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
