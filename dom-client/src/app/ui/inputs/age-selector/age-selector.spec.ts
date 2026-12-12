import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, disabled, form, maxDate, required } from '@angular/forms/signals';
import { AgeSelector } from './age-selector';

@Component({
  imports: [AgeSelector, FormField],
  template: `<app-age-selector label="Date of birth" [formField]="form.birthdate" />`,
})
class Host {
  readonly locked = signal(false);
  readonly model = signal<{ birthdate: Date | null }>({ birthdate: null });
  readonly form = form(this.model, (path) => {
    required(path.birthdate, { message: 'Required.' });
    maxDate(path.birthdate, new Date('2008-01-01'), { message: 'Too young.' });
    disabled(path.birthdate, () => this.locked());
  });
}

describe('AgeSelector', () => {
  const render = async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const input = element.querySelector('input')!;
    return {
      host: fixture.componentInstance,
      element,
      input,
      stable: () => fixture.whenStable(),
      alert: () => element.querySelector('[role="alert"]'),
      /** Leaves the input as the browser would after an edit, then reports it. */
      edit: async (text: string, caret = text.length, inputType = 'insertText') => {
        input.value = text;
        input.setSelectionRange(caret, caret);
        input.dispatchEvent(new InputEvent('input', { inputType }));
        await fixture.whenStable();
      },
      blur: async () => {
        input.dispatchEvent(new Event('blur'));
        await fixture.whenStable();
      },
    };
  };

  it('labels and describes the input', async () => {
    const { element, input } = await render();
    expect(input.labels?.[0].textContent).toBe('Date of birth');
    const hint = element.querySelector(`#${input.getAttribute('aria-describedby')}`);
    expect(hint?.textContent).toBe('DD/MM/YYYY');
    expect(input.getAttribute('aria-required')).toBe('true');
  });

  it('writes a complete date to the form', async () => {
    const { host, input, edit } = await render();
    await edit('31121990');
    expect(input.value).toBe('31/12/1990');
    expect(host.model().birthdate?.toISOString()).toBe('1990-12-31T00:00:00.000Z');
    expect(host.form().valid()).toBe(true);
  });

  it('keeps the text but clears the value when a complete date becomes incomplete', async () => {
    const { host, input, edit } = await render();
    await edit('31/12/1990');
    await edit('31/12/199');
    expect(input.value).toBe('31/12/199');
    expect(host.model().birthdate).toBeNull();
    expect(
      host.form
        .birthdate()
        .errors()
        .map((error) => error.kind),
    ).toContain('birthdateIncomplete');
  });

  it('shows dates set by the form, and clears on reset', async () => {
    const { host, input, stable, edit } = await render();
    host.model.set({ birthdate: new Date('1985-04-03') });
    await stable();
    expect(input.value).toBe('03/04/1985');

    await edit('03/04');
    host.form().reset({ birthdate: null });
    await stable();
    expect(input.value).toBe('');
  });

  it('drops letters even when the masked text stays the same', async () => {
    const { input, edit } = await render();
    await edit('12');
    await edit('12x');
    expect(input.value).toBe('12');
  });

  it('keeps the caret in place when editing inside the date', async () => {
    const { input, edit } = await render();
    await edit('12/03/19');
    await edit('12/403/19', 4);
    expect(input.value).toBe('12/40/319');
    expect(input.selectionStart).toBe(4);
  });

  it('moves the caret across a separator when it is deleted from either side', async () => {
    const { input, edit } = await render();
    await edit('12/3');
    await edit('123', 2, 'deleteContentBackward');
    expect([input.value, input.selectionStart]).toEqual(['12/3', 2]);
    await edit('123', 2, 'deleteContentForward');
    expect([input.value, input.selectionStart]).toEqual(['12/3', 3]);
  });

  it('shows errors only after the player leaves the field', async () => {
    const { host, input, edit, blur, alert } = await render();
    await edit('12/03');
    expect(alert()).toBeNull();
    expect(input.hasAttribute('aria-invalid')).toBe(false);

    await blur();
    expect(host.form.birthdate().touched()).toBe(true);
    expect(alert()?.textContent).toContain('Enter the full date as DD/MM/YYYY.');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toContain(alert()!.id);
  });

  it("shows the form's own errors", async () => {
    const { edit, blur, alert } = await render();
    await blur();
    expect(alert()?.textContent).toContain('Required.');
    await edit('02/01/2008');
    expect(alert()?.textContent).toContain('Too young.');
    await edit('01/01/2008');
    expect(alert()).toBeNull();
  });

  it('follows the disabled state', async () => {
    const { host, input, stable } = await render();
    host.locked.set(true);
    await stable();
    expect(input.disabled).toBe(true);
  });

  it('takes focus from the form', async () => {
    const { host, element, input } = await render();
    document.body.append(element);
    host.form.birthdate().focusBoundControl();
    expect(document.activeElement).toBe(input);
    element.remove();
  });
});
