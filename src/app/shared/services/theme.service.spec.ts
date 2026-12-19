import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { ThemeConstant } from '@open-profiler/constants/theme.constant';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;
  let root: HTMLElement;
  let document: Document;
  let transition: PropertyDescriptor | undefined;
  let labels: HTMLElement[] = [];

  const toggle = (checked: boolean): HTMLInputElement => {
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = checked;
    const label = document.createElement('label');
    label.appendChild(input);
    document.body.appendChild(label);
    labels.push(label);
    return input;
  };

  beforeEach(() => {
    localStorage.removeItem(ThemeConstant.THEME);
    service = TestBed.inject(ThemeService);
    document = TestBed.inject(DOCUMENT);
    root = document.documentElement;

    // Without view transitions the theme changes straight away, which is what these tests check.
    transition = Object.getOwnPropertyDescriptor(document, 'startViewTransition');
    Object.defineProperty(document, 'startViewTransition', {
      value: undefined,
      configurable: true,
    });
  });

  afterEach(() => {
    if (transition) Object.defineProperty(document, 'startViewTransition', transition);
    else delete (document as unknown as Record<string, unknown>)['startViewTransition'];

    localStorage.removeItem(ThemeConstant.THEME);
    root.classList.remove(ThemeConstant.DARK, ThemeConstant.NO_MOTION);
    root.removeAttribute('style');
    labels.forEach((label) => label.remove());
    labels = [];
  });

  it('opens in light mode and remembers it', () => {
    service.init({});

    expect(service.isDarkMode()).toBeFalse();
    expect(localStorage.getItem(ThemeConstant.THEME)).toBe(ThemeConstant.LIGHT);
  });

  it('restores a stored dark theme', () => {
    localStorage.setItem(ThemeConstant.THEME, ThemeConstant.DARK);
    service.init({});

    expect(service.isDarkMode()).toBeTrue();
    expect(root.classList.contains(ThemeConstant.DARK)).toBeTrue();
  });

  it('applies the colors and the motion setting from the config', () => {
    service.init({ animations: false, color: { primary: '#123456' } });

    expect(root.style.getPropertyValue('--primary')).toBe('#123456');
    expect(root.classList.contains(ThemeConstant.NO_MOTION)).toBeTrue();
  });

  it('switches theme and stores the choice when the toggle flips', () => {
    service.init({});
    service.toggle(toggle(true));

    expect(service.isDarkMode()).toBeTrue();
    expect(localStorage.getItem(ThemeConstant.THEME)).toBe(ThemeConstant.DARK);

    service.toggle(toggle(false));
    expect(service.isDarkMode()).toBeFalse();
  });
});
