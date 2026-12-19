import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NotFoundComponent } from './not-found.component';

describe('NotFoundComponent', () => {
  const setup = () => {
    TestBed.configureTestingModule({
      imports: [NotFoundComponent],
      providers: [provideRouter([])],
    });
    const document = TestBed.inject(DOCUMENT);
    // Other specs (the page) leave a canonical link in the head; the component removes the first one.
    document.head.querySelectorAll('link[rel="canonical"]').forEach((link) => link.remove());
    const canonical = document.createElement('link');
    canonical.rel = 'canonical';
    canonical.href = 'https://example.com/';
    document.head.appendChild(canonical);

    const fixture = TestBed.createComponent(NotFoundComponent);
    fixture.detectChanges();
    return { fixture, document, canonical };
  };

  it('says the page does not exist in both languages and links home', () => {
    const { fixture } = setup();
    const root = fixture.nativeElement as HTMLElement;

    expect(root.textContent).toContain('This page does not exist.');
    expect(root.querySelector('[lang="it"]')?.textContent).toContain('Pagina non trovata');
    expect(root.querySelector('a')?.getAttribute('href')).toBe('/');
  });

  it('keeps itself out of search results and drops the canonical link', () => {
    const { document, canonical } = setup();

    expect(document.title).toBe('Page not found | Pagina non trovata');
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex',
    );
    expect(document.head.contains(canonical)).toBeFalse();
  });
});
