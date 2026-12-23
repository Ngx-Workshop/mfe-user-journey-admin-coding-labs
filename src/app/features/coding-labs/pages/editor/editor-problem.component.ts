import { Component, ChangeDetectionStrategy, Input, output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { marked } from 'marked';
import { HintsEditorComponent } from '../../components/hints-editor.component';
import type { EditorForm } from './editor-form';
@Component({
  selector: 'ngx-editor-problem',
  imports: [ReactiveFormsModule, HintsEditorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="lab__grid">
    <section class="lab__stack lab__panel lab__card" [formGroup]="form">
      <div class="lab__spread">
        <h2><label for="statement">Problem statement</label></h2>
        <span class="lab__kicker">Markdown</span>
      </div>
      <textarea
        id="statement"
        formControlName="promptMarkdown"
        class="lab__input lab__mono"
        rows="9"
        placeholder="What should the learner’s function return?"
      ></textarea>
      <ngx-hints-editor formControlName="hints" />
      <footer class="lab__spread lab__footer">
        <button class="lab__link" (click)="go.emit('preview')">Preview as a learner →</button
        ><button class="lab__primary" (click)="go.emit('starter')">Next · Code →</button>
      </footer>
    </section>
    <aside class="lab__stack">
      <section class="lab__card lab__panel lab__stack">
        <span class="lab__kicker">Learner view</span>
        <h2>{{ title }}</h2>
        @if (prompt) {
          <div class="lab__markdown" [innerHTML]="markdown(prompt)"></div>
        } @else {
          <p>Explain the goal, give an example and describe any edge cases.</p>
        }
      </section>
      <ng-content />
    </aside>
  </div>`,
  styles: [
    `
      .lab__grid {
        --left: 1.4fr;
        align-items: stretch;
      }
      textarea.lab__input {
        background: var(--soft);
        min-height: 260px;
        max-height: max(260px, 42vh);
        overflow: auto;
      }
      .lab__markdown {
        max-height: max(260px, 42vh);
        overflow: auto;
      }
    `,
  ],
})
export class EditorProblemComponent {
  @Input({ required: true }) form!: EditorForm;
  @Input() title = '';
  @Input() prompt = '';
  readonly go = output<'preview' | 'starter'>();
  markdown(text: string) {
    return marked.parse(text, { async: false });
  }
}
