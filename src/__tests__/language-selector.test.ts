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
    expect((header.match(/aria-label=\{languageTriggerLabel\}/g) ?? [])).toHaveLength(2);
    expect((header.match(/aria-label=\{t\('header\.languageSelect'\)\}/g) ?? [])).toHaveLength(2);
    expect(header).toContain('aria-controls="language-options-desktop"');
    expect(header).toContain('aria-controls="language-options-mobile"');
    expect(header).toContain("aria-label={t('header.openMenu')}");
    expect(header).toContain("aria-label={t('header.closeMenu')}");
    expect(header).toContain('aria-controls="mobile-menu"');
    expect((header.match(/aria-hidden="true"/g) ?? []).length).toBeGreaterThanOrEqual(4);
  });

  it('uses compact icon-only language triggers with anchored dropdowns', () => {
    const header = readFileSync(resolve(root, 'src/components/Header.astro'), 'utf8');
    expect(header).toContain('max-[360px]:px-3');
    expect(header).toContain('max-[360px]:gap-1');
    expect(header).toContain('max-[360px]:gap-0');
    expect(header).toContain('max-[360px]:min-w-11');
    expect(header).toContain('max-[360px]:w-10');
    expect((header.match(/data-language-picker/g) ?? []).length).toBeGreaterThanOrEqual(2);
    expect(header).toContain('right-0');
    expect(header).not.toContain('<select');
  });

  it('preserves section anchors and supports Escape and outside dismissal', () => {
    const header = readFileSync(resolve(root, 'src/components/Header.astro'), 'utf8');
    expect(header).toContain('window.location.hash');
    expect(header).toContain("document.addEventListener('pointerdown'");
    expect(header).toContain("event.key !== 'Escape'");
    expect(header).toContain("picker.querySelector('summary')?.focus()");
  });

  it.skipIf(!hasBuild)('renders reference-style localized language menus on every route', () => {
    const expectedHtmlLang = { pt: 'pt-BR', en: 'en', es: 'es' } as const;
    const hreflangCodes = ['pt-BR', 'en', 'es', 'x-default'];
    const triggerLabels = {
      pt: 'Trocar idioma (Português)',
      en: 'Change language (English)',
      es: 'Cambiar idioma (Español)',
    } as const;

    for (const pageLang of locales) {
      const html = readFileSync(resolve(distDir, pageLang, 'index.html'), 'utf8');
      expect(html).toContain(`<html lang="${expectedHtmlLang[pageLang]}"`);
      for (const code of hreflangCodes) expect(html).toContain(`hreflang="${code}"`);

      const selectors = [...html.matchAll(/<details\b([^>]*)data-language-picker[^>]*>([\s\S]*?)<\/details>/g)];
      expect(selectors).toHaveLength(2);

      const visibleOptions = selectors.flatMap(([, , content]) => [...content.matchAll(/<a\b([^>]*)data-language-option="([^"]+)"([^>]*)>([\s\S]*?)<\/a>/g)]);
      expect(visibleOptions).toHaveLength(6);

      for (const [, before, code, after, content] of visibleOptions) {
        const attributes = `${before}data-language-option="${code}"${after}`;
        const text = content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
        expect(text).toContain(code.toUpperCase());
        expect(text).toContain(languageNames[pageLang][code as keyof typeof languageNames.pt]);
        if (code === pageLang) expect(text).toContain('✓');
        expect(attributes).toContain(`aria-label="${code.toUpperCase()} ${languageNames[pageLang][code as keyof typeof languageNames.pt]}"`);
        expect(attributes).toContain(`href="/${code}/"`);
        expect(attributes).toContain(`lang="${code === 'pt' ? 'pt-BR' : code}"`);
        expect(attributes.includes('aria-current="page"')).toBe(code === pageLang);
      }

      const triggerLabel = `aria-label="${triggerLabels[pageLang]}"`;
      expect(html.split(triggerLabel).length - 1).toBe(2);
      expect(html).toContain(`aria-label="${ui[pageLang]['header.languageSelect']}"`);
      expect(html).not.toContain('id="lang-selector"');
      expect(html).not.toContain('id="lang-selector-mobile"');
    }
  });
});
