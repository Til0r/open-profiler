import { TestBed } from '@angular/core/testing';
import { IGithubContribution } from '@open-profiler/models/github-contributions.model';
import { ContributionsComponent } from './contributions.component';

const entry = (overrides: Partial<IGithubContribution>): IGithubContribution => ({
  repo: 'angular/angular',
  url: 'https://github.com/angular/angular',
  avatar: './assets/contributions/angular.png',
  description: 'Deliver web apps with confidence',
  stars: 101609,
  language: 'TypeScript',
  mergedPrs: 1,
  prsUrl: 'https://github.com/angular/angular/pulls',
  lastMergedAt: '2026-01-01',
  ...overrides,
});

describe('ContributionsComponent', () => {
  const render = (contributions: IGithubContribution[]): HTMLElement => {
    const fixture = TestBed.createComponent(ContributionsComponent);
    fixture.componentRef.setInput('contributions', contributions);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('shows the repository, its description and a link to the merged pull requests', () => {
    const root = render([entry({ mergedPrs: 3 })]);

    expect(root.querySelector('h3 a')?.getAttribute('href')).toBe(
      'https://github.com/angular/angular',
    );
    expect(root.textContent).toContain('Deliver web apps with confidence');
    expect(root.textContent).toContain('3 merged pull requests');
    expect(root.textContent).toContain('TypeScript · 101,609 stars');
  });

  it('uses the singular for one pull request', () => {
    expect(render([entry({ mergedPrs: 1 })]).textContent).toContain('1 merged pull request');
    expect(render([entry({ mergedPrs: 1 })]).textContent).not.toContain('1 merged pull requests');
  });

  it('leaves out what GitHub does not report', () => {
    const root = render([entry({ description: null, language: null, stars: 0 })]);

    expect(root.querySelectorAll('li p').length).toBe(1);
    expect(root.textContent).not.toContain('stars');
  });

  it('opens links in a new tab and says so to screen readers', () => {
    const links = Array.from(render([entry({})]).querySelectorAll('a'));

    expect(links.length).toBe(2);
    for (const link of links) {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toContain('noopener');
      expect(link.querySelector('.sr-only')?.textContent).toContain('opens in a new tab');
    }
  });

  it("shows the owner's picture, left empty for screen readers because the name says it", () => {
    const image = render([entry({})]).querySelector('img');

    expect(image?.getAttribute('src')).toContain('assets/contributions/angular.png');
    expect(image?.getAttribute('alt')).toBe('');
  });

  it('shows the first letter of the repository when there is no picture', () => {
    const root = render([entry({ avatar: null })]);

    expect(root.querySelector('img')).toBeNull();
    expect(root.querySelector('li > div > span[aria-hidden="true"]')?.textContent?.trim()).toBe(
      'A',
    );
  });
});
