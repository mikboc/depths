import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AppState } from '../services/app-state';
import { consentGuard } from './consent.guard';

@Component({ template: '' })
class Page {}

describe('consentGuard', () => {
  it('holds the page back until consent, then continues to it', async () => {
    const loadComponent = vi.fn(() => Page);
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'page', canActivate: [consentGuard], loadComponent }])],
    });
    const router = TestBed.inject(Router);

    const navigation = router.navigateByUrl('/page');
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(loadComponent).not.toHaveBeenCalled();
    expect(router.url).toBe('/');

    TestBed.inject(AppState).setConsent(true);
    TestBed.tick();
    expect(await navigation).toBe(true);
    expect(router.url).toBe('/page');
  });
});
