import { ComparatorEditorComponent } from './comparator-editor.component';
import { JsonValueEditorComponent } from './json-value-editor.component';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  Output,
  forwardRef,
  inject,
} from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LabTestCaseDto } from '../models/coding-labs.models';
import { formatJson, normalizeComparator, tryParseJson } from '../utils/coding-labs-form.utils';

interface IoTestcaseJsonError {
  inputJson?: string;
  expectedJson?: string;
}

@Component({
  selector: 'ngx-io-testcase-editor',
  standalone: true,
  imports: [FormsModule, ComparatorEditorComponent, JsonValueEditorComponent],
  template: `<section class="lab__stack">
    <div class="lab__spread">
      <div class="lab__row">
        <h2>{{ value.name || 'Untitled test' }}</h2>
        <span class="lab__chip" [class.lab__warning]="suite === 'hidden'">{{
          suite === 'hidden' ? 'Hidden' : 'Sample'
        }}</span>
      </div>
      <button
        type="button"
        class="lab__link lab__error"
        (click)="remove.emit()"
        [disabled]="disabled"
      >
        {{ replacing ? 'Cancel replacement' : 'Remove test' }}
      </button>
    </div>
    <div class="lab__pair">
      <label class="lab__field"
        >Test name<input
          class="lab__input"
          [ngModel]="value.name"
          (ngModelChange)="onNameChange($event)"
          [disabled]="disabled"
          required
      /></label>
      <label class="lab__field"
        >Visibility<select
          class="lab__input"
          [value]="suite"
          [disabled]="
            disabled || replacing || !!jsonErrors.inputJson || !!jsonErrors.expectedJson
          "
          (change)="move.emit()"
        >
          <option value="sample">Sample · Learner visible</option>
          <option value="hidden">Hidden · Admin only</option>
        </select></label
      >
    </div>
    <div class="lab__pair">
      <ngx-json-value-editor
        label="Input"
        [value]="inputJson"
        [disabled]="disabled"
        [error]="jsonErrors.inputJson"
        (valueChange)="onInputJsonChange($event)"
      />
      <ngx-json-value-editor
        label="Expected output"
        [value]="expectedJson"
        [disabled]="disabled"
        [error]="jsonErrors.expectedJson"
        (valueChange)="onExpectedJsonChange($event)"
      />
    </div>
    <p class="lab__muted">
      The runner calls {{ entry }}(input) with one JSON value. Use an object for multiple
      arguments.
    </p>
    <div class="lab__pair">
      <ngx-comparator-editor
        [comparator]="comparator"
        [disabled]="disabled"
        (change)="updateComparator($event.key, $event.value)"
      />
      <small class="lab__muted"
        >Use strict equality for primitive values and deep equality for arrays and
        objects.</small
      >
    </div>
  </section>`,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => IoTestcaseEditorComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IoTestcaseEditorComponent implements ControlValueAccessor {
  @Input() entry = 'solve';
  @Input() suite: 'sample' | 'hidden' = 'sample';
  @Input() replacing = false;
  @Output() readonly move = new EventEmitter<void>();
  @Output() readonly remove = new EventEmitter<void>();
  @Output() readonly jsonErrorsChange = new EventEmitter<IoTestcaseJsonError>();

  value: LabTestCaseDto = {
    kind: 'io',
    name: 'sample',
    input: {},
    expected: {},
    comparator: {
      kind: 'deepEqual',
      normalizeWhitespace: false,
      ignoreCase: false,
    },
  };

  inputJson = '{}';
  expectedJson = '{}';
  private readonly cdr = inject(ChangeDetectorRef);
  disabled = false;
  jsonErrors: IoTestcaseJsonError = {};

  get comparator() {
    return normalizeComparator(this.value.comparator);
  }

  private onChange: (value: LabTestCaseDto) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: LabTestCaseDto | null): void {
    this.value = {
      _id: value?._id,
      kind: 'io',
      name: value?.name ?? 'sample',
      input: value?.input,
      expected: value?.expected,
      comparator: normalizeComparator(value?.comparator),
      framework: value?.framework,
      testCode: value?.testCode,
    };
    this.inputJson = formatJson(this.value.input);
    this.expectedJson = formatJson(this.value.expected);
    this.validateJson(false);
  }

  registerOnChange(fn: (value: LabTestCaseDto) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.cdr.markForCheck();
  }

  onNameChange(name: string): void {
    this.update('name', name);
  }

  onInputJsonChange(value: string): void {
    this.inputJson = value;
    this.validateJson(true);
  }

  onExpectedJsonChange(value: string): void {
    this.expectedJson = value;
    this.validateJson(true);
  }

  updateComparator(key: keyof NonNullable<LabTestCaseDto['comparator']>, value: unknown): void {
    const comparator = {
      ...this.comparator,
      [key]: value,
    };
    this.update('comparator', comparator);
  }

  update<K extends keyof LabTestCaseDto>(key: K, value: LabTestCaseDto[K]): void {
    this.value = {
      ...this.value,
      [key]: value,
      kind: 'io',
    };
    this.emit();
  }

  private validateJson(emit = true): void {
    const inputParsed = tryParseJson(this.inputJson);
    const expectedParsed = tryParseJson(this.expectedJson);

    this.jsonErrors = {
      inputJson: inputParsed.ok
        ? undefined
        : 'Enter valid JSON: an object, array, string, number, boolean or null',
      expectedJson: expectedParsed.ok ? undefined : 'Enter a valid JSON expected result',
    };

    this.jsonErrorsChange.emit(this.jsonErrors);

    if (inputParsed.ok) {
      this.value = { ...this.value, input: inputParsed.parsed };
    }

    if (expectedParsed.ok) {
      this.value = {
        ...this.value,
        expected: expectedParsed.parsed,
      };
    }

    if (emit) {
      this.emit();
    }
  }

  private emit(): void {
    this.onChange({ ...this.value, kind: 'io' });
    this.onTouched();
  }
}
