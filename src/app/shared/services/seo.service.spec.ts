import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { ELocale } from '@open-profiler/constants/locale.constant';
import { SeoService } from './seo.service';

describe('SeoService', () => {
  let service: SeoService;
  let document: Document;
  let jsonLd: HTMLScriptElement;

  const hreflangs = (): Record<string, string> =>
    Object.fromEntries(
      Array.from(
        document.head.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]'),
      ).map((link) => [link.getAttribute('hreflang') ?? '', link.getAttribute('href') ?? '']),
    );
  const content = (selector: string): string | null =>
    document.head.querySelector(selector)?.getAttribute('content') ?? null;

  beforeEach(() => {
    service = TestBed.inject(SeoService);
    document = TestBed.inject(DOCUMENT);

    jsonLd = document.createElement('script');
    jsonLd.type = 'application/ld+json';
    jsonLd.textContent = JSON.stringify({
      '@graph': [
        { '@type': 'ProfilePage', url: 'https://example.com/', name: 'EN', inLanguage: 'en' },
        { '@type': 'Person', description: 'EN description' },
      ],
    });
    document.head.appendChild(jsonLd);
  });

  afterEach(() => {
    jsonLd.remove();
    document.head
      .querySelectorAll(
        'link[data-seo], meta[property="og:locale:alternate"], meta[property="twitter:url"]',
      )
      .forEach((node) => node.remove());
    document.documentElement.removeAttribute('lang');
  });

  it('gives each language its own address', () => {
    expect(service.addressOf(ELocale.En)).toMatch(/^https:\/\/[^/]+\/$/);
    expect(service.addressOf(ELocale.It)).toBe(`${service.addressOf(ELocale.En)}it/`);
  });

  it('writes the Italian head: lang, canonical to itself, Open Graph locale', () => {
    service.apply(ELocale.It);

    expect(document.documentElement.lang).toBe('it');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      service.addressOf(ELocale.It),
    );
    expect(content('meta[property="og:url"]')).toBe(service.addressOf(ELocale.It));
    expect(content('meta[property="og:locale"]')).toBe('it_IT');
    expect(content('meta[property="og:locale:alternate"]')).toBe('en_US');
    expect(document.title).toContain('Software Engineer e Co-Founder');
  });

  it('links every language to the others, with the default as x-default, on every page', () => {
    for (const locale of [ELocale.En, ELocale.It]) {
      service.apply(locale);

      expect(hreflangs()).toEqual({
        en: service.addressOf(ELocale.En),
        it: service.addressOf(ELocale.It),
        'x-default': service.addressOf(ELocale.En),
      });
    }
  });

  it('does not pile up duplicates when applied again', () => {
    service.apply(ELocale.It);
    service.apply(ELocale.It);

    expect(document.head.querySelectorAll('link[rel="alternate"][hreflang]').length).toBe(3);
    expect(document.head.querySelectorAll('link[rel="canonical"]').length).toBe(1);
    expect(document.head.querySelectorAll('meta[property="og:locale:alternate"]').length).toBe(1);
  });

  it('points the structured data of the Italian page at its own address and language', () => {
    service.apply(ELocale.It);
    const graph = JSON.parse(jsonLd.textContent ?? '{}')['@graph'];

    expect(graph[0].url).toBe(service.addressOf(ELocale.It));
    expect(graph[0].inLanguage).toBe('it');
    expect(graph[1].description).toContain('Milano');
  });

  it('leaves the default-language structured data as it is', () => {
    const before = jsonLd.textContent;
    service.apply(ELocale.En);

    expect(jsonLd.textContent).toBe(before);
  });
});
