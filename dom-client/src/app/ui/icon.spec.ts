import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Icon } from './icon';

@Component({
  imports: [Icon],
  template: `
    <app-icon id="default" name="close" />
    <app-icon id="small" name="menu" size="sm" />
    <app-icon id="large" name="arrow_forward" size="lg" />
  `,
})
class Host {}

describe('Icon', () => {
  const render = async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return (id: string) =>
      (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(`#${id}`)!;
  };

  it('renders the icon name for the ligature and hides it from screen readers', async () => {
    const icon = (await render())('default');
    expect(icon.textContent).toBe('close');
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect([...icon.classList]).toEqual(['icon']);
  });

  it('applies size classes', async () => {
    const icon = await render();
    expect(icon('small').classList.contains('icon-sm')).toBe(true);
    expect(icon('large').classList.contains('icon-lg')).toBe(true);
  });
});
