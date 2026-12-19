import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';

/**
 * Shown for any address the site does not have. It is a normal route (`**`), so it gets the same
 * theme, fonts and styles as the page. It is kept out of search results, and it speaks both
 * languages because nothing in the address says which one the visitor wants.
 */
@Component({
  standalone: true,
  selector: 'open-profiler-not-found',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  templateUrl: './not-found.component.html',
})
export class NotFoundComponent implements OnInit {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  ngOnInit(): void {
    this.title.setTitle('Page not found | Pagina non trovata');
    this.meta.updateTag({ name: 'robots', content: 'noindex' });
    // The page is not a copy of the homepage, so it should not claim to be one.
    this.document.head.querySelector('link[rel="canonical"]')?.remove();
  }
}
