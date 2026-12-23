import { ChangeDetectionStrategy, Component, Input, output } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { marked } from 'marked';
import { NgxCodeBlock } from '@tmdjr/ngx-workshop-design-system';
import type { LearnerPreview } from './editor-form';
@Component({
  selector: 'ngx-editor-preview',
  imports: [JsonPipe, NgxCodeBlock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` <div class="lab__stack">
    <div class="lab__note lab__spread">
      <strong>Learner preview</strong>Only the problem, hints, starter code and sample tests
      appear here.<button class="lab__link" (click)="results.emit()">Back to results →</button>
    </div>
    <div class="lab__grid">
      <article class="lab__card lab__panel lab__stack">
        <div class="lab__kicker">
          {{ language }}　 /　 {{ difficulty }}
          @if (minutes) {
            　 /　 {{ minutes }} min
          }
        </div>
        <h2>{{ title }}</h2>
        <div class="lab__markdown" [innerHTML]="render(value.promptMarkdown)"></div>
        <h3 class="lab__line">Sample tests</h3>
        @for (t of value.sampleTests; track $index) {
          <div class="lab__note">
            <strong>{{ t.name }}</strong>
            <pre>{{ entry }}({{ t.input | json }}) → {{ t.expected | json }}</pre>
          </div>
        }
        @if (hints.length) {
          <details>
            <summary>Need a hint?</summary>
            @for (h of hints; track $index) {
              <details>
                <summary>Hint {{ $index + 1 }}</summary>
                <p>{{ h }}</p>
              </details>
            }
          </details>
        }
      </article>
      <section class="lab__card lab__panel lab__stack">
        <div class="lab__spread">
          <h2>Your solution</h2>
          <span class="lab__chip">Starter code</span>
        </div>
        <ngx-code-block [code]="value.starterCode || ''" [language]="language" [wrap]="true" />
        <footer class="lab__footer lab__spread">
          <small>Preview only. No learner attempt will be saved.</small
          ><button class="lab__primary" (click)="review.emit()">Review &amp; publish →</button>
        </footer>
      </section>
    </div>
  </div>`,
  styles: [
    `
      .lab__grid {
        --left: 0.64fr;
        align-items: stretch;
      }
      summary {
        color: var(--link);
        font: var(--ngx-font-label);
        padding-block: 12px;
      }
    `,
  ],
})
export class EditorPreviewComponent {
  @Input({ required: true }) value!: LearnerPreview;
  @Input() title = '';
  @Input() language: 'typescript' | 'javascript' = 'typescript';
  @Input() hints: string[] = [];
  @Input() entry = 'solve';
  @Input() difficulty = '';
  @Input() minutes?: number;
  readonly results = output<void>();
  readonly review = output<void>();
  render(s: string) {
    return marked.parse(s || '', { async: false });
  }
}
