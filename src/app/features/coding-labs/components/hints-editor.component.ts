import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  forwardRef,
  inject,
} from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'ngx-hints-editor',
  standalone: true,
  imports: [FormsModule, MatButtonModule, MatIconModule],
  template: `
    <div class="hints-editor__hints">
      <div class="lab__spread">
        <h2>Progressive hints</h2>
        <button class="lab__link" type="button" (click)="addHint()" [disabled]="disabled">
          <mat-icon>add</mat-icon>Add hint
        </button>
      </div>
      <p class="lab__muted">Learners can reveal these one at a time.</p>
      @for (hint of hints; track $index) {
        <div class="hints-editor__row">
          <label class="hints-editor__field">
            <span class="lab__kicker">{{ ($index + 1).toString().padStart(2, '0') }}</span>
            <input
              [attr.aria-label]="'Hint ' + ($index + 1)"
              [ngModel]="hint"
              (ngModelChange)="updateHint($index, $event)"
              [disabled]="disabled"
            />
          </label>
          <button
            mat-icon-button
            type="button"
            (click)="move($index, -1)"
            [attr.aria-label]="'Move hint ' + ($index + 1) + ' up'"
            [disabled]="disabled || $index === 0"
          >
            <mat-icon>arrow_upward</mat-icon>
          </button>
          <button
            mat-icon-button
            type="button"
            (click)="move($index, 1)"
            [attr.aria-label]="'Move hint ' + ($index + 1) + ' down'"
            [disabled]="disabled || $index === hints.length - 1"
          >
            <mat-icon>arrow_downward</mat-icon>
          </button>
          <button
            mat-icon-button
            type="button"
            (click)="removeHint($index)"
            [attr.aria-label]="'Remove hint ' + ($index + 1)"
            [disabled]="disabled"
          >
            <mat-icon>close</mat-icon>
          </button>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .hints-editor__hints {
        display: grid;
        gap: 8px;
      }
      .hints-editor__row {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto auto auto;
        padding: 10px 12px;
        border: var(--rule);
        border-radius: var(--ngx-radius);
        gap: 8px;
        align-items: center;
      }
      @media (max-width: 600px) {
        .hints-editor__row {
          grid-template-columns: repeat(3, auto);
          justify-content: start;
        }
        .hints-editor__field {
          grid-column: 1 / -1;
        }
      }
      .hints-editor__field {
        display: flex;
        align-items: center;
        gap: 14px;
        min-width: 0;
      }
      input {
        flex: 1;
        min-width: 0;
        color: var(--ink);
        background: transparent;
        border: none;
        font: inherit;
        padding-block: 8px;
      }
    `,
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => HintsEditorComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HintsEditorComponent implements ControlValueAccessor {
  hints: string[] = [];
  private readonly cdr = inject(ChangeDetectorRef);
  disabled = false;

  private onChange: (value: string[]) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string[] | null): void {
    this.hints = value?.slice() ?? [];
  }

  registerOnChange(fn: (value: string[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.cdr.markForCheck();
  }

  addHint(): void {
    this.hints = [...this.hints, ''];
    this.emit();
  }

  removeHint(index: number): void {
    this.hints = this.hints.filter((_, i) => i !== index);
    this.emit();
  }

  updateHint(index: number, value: string): void {
    this.hints = this.hints.map((hint, i) => (i === index ? value : hint));
    this.emit();
  }

  move(index: number, direction: -1 | 1): void {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= this.hints.length) return;

    const next = this.hints.slice();
    const current = next[index];
    next[index] = next[nextIndex];
    next[nextIndex] = current;
    this.hints = next;
    this.emit();
  }

  private emit(): void {
    this.onChange(this.hints.map((hint) => hint.trim()).filter(Boolean));
    this.onTouched();
  }
}
