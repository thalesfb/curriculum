import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import cv from '../../data/cv.json';

const locales = ['pt', 'en', 'es'] as const;
const dist = resolve('dist');
const hasBuild = existsSync(resolve(dist, 'pt/index.html'));
const html = (path: string) => readFileSync(resolve(dist, path, 'index.html'), 'utf8');

function expectAnonymous(text: string) {
  const content = text.toLowerCase();
  for (const job of cv.experience) {
    expect(content).not.toContain(job.company.toLowerCase());
    if (job.location) expect(content).not.toContain(job.location.pt.split(',')[0].toLowerCase());
  }
  expect(text).not.toMatch(/\bERP\b/i);
}

describe('public case studies', () => {
  it('keeps two anonymous studies separate from the CV projects', () => {
    expect(cv.caseStudies?.map(study => study.slug)).toEqual(['energy', 'chemical-dosing']);
    const content = JSON.stringify(cv.caseStudies);
    expectAnonymous(content);
    expect(content).not.toMatch(/https?:\/\/|@/);
    for (const study of cv.caseStudies) {
      for (const locale of locales) {
        const fields = [study.title, study.summary, study.intro, study.topic,
          ...study.sections.flatMap(section => [section.heading, section.text])];
        for (const field of fields) expect(field[locale].trim().length).toBeGreaterThan(0);
      }
    }
  });

  it.each(locales)('qualifies each figure in its own paragraph in %s', lang => {
    const [energy, chemicals] = cv.caseStudies;
    const readings = energy.sections.map(section => section.text[lang]).join(' ');
    expect(readings).toMatch(/3[.,]3%/);
    expect(readings).toContain('59');
    const [cost, prices, worst, best, most, transfer] = {
      pt: ['médio por tonelada', 'preços constantes', 'pior', 'melhor', 'maior parte', 'outra etapa'],
      en: ['average chemical cost per tonne', 'constant prices', 'worst', 'best', 'most', 'another stage'],
      es: ['medio por tonelada', 'precios constantes', 'peor', 'mejor', 'mayor parte', 'otra etapa'],
    }[lang];
    const paragraphs = chemicals.sections.map(section => section.text[lang].toLowerCase());
    for (const [metric, terms] of [
      ['34%', [cost, prices, '2023', '2024']],
      ['67%', [worst, best, '2023', 'kg/t']],
      ['70%', [most, transfer, '2023', '2024']],
    ] as const) {
      const paragraph = paragraphs.find(text => text.includes(metric));
      for (const term of terms) expect(paragraph).toContain(term);
    }
  });

  it.skipIf(!hasBuild).each(locales)('links to shareable articles and their translations in %s', lang => {
    const index = html(lang);
    expect(index).toContain('id="case-studies"');
    expect(index).toContain('<a data-contact-fab');
    for (const study of cv.caseStudies) {
      const route = `cases/${study.slug}/`;
      expect(index).toContain(`href="/${lang}/${route}"`);
      const article = html(`${lang}/${route}`);
      expect(article).toContain('<h1');
      expect(article).not.toContain('<a data-contact-fab');
      expect(article).toMatch(/<footer\b[^>]*>[\s\S]*?href="https:\/\/wa\.me\/[\s\S]*?<\/footer>/);
      expect(article).toContain(study.title[lang]);
      expect(article).toContain(study.intro[lang]);
      for (const section of study.sections) {
        expect(article).toContain(section.heading[lang]);
        expect(article).toContain(section.text[lang]);
      }
      expectAnonymous(article.replaceAll('https://thalesfb.curriculum.optimizr.site', ''));
      expect(article).toContain(`href="/${lang}/#case-studies"`);
      for (const anchor of ['about', 'education', 'experience', 'projects', 'services', 'contact']) {
        expect(article).toContain(`href="/${lang}/#${anchor}"`);
      }
      for (const other of locales) {
        expect(article).toContain(`href="/${other}/${route}"`);
        expect(article).toContain(`hreflang="${other === 'pt' ? 'pt-BR' : other}" href="https://thalesfb.curriculum.optimizr.site/${other}/${route}"`);
      }
    }
  });
});
