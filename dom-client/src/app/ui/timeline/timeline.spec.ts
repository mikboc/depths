import { TestBed } from '@angular/core/testing';
import { Timeline } from './timeline';

describe('Timeline', () => {
  const render = async (headingLevel: 2 | 3) => {
    const fixture = TestBed.createComponent(Timeline);
    fixture.componentRef.setInput('headingLevel', headingLevel);
    fixture.componentRef.setInput('entries', [
      { date: '2026-04-05', title: 'Newer', body: ['First.', 'Second.'] },
      { date: '2026-01-02', title: 'Older', body: [] },
    ]);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    return (selector: string) =>
      [...element.querySelectorAll(selector)].map((match) => match.textContent);
  };

  it('shows each entry in order, with its date written out', async () => {
    const texts = await render(3);
    expect(texts('li time')).toEqual(['5 April 2026', '2 January 2026']);
    expect(texts('li h3')).toEqual(['Newer', 'Older']);
    expect(texts('li:first-child p')).toEqual(['First.', 'Second.']);
  });

  it('sets the heading level of the titles', async () => {
    const texts = await render(2);
    expect(texts('li h2')).toEqual(['Newer', 'Older']);
    expect(texts('li h3')).toEqual([]);
  });
});
