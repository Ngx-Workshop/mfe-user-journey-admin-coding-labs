import { Component, ChangeDetectionStrategy, inject, Input, signal } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { WorkshopDirectory } from '../state/workshop-directory.store';
@Component({
  selector: 'ngx-workshop-picker',
  imports: [MatAutocompleteModule],
  changeDetection: ChangeDetectionStrategy.Default,
  template: `<label class="lab__field"
      >Workshop
      <input
        class="lab__input"
        [attr.aria-describedby]="optional ? null : 'workshop-help'"
        [placeholder]="optional ? 'All workshops' : 'Search by name or paste an ID'"
        [matAutocomplete]="choices"
        [disabled]="control.disabled"
        [value]="display()"
        (input)="type($any($event.target).value)"
        (blur)="control.markAsTouched()"
        maxlength="200"
      />
      @if (!optional) {
        <small id="workshop-help" class="lab__muted"
          >Search by workshop name or paste its ID.</small
        >
      }
    </label>
    <mat-autocomplete
      #choices="matAutocomplete"
      class="ngx-design-system-overlay"
      [displayWith]="resolve"
      (optionSelected)="choose($event.option.value)"
    >
      @if (optional) {
        <mat-option value="">All workshops</mat-option>
      }
      @for (w of matches(); track w.id) {
        <mat-option [value]="w.id">{{ w.name }} · {{ w.section }}</mat-option>
      }
      @if (query().trim()) {
        <mat-option [value]="query().trim()">Use ID “{{ query().trim() }}”</mat-option>
      }
      @if (!query() && !matches().length) {
        <mat-option disabled>{{
          directory.loading() ? 'Loading workshops…' : 'No match. Paste a workshop ID.'
        }}</mat-option>
      }
    </mat-autocomplete>
    @if (!directory.loading() && !directory.rows().length) {
      <button type="button" class="lab__link" (click)="directory.reload()">
        Retry workshop lookup
      </button>
    }
    @if (control.touched && control.invalid) {
      <small role="alert">Choose a workshop or select “Use ID”.</small>
    } `,
})
export class WorkshopPickerComponent {
  @Input({ required: true }) control!: FormControl<string | null> | FormControl<string>;
  @Input() optional = false;
  readonly directory = inject(WorkshopDirectory);
  readonly query = signal('');
  readonly resolve = (id: string) => this.directory.name(id || '');
  display() {
    return this.query() || this.resolve(this.control.value ?? '');
  }
  matches() {
    const q = this.query().toLowerCase();
    return this.directory
      .rows()
      .filter((w) => [w.id, w.name, w.section].some((s) => s.toLowerCase().includes(q)));
  }
  type(v: string) {
    if (/^[a-f0-9]{24}$/i.test(v.trim())) {
      this.choose(v.trim());
      return;
    }
    this.query.set(v);
    if (this.control.value) this.control.setValue('');
    this.control.markAsDirty();
  }
  reset() {
    this.query.set('');
  }
  choose(id: string) {
    this.control.setValue(id);
    this.control.markAsDirty();
    this.query.set('');
  }
}
