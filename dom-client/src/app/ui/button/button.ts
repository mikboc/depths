import { Directive, booleanAttribute, input } from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'md' | 'lg';

const VARIANTS: readonly ButtonVariant[] = ['primary', 'secondary', 'ghost', 'danger'];

/**
 * Styles a native button or link as a design-system button. The classes it sets
 * are defined in src/styles/controls.css.
 *
 * `<button appButton="primary">` for the one primary action in a view. A bare
 * `appButton` is secondary. Icon-only buttons need an aria-label.
 */
@Directive({
  selector: 'button[appButton], a[appButton]',
  host: {
    class: 'btn',
    '[class.btn-primary]': 'variant() === "primary"',
    '[class.btn-secondary]': 'variant() === "secondary"',
    '[class.btn-ghost]': 'variant() === "ghost"',
    '[class.btn-danger]': 'variant() === "danger"',
    '[class.btn-lg]': 'size() === "lg"',
    '[class.btn-icon]': 'iconOnly()',
  },
})
export class Button {
  readonly variant = input<ButtonVariant, ButtonVariant | ''>('secondary', {
    alias: 'appButton',
    transform: (value) =>
      VARIANTS.includes(value as ButtonVariant) ? (value as ButtonVariant) : 'secondary',
  });
  readonly size = input<ButtonSize>('md');
  readonly iconOnly = input(false, { transform: booleanAttribute });
}
