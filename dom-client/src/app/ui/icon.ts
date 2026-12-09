import { Component, input } from '@angular/core';

export type IconSize = 'sm' | 'md' | 'lg';

/**
 * A Material Symbols Sharp icon, named as on fonts.google.com/icons
 * (`<app-icon name="close" />`). The classes are defined in
 * src/styles/controls.css.
 *
 * Icons are decorative: the host is hidden from screen readers, because the
 * ligature name would otherwise be read out. Give the surrounding control the
 * accessible name, such as an aria-label on an icon-only button.
 */
@Component({
  selector: 'app-icon',
  template: '{{ name() }}',
  host: {
    class: 'icon',
    'aria-hidden': 'true',
    '[class.icon-sm]': 'size() === "sm"',
    '[class.icon-lg]': 'size() === "lg"',
  },
})
export class Icon {
  readonly name = input.required<string>();
  readonly size = input<IconSize>('md');
}
