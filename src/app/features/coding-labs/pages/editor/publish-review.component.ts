import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import type { EditorForm } from './editor-form';
export type StudioTab =
  | 'problem'
  | 'starter'
  | 'solution'
  | 'tests'
  | 'results'
  | 'preview'
  | 'review';
export interface Check {
  label: string;
  ready: boolean;
  tab: StudioTab;
}
@Component({
  selector: 'ngx-publish-checks',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<section class="lab__card lab__panel lab__stack">
    <div class="lab__spread">
      <h2>Publish checks</h2>
      <span class="lab__chip">{{ count() }} of {{ checks().length }} ready</span>
    </div>
    @for (check of checks(); track check.tab) {
      <button class="lab__spread" [disabled]="busy()" (click)="go.emit(check.tab)">
        <span
          ><strong [class.lab__success]="check.ready" [class.lab__warning]="!check.ready">{{
            check.ready ? '✓' : '○'
          }}</strong
          >　{{ check.label }}</span
        >
        <span class="lab__link"
          >{{ check.ready ? 'View' : check.tab === 'results' ? 'Verify' : 'Fix' }} →</span
        >
      </button>
    }
  </section>`,
  styles: [
    `
      button {
        text-align: left;
      }
    `,
  ],
})
export class PublishChecksComponent {
  readonly checks = input.required<Check[]>();
  readonly busy = input(false);
  readonly go = output<StudioTab>();
  count() {
    return this.checks().filter((c) => c.ready).length;
  }
}
@Component({
  selector: 'ngx-publish-review',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PublishChecksComponent],
  template: ` <div class="lab__grid">
    <section class="lab__card lab__panel lab__stack">
      <span class="lab__kicker">{{ workshop() }}　 /　 Draft v{{ version() }}</span>
      <h2>{{ title() }}</h2>
      <h3 class="lab__line">Visible to learners</h3>
      <p>
        {{
          form().controls.promptMarkdown.value.trim()
            ? 'Problem statement'
            : 'No problem statement yet'
        }}
        · {{ form().controls.hints.value.length }} hints
      </p>
      <p>
        {{
          form().controls.starterCode.value.trim() ? 'Starter code' : 'Missing starter code'
        }}
        · {{ form().controls.runner.controls.entryFnName.value }}(input)
      </p>
      <p>{{ form().controls.sampleTests.length }} sample tests with expected output</p>
      <button class="lab__link" (click)="go.emit('preview')">View learner preview →</button>
      <h3 class="lab__line">Admin only</h3>
      <p>
        The reference solution, solution notes and
        {{ form().controls.hiddenTests.length }} hidden tests stay private.
      </p>
      <button class="lab__link" (click)="go.emit('tests')">Inspect test cases →</button>
    </section>
    <aside class="lab__stack">
      <ngx-publish-checks [checks]="checks()" [busy]="busy()" (go)="go.emit($event)" />
      <section class="lab__card lab__panel lab__stack">
        <h2>Publish version {{ version() }}</h2>
        <p>Publishing runs every test again. If any fail, your lab stays in draft.</p>
        <p>
          This version will be read-only. Workshops pinned to earlier versions keep using them.
        </p>
        @if (!ready()) {
          <p class="lab__warning">Complete the checks above before publishing.</p>
        }
        <button class="lab__primary" [disabled]="busy() || !ready()" (click)="publish.emit()">
          {{ busy() ? 'Verifying and publishing…' : 'Publish version ' + version() }}
        </button>
        <button class="lab__link" [disabled]="busy()" (click)="go.emit('problem')">
          Keep editing
        </button>
      </section>
    </aside>
  </div>`,
  styles: [
    `
      section .lab__link {
        align-self: start;
      }
    `,
  ],
})
export class PublishReviewComponent {
  readonly form = input.required<EditorForm>();
  readonly title = input('');
  readonly workshop = input('');
  readonly busy = input(false);
  readonly version = input(1);
  readonly checks = input.required<Check[]>();
  readonly go = output<StudioTab>();
  readonly publish = output<void>();
  ready() {
    return this.checks().every((c) => c.ready);
  }
}
