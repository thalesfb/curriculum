import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import cv from '../../data/cv.json';

describe('evidence-led portfolio', () => {
  it('shows a larger unframed portrait with a restrained entrance', () => {
    const css = readFileSync('src/styles/global.css', 'utf8');
    const hero = readFileSync('src/components/Hero.astro', 'utf8');
    const mobile = css.match(/@media \(max-width: 47\.999rem\)\s*\{([\s\S]*?)\n\}/)?.[1] ?? '';
    expect(mobile).toMatch(/\.hero-portrait\s*\{[^}]*grid-row:\s*1/);
    expect(mobile).toMatch(/\.hero-portrait\s*\{[^}]*width:\s*min\(100%,\s*18rem\)/);
    expect(mobile).not.toMatch(/position:\s*absolute|padding-right:/);
    expect(hero).not.toMatch(/hero-portrait-image[^\n]*rounded-full|object-cover rounded-full/);
    const portrait = css.match(/\.hero-portrait\s*\{([^}]*)\}/)?.[1] ?? '';
    expect(portrait).not.toMatch(/border|padding/);
    const portraitImage = css.match(/\.hero-portrait-image\s*\{([^}]*)\}/)?.[1] ?? '';
    expect(portraitImage).not.toMatch(/background|border-radius/);
    expect(css).toMatch(/\[data-reveal="hero-portrait"\]:not\(\.is-visible\)[^{]*\{[^}]*scale\(0\.97\)/s);
  });

  it('excludes the unfinished course and retains the completed AWS course', () => {
    expect(cv.certifications.some(item => item.name.pt === 'AWS Academy Cloud Architecting')).toBe(false);
    expect(cv.certifications.some(item => item.name.pt === 'AWS Academy Graduate – Cloud Foundations')).toBe(true);
  });

  it('keeps scoped results in experience and consistent summaries', () => {
    const cpel = JSON.stringify(cv.experience.find(item => item.company === 'CPEL')?.bullets);
    for (const term of ['67%', '70%', '2023', 'Genesis', 'PostgreSQL']) expect(cpel).toContain(term);
    expect(cv.summary.devops.pt).toContain('Ansible');
    const optimizr = JSON.stringify(cv.experience.find(item => item.company === 'OPTIMIZR')?.bullets);
    expect(optimizr).not.toMatch(/DomJuan|DeliServe|\bServe\b/i);
    expect(optimizr).toContain('delivery');
    for (const summary of Object.values(cv.summary)) {
      for (const text of Object.values(summary)) expect(text).not.toMatch(/70%|67%/);
    }
  });

  it('provides a featured project and visible PDF action with reduced-motion support', () => {
    const hero = readFileSync('src/components/Hero.astro', 'utf8');
    const projects = readFileSync('src/components/Projects.astro', 'utf8');
    const css = readFileSync('src/styles/global.css', 'utf8');
    expect(hero).toContain('data-primary-cv-action');
    expect(projects).toContain('data-featured-project');
    expect(css).toContain('.featured-project');
    expect(css).toContain('prefers-reduced-motion: reduce');
  });
});
