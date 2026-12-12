import { TestBed } from '@angular/core/testing';
import { Changelog } from './changelog';

describe('Changelog', () => {
  it('should list the entries under the page heading', async () => {
    const fixture = TestBed.createComponent(Changelog);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('h1')?.textContent).toBe('Changelog');
    expect(element.querySelectorAll('app-timeline li h2')).toHaveLength(1);
  });
});
