import { Location } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { AppState } from './services/app-state';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  function consent(): void {
    TestBed.inject(AppState).setConsent(true);
  }

  async function visit(url: string): Promise<string> {
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
    return TestBed.inject(Location).path();
  }

  it('should render a link for each menu item', () => {
    const links = [...element.querySelectorAll('nav a')].map((a) => [
      a.getAttribute('href'),
      a.textContent.trim(),
    ]);

    expect(links).toEqual([
      ['/p/home', 'News'],
      ['/p/changelog', 'Changelog'],
      ['/p/dom', 'Play DOM'],
    ]);
  });

  it('should cover the site with the age gate until consent', async () => {
    const shell = element.querySelector('.app-shell')!;
    expect(element.querySelector('app-age-gate')).toBeTruthy();
    expect(shell.hasAttribute('inert')).toBe(true);

    consent();
    await fixture.whenStable();
    expect(element.querySelector('app-age-gate')).toBeNull();
    expect(shell.hasAttribute('inert')).toBe(false);
  });

  it('should show the DOM page and mark its link as current', async () => {
    consent();
    expect(await visit('/p/dom')).toBe('/p/dom');
    expect(element.querySelector('main app-dom')).toBeTruthy();

    const current = [...element.querySelectorAll('nav [aria-current="page"]')];
    expect(current.map((a) => a.getAttribute('href'))).toEqual(['/p/dom']);
  });

  it('should show the changelog only after consent', async () => {
    const navigation = visit('/p/changelog');
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(element.querySelector('app-changelog')).toBeNull();

    consent();
    TestBed.tick();
    expect(await navigation).toBe('/p/changelog');
    expect(element.querySelector('main app-changelog')).toBeTruthy();
  });

  it.each(['/', '/p', '/unknown', '/p/unknown'])('should send %s to the home page', async (url) => {
    expect(await visit(url)).toBe('/p/home');
    expect(element.querySelector('main app-home')).toBeTruthy();
  });
});
