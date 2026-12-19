import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { seoConfigs } from '@open-profiler/config/seo.config';
import { ELocale, LocaleConstant } from '@open-profiler/constants/locale.constant';

/** The part of the JSON-LD graph that the page language changes. */
interface IJsonLdNode {
  '@type'?: string | string[];
  url?: string;
  name?: string;
  description?: string;
  inLanguage?: string;
}

/**
 * Writes the head of the page for its language: title, description, the Open Graph and Twitter
 * tags, `<html lang>`, a canonical link that points at the page itself and `hreflang` links to every
 * language. It runs during prerender, so each static page ships with its own head. Without it the
 * Italian page would inherit the English head from `index.html`, including a canonical address that
 * tells search engines to drop it.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  apply(locale: ELocale): void {
    const seo = seoConfigs[locale];
    const info = LocaleConstant.ALL[locale];
    const url = this.addressOf(locale);

    this.document.documentElement.setAttribute('lang', info.htmlLang);
    this.title.setTitle(seo.title);

    this.meta.updateTag({ name: 'description', content: seo.description });
    this.meta.updateTag({ property: 'og:title', content: seo.title });
    this.meta.updateTag({ property: 'og:description', content: seo.description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:locale', content: info.ogLocale });
    this.meta.updateTag({ name: 'twitter:title', content: seo.title });
    this.meta.updateTag({ name: 'twitter:description', content: seo.description });
    // `index.html` declares this one with `property`, so update it the same way to avoid a twin.
    this.meta.updateTag({ property: 'twitter:url', content: url });

    this.setAlternateLocales(locale);
    this.setCanonical(url);
    this.setAlternateLinks();
    this.patchJsonLd(locale, url);
  }

  /** Absolute address of the page in a language. */
  addressOf(locale: ELocale): string {
    return new URL(LocaleConstant.ALL[locale].path, seoConfigs[LocaleConstant.DEFAULT].url).href;
  }

  /** `og:locale:alternate` for every other language, replacing any left from another render. */
  private setAlternateLocales(current: ELocale): void {
    this.meta.removeTag('property="og:locale:alternate"');
    for (const info of Object.values(LocaleConstant.ALL)) {
      if (info.code !== current) {
        this.meta.addTag({ property: 'og:locale:alternate', content: info.ogLocale });
      }
    }
  }

  private setCanonical(url: string): void {
    this.link('canonical', 'canonical', { href: url });
  }

  /** One `rel="alternate"` per language, and `x-default` for the default one. */
  private setAlternateLinks(): void {
    this.document.head
      .querySelectorAll('link[rel="alternate"][hreflang]')
      .forEach((node) => node.remove());

    for (const info of Object.values(LocaleConstant.ALL)) {
      this.link(`alternate-${info.htmlLang}`, 'alternate', {
        hreflang: info.htmlLang,
        href: this.addressOf(info.code),
      });
    }
    this.link('alternate-x-default', 'alternate', {
      hreflang: 'x-default',
      href: this.addressOf(LocaleConstant.DEFAULT),
    });
  }

  /** Creates or updates a `<link>`; `key` makes the element findable again without duplicates. */
  private link(key: string, rel: string, attributes: Record<string, string>): void {
    const head = this.document.head;
    let element = head.querySelector<HTMLLinkElement>(`link[data-seo="${key}"]`);
    if (!element && rel === 'canonical') {
      element = head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    }
    if (!element) {
      element = this.document.createElement('link');
      head.appendChild(element);
    }
    element.setAttribute('data-seo', key);
    element.setAttribute('rel', rel);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  }

  /**
   * Points the structured data at the page's own address and language. `index.html` carries the
   * default-language graph and is left alone; for the others only the fields that differ are replaced.
   */
  private patchJsonLd(locale: ELocale, url: string): void {
    if (locale === LocaleConstant.DEFAULT) return;

    const script = this.document.head.querySelector('script[type="application/ld+json"]');
    if (!script?.textContent) return;

    const seo = seoConfigs[locale];
    const data = JSON.parse(script.textContent) as { '@graph'?: IJsonLdNode[] };
    for (const node of data['@graph'] ?? []) {
      const types = ([] as string[]).concat(node['@type'] ?? []);
      if (types.includes('ProfilePage')) {
        node.url = url;
        node.name = seo.title;
        node.inLanguage = LocaleConstant.ALL[locale].htmlLang;
      } else if (types.includes('Person')) {
        node.description = seo.description;
      }
    }
    script.textContent = JSON.stringify(data, null, 2);
  }
}
