import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { languageNames, ui } from '../i18n/ui';

const root = resolve(__dirname, '../..');
const distDir = resolve(root, 'dist');
const hasBuild = existsSync(resolve(distDir, 'pt/index.html'));
const locales = ['pt', 'en', 'es'] as const;

describe('localized language selector', () => {
  it('names each language in the language of the current page', () => {
    expect(languageNames).toEqual({
      pt: { pt: 'Português', en: 'Inglês', es: 'Espanhol' },
      en: { pt: 'Portuguese', en: 'English', es: 'Spanish' },
      es: { pt: 'Portugués', en: 'Inglés', es: 'Español' },
    });
  });

  it('keeps both language selectors and menu controls accessibly labeled', () => {
    const header = readFileSync(resolve(root, 'src/components/Header.astro'), 'utf8');
    expect((header.match(/aria-label=\{t\('header\.languageSelect'\)\}/g) ?? [])).toHaveLength(2);
    expect(header).toContain("aria-label={t('header.openMenu')}");
    expect(header).toContain("aria-label={t('header.closeMenu')}");
    expect(header).toContain('aria-controls="mobile-menu"');
    expect((header.match(/aria-hidden="true"/g) ?? [])).toHaveLength(2);
  });

  it('uses compact header spacing and hides the globe icon at 320px widths', () => {
    const header = readFileSync(resolve(root, 'src/components/Header.astro'), 'utf8');
    expect(header).toContain('max-[360px]:px-3');
    expect(header).toContain('max-[360px]:gap-1');
    expect(header).toContain('max-[360px]:gap-0');
    expect(header).toContain('max-[360px]:hidden');
    expect(header).toContain('max-[360px]:min-w-11');
    expect(header).toContain('max-[360px]:w-10');
    expect(header).toContain('max-[360px]:text-[11px]');
  });

  it.skipIf(!hasBuild)('renders localized option text and language metadata on every route', () => {
    const expectedHtmlLang = { pt: 'pt-BR', en: 'en', es: 'es' } as const;
    const hreflangCodes = ['pt-BR', 'en', 'es', 'x-default'];

    for (const pageLang of locales) {
      const html = readFileSync(resolve(distDir, pageLang, 'index.html'), 'utf8');
      expect(html).toContain(`<html lang="${expectedHtmlLang[pageLang]}"`);
      for (const code of hreflangCodes) expect(html).toContain(`hreflang="${code}"`);

      const selectors = [...html.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/g)]
        .filter(([, attributes]) => /id="lang-selector(?:-mobile)?"/.test(attributes));
      expect(selectors).toHaveLength(2);

      for (const [, attributes, content] of selectors) {
        expect(attributes).toContain(`aria-label="${ui[pageLang]['header.languageSelect']}"`);
        const options = [...content.matchAll(/<option\b([^>]*)>([^<]*)<\/option>/g)];
        expect(options).toHaveLength(3);
        for (const [index, code] of locales.entries()) {
          const optionAttributes = options[index][1];
          expect(options[index][2]).toBe(languageNames[pageLang][code]);
          expect(optionAttributes).toContain(`value="${code}"`);
          expect(optionAttributes).toContain(`lang="${code === 'pt' ? 'pt-BR' : code}"`);
          expect(optionAttributes.includes('selected')).toBe(code === pageLang);
        }
      }
    }
  });
});
