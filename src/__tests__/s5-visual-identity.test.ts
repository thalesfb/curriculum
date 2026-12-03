import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(__dirname, '../..');
const dist = resolve(root, 'dist');
const hasBuild = existsSync(resolve(dist, 'index.html'));
const source = (path: string) => readFileSync(resolve(root, path), 'utf-8');

describe('S5 visual identity refinements', () => {
  it('gives the Hero one clear title and presents its specialties as supporting tags', () => {
    const hero = source('src/components/Hero.astro');

    expect(hero).toContain('heroTitleParts');
    expect(hero).toContain('data-hero-specialties');
    expect(hero).toContain('font-code');
    expect(hero).toContain('border-brand-green');
    expect(hero).toContain('bg-bg-section-alt');
  });

  it('highlights the first listed project technology using the existing brand tokens', () => {
    const projects = source('src/components/Projects.astro');

    expect(projects).toContain('index === 0');
    expect(projects).toContain('border-brand-green');
    expect(projects).toContain('bg-brand-green/10');
    expect(projects).toContain('bg-bg-section-alt');
  });

  it('uses a shared left-aligned section heading treatment and alternates section surfaces', () => {
    const components = [
      'src/components/About.astro',
      'src/components/Experience.astro',
      'src/components/Projects.astro',
      'src/components/Services.astro',
      'src/components/Contact.astro',
    ];

    for (const component of components) {
      expect(source(component), `${component} heading`).toContain('section-heading');
    }

    expect(source('src/components/Experience.astro')).toContain('bg-bg-section-alt py-20');
    expect(source('src/components/Projects.astro')).toContain('bg-bg-card py-20');
    expect(source('src/components/Services.astro')).toContain('bg-bg-section-alt py-20');
    expect(source('src/styles/global.css')).toMatch(/\.section-heading::before[\s\S]*?var\(--color-brand-green\)/);
  });

  it('keeps the three service cards on one row at XL widths', () => {
    expect(source('src/components/Services.astro')).toContain('lg:col-start-2 xl:col-start-auto');
  });

  it.skipIf(!hasBuild)('renders the refinements on all language routes', () => {
    for (const lang of ['pt', 'en', 'es']) {
      const html = readFileSync(resolve(dist, lang, 'index.html'), 'utf-8');

      expect(html).toContain('data-hero-specialties');
      expect(html).toContain('border-brand-green bg-brand-green/10');
      expect(html).toContain('class="section-heading');
      expect(html).toMatch(/<section class="bg-bg-section-alt[^"]*" id="experience">/);
    }
  });
});
