import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Button } from './button';

@Component({
  imports: [Button],
  template: `
    <button id="bare" appButton type="button">Bare</button>
    <button id="primary" appButton="primary" type="button">Primary</button>
    <button id="large-ghost" appButton="ghost" size="lg" type="button">Large ghost</button>
    <button id="icon" appButton="danger" iconOnly type="button" aria-label="Close">x</button>
    <a id="link" appButton="primary" href="/somewhere">Link</a>
  `,
})
class Host {}

describe('Button', () => {
  const render = async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return (id: string) =>
      (fixture.nativeElement as HTMLElement).querySelector(`#${id}`)!.classList;
  };

  it('defaults a bare appButton to secondary, medium', async () => {
    const classes = await render();
    expect([...classes('bare')]).toEqual(['btn', 'btn-secondary']);
  });

  it('applies the variant named by appButton', async () => {
    const classes = await render();
    expect(classes('primary').contains('btn-primary')).toBe(true);
    expect(classes('primary').contains('btn-secondary')).toBe(false);
  });

  it('applies size and icon-only classes', async () => {
    const classes = await render();
    expect(classes('large-ghost').contains('btn-ghost')).toBe(true);
    expect(classes('large-ghost').contains('btn-lg')).toBe(true);
    expect(classes('icon').contains('btn-danger')).toBe(true);
    expect(classes('icon').contains('btn-icon')).toBe(true);
  });

  it('styles links too', async () => {
    const classes = await render();
    expect(classes('link').contains('btn-primary')).toBe(true);
  });
});
