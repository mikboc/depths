import { Component, ElementRef, computed, input, model, output, viewChild } from '@angular/core';
import { FormValueControl, ValidationError, transformedValue } from '@angular/forms/signals';
import { Icon } from '../../icon/icon';
import {
  BIRTHDATE_FORMAT,
  caretAfter,
  formatBirthdate,
  maskBirthdate,
  parseBirthdate,
} from './birthdate';

let nextId = 0;

/**
 * A masked birthdate input for Signal Forms:
 * `<app-age-selector label="Date of birth" [formField]="form.birthdate" />`.
 *
 * The value is a date at midnight UTC, or null until the text is a complete, real
 * date. Age limits belong to the form that binds it, through `maxDate`.
 */
@Component({
  imports: [Icon],
  selector: 'app-age-selector',
  styles: ':host { display: block; }',
  templateUrl: './age-selector.html',
})
export class AgeSelector implements FormValueControl<Date | null> {
  readonly value = model<Date | null>(null);
  readonly label = input.required<string>();

  // Bound by [formField].
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly touched = input(false);
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly required = input(false);
  readonly touch = output<void>();

  protected readonly id = `age-selector-${nextId++}`;
  protected readonly format = BIRTHDATE_FORMAT;
  protected readonly text = transformedValue(this.value, {
    parse: parseBirthdate,
    format: formatBirthdate,
  });

  /** The message to show, once the player has left the field. */
  protected readonly error = computed(() => {
    // A half-typed date is also a missing value: the parse error says more than `required`.
    const error = this.text.parseErrors()[0] ?? this.errors()[0];
    return this.touched() && error ? error.message || 'Enter a valid date of birth.' : null;
  });

  private readonly control = viewChild.required<ElementRef<HTMLInputElement>>('control');

  focus(options?: FocusOptions): void {
    this.control().nativeElement.focus(options);
  }

  protected mask(event: Event): void {
    const element = event.target as HTMLInputElement;
    const typed = element.value;
    const masked = maskBirthdate(typed);
    const caret = element.selectionStart ?? typed.length;

    if (masked !== typed) {
      // Written here as well as through the binding, which doesn't run when the
      // masked text is unchanged (a letter typed, a separator deleted).
      element.value = masked;
      let position =
        caret === typed.length
          ? masked.length
          : caretAfter(typed.slice(0, caret).replace(/\D/g, '').length);
      // Deleting forwards over a separator only puts it back: step past it.
      if (
        (event as InputEvent).inputType === 'deleteContentForward' &&
        masked === this.text() &&
        masked[position] === '/'
      ) {
        position++;
      }
      element.setSelectionRange(position, position);
    }
    this.text.set(masked);
  }
}
