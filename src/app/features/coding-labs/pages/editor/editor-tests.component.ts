import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  signal,
  output,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { IoTestcaseEditorComponent } from '../../components/io-testcase-editor.component';
import { createDefaultIoTest } from '../../utils/lab-entity.utils';
import type { EditorForm } from './editor-form';
import type { LabTestCaseDto } from '../../models/coding-labs.models';

export type Suite = 'sample' | 'hidden';
export interface CaseIndex {
  suite: Suite;
  index: number;
}
type Issues = { inputJson?: string; expectedJson?: string };
@Component({
  selector: 'ngx-editor-tests',
  imports: [ReactiveFormsModule, IoTestcaseEditorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` @if (legacyCount()) {
      <div class="lab__note" role="alert">
        {{ legacyCount() }} legacy tests need replacing. Convert each unit test to a JSON input
        and expected output before saving. Update both code files to use the same entry
        function.
      </div>
    }
    <div class="lab__grid">
      <aside class="lab__card lab__panel lab__stack">
        <h2>Test cases</h2>
        <label class="lab__field cases__mobile"
          >Test case
          <select class="lab__input" (change)="chooseKey($any($event.target).value)">
            @for (s of suites; track s) {
              @for (c of controls(s); track c) {
                <option [value]="s + $index" [selected]="selected(s, $index)">
                  {{ s }} · {{ c.value.name }}
                </option>
              }
            }
          </select></label
        >
        @for (s of suites; track s) {
          <section class="lab__stack">
            <div class="lab__spread cases__desktop">
              <h3>{{ s === 'sample' ? 'Sample' : 'Hidden' }} tests</h3>
              <span class="lab__chip" [class.lab__warning]="s === 'hidden'">{{
                s === 'sample' ? 'Learner visible' : 'Admin only'
              }}</span>
            </div>
            <div class="cases__desktop">
              @for (c of controls(s); track c; let i = $index) {
                <button
                  class="cases__option"
                  [attr.aria-pressed]="selected(s, i)"
                  (click)="pick(s, i)"
                >
                  <small class="lab__mono">{{ i + 1 }}</small>
                  <strong>{{ c.value.name || 'Untitled test' }}</strong>
                  @if (c.value.kind !== 'io') {
                    <span class="lab__warning">Legacy</span>
                  } @else if (invalid(s, i)) {
                    <span class="lab__error">Invalid</span>
                  } @else {
                    <span>›</span>
                  }
                </button>
              }
            </div>
            <button class="lab__link" [disabled]="disabled" (click)="append(s)">
              ＋ Add {{ s }} test
            </button>
          </section>
        }
        <small class="lab__muted">At least one sample and one hidden test are required.</small>
      </aside>
      <section class="lab__card lab__panel lab__stack">
        @if (!controls('sample').length && !controls('hidden').length) {
          <h2>Add your first test</h2>
          <p>Start with a sample learners can use to understand the problem.</p>
        }
        @for (s of suites; track s) {
          @for (c of controls(s); track c; let i = $index) {
            <div [hidden]="!selected(s, i)">
              @if (c.value.kind === 'io') {
                <ngx-io-testcase-editor
                  [formControl]="c"
                  [entry]="entry"
                  [suite]="s"
                  (move)="transfer(s, i)"
                  (remove)="discard(s, i)"
                  (jsonErrorsChange)="jsonErrors.emit({ suite: s, index: i, errors: $event })"
                />
              } @else {
                <div class="lab__stack">
                  <h2>{{ c.value.name }}</h2>
                  <span class="lab__warning">Legacy unit test · {{ s }}</span>
                  <pre class="lab__note">{{ c.value.testCode }}</pre>
                  @if (replacements.get(c); as draft) {
                    <ngx-io-testcase-editor
                      [formControl]="draft"
                      [entry]="entry"
                      [suite]="s"
                      [replacing]="true"
                      (remove)="replacements.delete(c)"
                      (jsonErrorsChange)="issues.set(c, $event)"
                    />
                    <button
                      class="lab__primary"
                      [disabled]="disabled || !validReplacement(c, draft)"
                      (click)="replace(c, draft)"
                    >
                      Replace test
                    </button>
                  } @else {
                    <button class="lab__outline" [disabled]="disabled" (click)="prepare(c)">
                      Replace with an input/output test</button
                    ><button
                      class="lab__link lab__error"
                      [disabled]="disabled"
                      (click)="discard(s, i)"
                    >
                      Remove legacy test
                    </button>
                  }
                </div>
              }
            </div>
          }
        }
        <footer class="lab__spread lab__footer">
          <small>Verification saves this draft and runs every test.</small
          ><button class="lab__primary" [disabled]="disabled" (click)="verify.emit()">
            Verify solution →
          </button>
        </footer>
      </section>
    </div>`,
  styles: [
    `
      .lab__grid {
        --left: 0.49fr;
        align-items: stretch;
      }
      .lab__note {
        margin-bottom: 20px;
      }
      .cases__option {
        display: grid;
        grid-template-columns: 30px 1fr auto;
        align-items: center;
        gap: 8px;
        text-align: left;
        padding: 17px 12px;
        width: 100%;
        border-left: 4px solid transparent;
      }
      .cases__option:hover,
      .cases__option[aria-pressed='true'] {
        color: var(--link);
        background: var(--soft);
        border-color: var(--link);
      }
      aside section {
        border-top: var(--rule);
        padding-top: 20px;
      }
      .cases__mobile {
        display: none;
      }
      @media (max-width: 940px) {
        .cases__desktop {
          display: none;
        }
        .cases__mobile {
          display: grid;
          width: 100%;
        }
        aside.lab__stack {
          display: flex;
          flex-flow: row wrap;
          align-items: center;
          gap: 10px;
        }
        aside section {
          border: none;
          padding: 0;
        }
      }
    `,
  ],
})
export class EditorTestsComponent {
  @Input() disabled = false;
  @Input({ required: true }) form!: EditorForm;
  @Input() entry = 'solve';
  @Input() sampleErrors: Record<number, string[]> = {};
  @Input() hiddenErrors: Record<number, string[]> = {};
  @Output() readonly add = new EventEmitter<Suite>();
  @Output() readonly remove = new EventEmitter<CaseIndex>();
  @Output() readonly jsonErrors = new EventEmitter<CaseIndex & { errors: Issues }>();
  readonly replacing = output<void>();
  readonly verify = output<void>();
  readonly move = output<CaseIndex>();
  readonly suites = ['sample', 'hidden'] as const;
  readonly focus = signal<CaseIndex>({ suite: 'sample', index: 0 });
  readonly replacements = new WeakMap<
    FormControl<LabTestCaseDto>,
    FormControl<LabTestCaseDto>
  >();
  readonly issues = new WeakMap<FormControl<LabTestCaseDto>, Issues>();
  controls(s: Suite) {
    return this.form.controls[s === 'sample' ? 'sampleTests' : 'hiddenTests'].controls;
  }
  legacyCount() {
    return this.suites.flatMap((s) => this.controls(s)).filter((c) => c.value.kind !== 'io')
      .length;
  }
  invalid(s: Suite, i: number) {
    return (s === 'sample' ? this.sampleErrors : this.hiddenErrors)[i]?.length;
  }
  key() {
    const { suite, index } = this.focus();
    return this.controls(suite)[index]
      ? suite + index
      : this.controls('sample').length
        ? 'sample0'
        : 'hidden0';
  }
  chooseKey(value: string) {
    this.pick(value.startsWith('sample') ? 'sample' : 'hidden', Number(value.slice(6)));
  }
  selected(s: Suite, i: number) {
    return this.key() === s + i;
  }
  pick(suite: Suite, index: number) {
    this.focus.set({ suite, index });
  }
  append(s: Suite) {
    this.add.emit(s);
    this.pick(s, this.controls(s).length - 1);
  }
  discard(s: Suite, i: number) {
    if (!confirm('Remove this test from the draft?')) return;
    this.remove.emit({ suite: s, index: i });
    this.pick(s, Math.max(0, i - 1));
  }
  transfer(suite: Suite, index: number) {
    const target = suite === 'sample' ? 'hidden' : 'sample';
    this.move.emit({ suite, index });
    this.pick(target, this.controls(target).length - 1);
  }
  prepare(c: FormControl<LabTestCaseDto>) {
    this.replacing.emit();
    const value = {
      ...createDefaultIoTest(c.value.name),
      input: undefined,
      expected: undefined,
    };
    this.replacements.set(c, new FormControl<LabTestCaseDto>(value, { nonNullable: true }));
  }
  validReplacement(c: FormControl<LabTestCaseDto>, draft: FormControl<LabTestCaseDto>) {
    const issue = this.issues.get(c);
    return (
      draft.value.input !== undefined &&
      draft.value.expected !== undefined &&
      !issue?.inputJson &&
      !issue?.expectedJson &&
      !!draft.value.name.trim()
    );
  }
  replace(c: FormControl<LabTestCaseDto>, draft: FormControl<LabTestCaseDto>) {
    if (this.validReplacement(c, draft)) {
      c.setValue({ ...draft.value, _id: c.value._id });
      this.replacements.delete(c);
      this.issues.delete(c);
    }
  }
}
