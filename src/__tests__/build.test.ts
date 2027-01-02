import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'fs';
import { resolve } from 'path';
import cvData from '../../data/cv.json';

const distDir = resolve(__dirname, '../../dist');
const hasBuild = existsSync(resolve(distDir, 'index.html'));
const decodeHtml = (html: string) => html
  .replace(/&amp;/g, '&')
  .replace(/&#39;|&#x27;/g, "'")
  .replace(/&quot;/g, '"');

describe('build output validation', () => {
  it.skipIf(!hasBuild)('generates /pt/index.html', () => {
    expect(existsSync(resolve(distDir, 'pt/index.html'))).toBe(true);
  });

  it.skipIf(!hasBuild)('generates /en/index.html', () => {
    expect(existsSync(resolve(distDir, 'en/index.html'))).toBe(true);
  });

  it.skipIf(!hasBuild)('generates /es/index.html', () => {
    expect(existsSync(resolve(distDir, 'es/index.html'))).toBe(true);
  });

  it.skipIf(!hasBuild)('PT page has lang="pt-BR"', () => {
    const html = readFileSync(resolve(distDir, 'pt/index.html'), 'utf-8');
    expect(html).toContain('lang="pt-BR"');
  });

  it.skipIf(!hasBuild)('EN page has lang="en"', () => {
    const html = readFileSync(resolve(distDir, 'en/index.html'), 'utf-8');
    expect(html).toContain('lang="en"');
  });

  it.skipIf(!hasBuild)('ES page has lang="es"', () => {
    const html = readFileSync(resolve(distDir, 'es/index.html'), 'utf-8');
    expect(html).toContain('lang="es"');
  });

  it.skipIf(!hasBuild)('pages contain Open Graph meta tags', () => {
    const html = readFileSync(resolve(distDir, 'pt/index.html'), 'utf-8');
    expect(html).toContain('og:title');
    expect(html).toContain('og:description');
    expect(html).toContain('og:image');
  });

  it.skipIf(!hasBuild)('pages contain hreflang tags', () => {
    const html = readFileSync(resolve(distDir, 'pt/index.html'), 'utf-8');
    expect(html).toContain('hreflang="pt-BR"');
    expect(html).toContain('hreflang="en"');
    expect(html).toContain('hreflang="es"');
  });

  it.skipIf(!hasBuild)('sitemap was generated', () => {
    expect(existsSync(resolve(distDir, 'sitemap-index.xml'))).toBe(true);
  });

  it.skipIf(!hasBuild)('renders CV education and projects from JSON on all locale routes', () => {
    const unsupportedCredential = ['CC', 'NA'].join('');
    for (const lang of ['pt', 'en', 'es']) {
      const html = decodeHtml(readFileSync(resolve(distDir, lang, 'index.html'), 'utf-8'));
      expect(html).not.toContain(unsupportedCredential);
      const senai = cvData.education.find(entry => entry.institution === 'SENAI' && entry.degree.pt === 'Operador de Computador');
      expect(html).toContain(senai?.degree[lang as 'pt' | 'en' | 'es']);
      const ifc = cvData.education.find(entry => entry.institution === 'Instituto Federal Catarinense');
      expect(html).toContain(ifc?.degree[lang as 'pt' | 'en' | 'es']);
      expect(html).toContain(({ pt: 'Conclusão: dezembro de 2026', en: 'Completion: December 2026', es: 'Conclusión: diciembre de 2026' } as const)[lang as 'pt' | 'en' | 'es']);
      expect(html).not.toContain('AWS Academy Cloud Architecting');
      expect(html).toContain('AWS Academy Graduate – Cloud Foundations');
      expect(html).not.toContain('cv:role-change');
      expect(html).not.toContain('id="role-selector"');
      expect(html).toContain(({
        pt: 'Técnicas computacionais no ensino de matemática: revisão sistemática e especificação de um protótipo de apoio à interpretação docente',
        en: 'Computational Techniques in Mathematics Education: Systematic Review and Specification of a Prototype to Support Teacher Interpretation',
        es: 'Técnicas computacionales en la enseñanza de matemáticas: revisión sistemática y especificación de un prototipo de apoyo a la interpretación docente',
      } as const)[lang as 'pt' | 'en' | 'es']);
      for (const tag of [
        'Machine Learning',
        'Learning Analytics',
        'PRISMA 2020',
        'MMAT 2018',
        'XAI',
        'BNCC (referência)',
        'Python',
        'Pandas',
        'Requests',
        'scikit-learn',
        'SQLite',
      ]) {
        expect(html).toContain(tag);
      }
      for (const project of cvData.projects.filter(entry => [
        'Técnicas computacionais no ensino de matemática: revisão sistemática e especificação de um protótipo de apoio à interpretação docente',
        'Infraestrutura de comunicação industrial: implantação e integração de redes e protocolos para automação de processos',
        'Plataforma de Decisão Compartilhada Humano-Máquina para Processos Industriais',
      ].includes(entry.name))) {
        expect(html).toContain(project.nameByLanguage?.[lang as 'pt' | 'en' | 'es'] ?? project.name);
      }
    }
  });

  it.skipIf(!hasBuild)('renders OPTIMIZR and CPEL in Experience without exposing an empty or remote location', () => {
    for (const lang of ['pt', 'en', 'es']) {
      const html = decodeHtml(readFileSync(resolve(distDir, lang, 'index.html'), 'utf-8'));
      expect(html).toContain('OPTIMIZR');
      expect(html).toContain('CPEL');
      expect(html).not.toMatch(/\b(?:Remoto|Remote)\b/);
    }
  });

  it.skipIf(!hasBuild)('renders the complete employment history and Elipse course in every locale', () => {
    for (const lang of ['pt', 'en', 'es'] as const) {
      const html = decodeHtml(readFileSync(resolve(distDir, lang, 'index.html'), 'utf-8'));
      for (const company of ['CPEL', 'CMAQ', 'Infopasa (TBC Network EIRELI)']) {
        const experience = cvData.experience.find(entry => entry.company === company)!;
        expect(html).toContain(company);
        for (const bullet of experience.bullets) expect(html).toContain(bullet[lang]);
      }
      const course = cvData.certifications.find(entry => entry.type === 'course-completion')!;
      expect(html).toContain(course.name[lang]);
      expect(html).toContain('Elipse Software');
      expect(html).toContain(({ pt: 'Conclusão de curso', en: 'Course completion', es: 'Finalización de curso' } as const)[lang]);
    }
  });

  it.skipIf(!hasBuild)('separates About overview from responsive education and certification grids', () => {
    const html = readFileSync(resolve(distDir, 'pt/index.html'), 'utf-8');
    const overviewStart = html.indexOf('data-about-overview');
    const learningStart = html.indexOf('data-about-learning');
    expect(overviewStart).toBeGreaterThan(-1);
    expect(learningStart).toBeGreaterThan(overviewStart);

    const overview = html.slice(overviewStart, learningStart);
    expect(overview).toContain('id="about-summary"');
    expect(overview).not.toContain('data-education-grid');
    expect(overview).not.toContain('data-certifications-grid');
    const aboutEnd = html.indexOf('id="experience"') > -1 ? html.indexOf('id="experience"') : html.indexOf('id="services"');
    const about = html.slice(overviewStart, aboutEnd);
    const educationGridStart = about.indexOf('data-education-grid');
    const certificationGridStart = about.indexOf('data-certifications-grid');
    expect(educationGridStart).toBeGreaterThan(-1);
    expect(educationGridStart).toBeLessThan(certificationGridStart);
    expect(about.indexOf('Formação')).toBeLessThan(about.indexOf('Certificações'));

    expect(about).toContain('xl:grid-cols-[3fr_2fr]');
    const educationGrid = about.slice(educationGridStart, about.indexOf('>', educationGridStart));
    const certificationGrid = about.slice(certificationGridStart, about.indexOf('>', certificationGridStart));
    for (const grid of [educationGrid, certificationGrid]) {
      expect(grid).toContain('grid-cols-1');
      expect(grid).toContain('md:grid-cols-2');
      expect(grid).toContain('xl:grid-cols-3');
    }
    expect(about).toContain('bg-bg-page');
    expect(about).not.toContain('bg-white');

    const astroAssets = resolve(distDir, '_astro');
    const css = readdirSync(astroAssets)
      .filter(file => file.endsWith('.css'))
      .map(file => readFileSync(resolve(astroAssets, file), 'utf-8'))
      .join('\n');
    expect(css).toContain('.dark');
    expect(css).toContain('--color-bg-page:#0f172a');
    expect(css).toContain('@media (width>=48rem)');
    expect(css).toContain('@media (width>=80rem)');
    expect(css).toMatch(/\.md\\:grid-cols-2\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}/);
    expect(css).toMatch(/\.xl\\:grid-cols-3\{grid-template-columns:repeat\(3,minmax\(0,1fr\)\)\}/);
    expect(css).toMatch(/\.xl\\:grid-cols-\\\[3fr_2fr\\\]\{grid-template-columns:3fr 2fr\}/);
  });

  it.skipIf(!hasBuild)('renders grouped Alura cards and education without certification status', () => {
    const expectedHeadings = {
      pt: ['Formação', 'Certificações'],
      en: ['Education', 'Certifications'],
      es: ['Formación', 'Certificaciones'],
    } as const;
    const combinedHeadings = ['Educação & Certs', 'Education & Certs', 'Educación y Certs'];
    const pendingLabels = { pt: 'Em curso', en: 'In progress', es: 'En curso' } as const;

    for (const lang of ['pt', 'en', 'es'] as const) {
      const html = decodeHtml(readFileSync(resolve(distDir, lang, 'index.html'), 'utf-8'));
      const learningStart = html.indexOf('data-about-learning');
      const sectionEnd = html.indexOf('id="experience"') > -1 ? html.indexOf('id="experience"') : html.indexOf('id="services"');
      const learning = html.slice(learningStart, sectionEnd);
      const educationStart = learning.indexOf('data-education-grid');
      const certificationsStart = learning.indexOf('data-certifications-grid');
      const education = learning.slice(educationStart, certificationsStart);
      const certifications = learning.slice(certificationsStart);
      expect(learning.indexOf(expectedHeadings[lang][0])).toBeLessThan(learning.indexOf(expectedHeadings[lang][1]));
      for (const heading of combinedHeadings) expect(learning).not.toContain(heading);
      expect(html).not.toMatch(/Não informado|Not specified|No especificado|NÃ/);
      expect(education).not.toContain(pendingLabels[lang]);
      expect(certifications).not.toContain('AWS Academy Cloud Architecting');
      expect(certifications).not.toContain(pendingLabels[lang]);
      expect(education).toContain('data-education-period="2012"');
      expect(education).not.toContain('2012–2012');
      expect(education).toContain('/logos/mater-salvatoris.webp');
    }

    const html = decodeHtml(readFileSync(resolve(distDir, 'pt/index.html'), 'utf-8'));
    const aboutStart = html.indexOf('data-about-learning');
    const aboutEnd = html.indexOf('id="experience"') > -1 ? html.indexOf('id="experience"', aboutStart) : html.indexOf('id="services"', aboutStart);
    const certifications = html.slice(aboutStart, aboutEnd).split('data-certifications-grid')[1];
    expect(certifications).toContain('<details');
    expect(certifications).toContain('<summary');
    expect(certifications).toContain('data-alura-group');
    expect(certifications).toContain('Dados');
    expect(certifications).toContain('198h');
    expect(certifications).toContain('Modelagem de banco');
    expect(certifications).toContain('href="https://cursos.alura.com.br/user/thalesfb/fullCertificate/1ec4275c873ec751eabead5b304ef7f8"');
    expect(certifications).toContain('Latinoware');
    expect(certifications).toContain('/logos/latinoware.webp');
    expect(certifications).toContain('data-alura-block');
    expect(certifications).toContain('Alura · 403h');
    expect((certifications.match(/data-alura-group(?=\s|>)/g) ?? []).length).toBe(9);
    expect(certifications.match(/<span class="block">Latinoware<\/span>/g)).toHaveLength(1);
    const aluraCourses = cvData.certifications
      .filter(certification => certification.provider === 'Alura')
      .flatMap(group => group.courses);
    expect((certifications.match(/data-alura-course/g) ?? []).length).toBe(aluraCourses.length);
    for (const course of aluraCourses) {
      expect(certifications).toContain(course.pt);
      expect(certifications).toContain(`data-course-hours="${course.hours}"`);
      if (course.period) {
        expect(certifications).toContain(`data-course-period="${course.period.start}–${course.period.end}"`);
      }
    }
    const aluraBlock = certifications.slice(certifications.indexOf('data-alura-block'), certifications.indexOf('AWS Academy Graduate – Cloud Foundations'));
    expect(aluraBlock).toContain('Inglês para devs');
    expect(aluraBlock).not.toContain('English for devs');
    expect(aluraBlock.match(/Alura · \d+h/g)).toHaveLength(1);
    expect(certifications.indexOf('AWS Academy Graduate – Cloud Foundations')).toBeLessThan(certifications.indexOf('Latinoware'));
    expect(certifications.indexOf('Latinoware')).toBeLessThan(certifications.indexOf('Techstars Startup Weekend Videira 2025'));
    expect(certifications.indexOf('Techstars Startup Weekend Videira 2025')).toBeLessThan(certifications.indexOf('Red Hat OpenShift Development I'));
    expect(certifications.indexOf('Red Hat OpenShift Development I')).toBeLessThan(certifications.indexOf('Red Hat Enterprise Linux Automation'));
  });


  it.skipIf(!hasBuild)('keeps the Lattes profile only among contact links in every locale', () => {
    for (const lang of ['pt', 'en', 'es']) {
      const html = decodeHtml(readFileSync(resolve(distDir, lang, 'index.html'), 'utf-8'));
      const contactStart = html.indexOf('id="contact"');
      const contactSection = html.slice(contactStart, html.indexOf('</section>', contactStart));
      const footerSection = html.slice(html.indexOf('<footer'));

      expect(contactSection).toContain('href="http://lattes.cnpq.br/9042504768658064"');
      expect(contactSection.match(/aria-label="Currículo Lattes"/g)).toHaveLength(1);
      expect(footerSection).not.toContain('http://lattes.cnpq.br/9042504768658064');
      expect(footerSection).not.toContain('Lattes');
    }
  });

});
