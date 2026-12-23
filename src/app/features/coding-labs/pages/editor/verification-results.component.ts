import { ChangeDetectionStrategy, Component, Input, output, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import type { VerificationDto, LabTestCaseDto } from '../../models/coding-labs.models';
import type { CaseIndex } from './editor-tests.component';
@Component({
  selector: 'ngx-verification-results',
  imports: [JsonPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (verification; as run) {
      <section class="lab__stack" aria-label="Verification results">
        <div class="lab__card lab__panel lab__spread">
          <div class="lab__stack">
            <span class="lab__kicker">Reference solution · {{ language }}</span>
            <h2 role="status">{{ run.passedTests }} of {{ run.totalTests }} tests passed</h2>
          </div>
          <p>
            {{
              run.passed
                ? 'This draft is ready for review.'
                : 'Fix failing tests before publishing.'
            }}
          </p>
          <button class="lab__primary" (click)="run.passed ? preview.emit() : fix.emit()">
            {{ run.passed ? 'Preview as learner' : 'Fix reference solution' }}
          </button>
        </div>
        <div class="lab__grid">
          <section class="lab__card">
            <div class="lab__spread lab__panel">
              <h2>Test results</h2>
              <button class="lab__link" (click)="retry.emit()">Run again</button>
            </div>
            <div class="results__row lab__kicker">
              <span>Test case</span><span>Visibility</span><span>Result</span><span>Time</span>
            </div>
            @for (r of run.results; track $index) {
              <button
                class="results__row"
                (click)="selected.set($index)"
                [attr.aria-pressed]="index() === $index"
              >
                <strong>{{ r.name }}</strong
                ><span>{{ r.suite }}</span
                ><span
                  class="lab__chip"
                  [class.lab__error]="r.status !== 'passed'"
                  [class.lab__success]="r.status === 'passed'"
                  >{{ r.status }}</span
                ><small>{{ r.durationMs }} ms</small>
              </button>
            }
            <p class="lab__panel lab__muted">
              {{ samples.length }} sample · {{ hidden.length }} hidden · {{ run.durationMs }} ms
            </p>
          </section>
          @if (run.results[index()]; as r) {
            <aside class="lab__card lab__stack lab__panel" aria-live="polite">
              <div class="lab__spread">
                <span class="lab__kicker">{{
                  r.suite === 'hidden' ? 'Hidden test · Admin only' : 'Sample test'
                }}</span
                ><strong
                  [class.lab__error]="r.status !== 'passed'"
                  [class.lab__success]="r.status === 'passed'"
                  >{{ r.status }}</strong
                >
              </div>
              <h2>{{ r.name }}</h2>
              <div class="lab__note">
                @if (test(); as t) {
                  <div>
                    <span>Input</span>
                    <pre>{{ t.input | json }}</pre>
                  </div>
                }
                <div>
                  <span>Expected</span>
                  <pre>{{
                    (r.expected === undefined ? test()?.expected : r.expected) | json
                  }}</pre>
                </div>
                <div>
                  <span>Actual</span>
                  <pre [class.lab__error]="r.status !== 'passed'">{{
                    r.actual === undefined ? 'No return value' : (r.actual | json)
                  }}</pre>
                </div>
              </div>
              <p>
                {{
                  r.message ||
                    (r.status === 'passed'
                      ? 'The return value matches the expected result.'
                      : 'Compare the output with the expected result and check your solution.')
                }}
              </p>
              <div class="lab__spread lab__footer">
                <button class="lab__link" (click)="open.emit(position())">
                  Open test case →</button
                ><button class="lab__link" (click)="fix.emit()">
                  View reference solution →
                </button>
              </div>
            </aside>
          }
        </div>
      </section>
    }
  `,
  styles: [
    `
      .lab__grid {
        --left: 1.16fr;
        align-items: stretch;
      }
      .results__row {
        display: grid;
        align-items: center;
        grid-template-columns: 2fr 1fr 1fr 0.72fr;
        gap: 12px;
        padding: 20px var(--gap);
        width: 100%;
        text-align: left;
        border-bottom: var(--rule);
        text-transform: capitalize;
      }
      .results__row.lab__kicker,
      .results__row[aria-pressed='true'],
      .results__row:hover {
        background: var(--soft);
      }
      .results__row[aria-pressed='true'] {
        box-shadow: inset 4px 0 var(--link);
      }
      .results__row .lab__chip {
        justify-self: start;
      }
      .lab__note > div {
        display: grid;
        grid-template-columns: 32% 1fr;
        padding: 16px 0;
        gap: 12px;
      }
      .lab__note > div + div {
        border-top: var(--rule);
      }
      @media (max-width: 600px) {
        .results__row {
          grid-template-columns: 1fr auto;
          font-size: 14px;
          padding: 12px;
        }
        .results__row.lab__kicker {
          display: none;
        }
      }
    `,
  ],
})
export class VerificationResultsComponent {
  @Input() verification: VerificationDto | null = null;
  @Input() samples: LabTestCaseDto[] = [];
  @Input() hidden: LabTestCaseDto[] = [];
  @Input() language = '';
  readonly selected = signal<number | null>(null);
  readonly open = output<CaseIndex>();
  readonly retry = output<void>();
  readonly fix = output<void>();
  readonly preview = output<void>();
  index() {
    return (
      this.selected() ??
      Math.max(0, this.verification?.results.findIndex((r) => r.status !== 'passed') ?? 0)
    );
  }
  position(): CaseIndex {
    const results = this.verification?.results ?? [],
      i = this.index(),
      suite = results[i].suite;
    return { suite, index: results.slice(0, i).filter((r) => r.suite === suite).length };
  }
  test(): LabTestCaseDto | undefined {
    const { suite, index } = this.position();
    return (suite === 'sample' ? this.samples : this.hidden)[index];
  }
}
