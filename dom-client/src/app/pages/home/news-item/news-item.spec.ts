import { TestBed } from '@angular/core/testing';
import { NewsItem } from './news-item';

describe('NewsItem', () => {
  it('shows the date written out, the title and each paragraph', async () => {
    const fixture = TestBed.createComponent(NewsItem);
    fixture.componentRef.setInput('entry', {
      date: '2026-04-05',
      title: 'Title',
      body: ['First.', 'Second.'],
    });
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const time = element.querySelector('time');
    expect(time?.textContent).toBe('5 April 2026');
    expect(time?.getAttribute('datetime')).toBe('2026-04-05');
    expect(element.querySelector('h3')?.textContent).toBe('Title');
    expect([...element.querySelectorAll('p')].map((p) => p.textContent)).toEqual([
      'First.',
      'Second.',
    ]);
  });
});
