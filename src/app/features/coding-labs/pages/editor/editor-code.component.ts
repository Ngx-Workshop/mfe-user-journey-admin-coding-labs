import { Component, ChangeDetectionStrategy, Input, model, output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { CodemirrorEditorComponent } from '../../components/codemirror-editor/codemirror-editor.component';
import type { EditorForm } from './editor-form';
@Component({
  selector: 'ngx-editor-code',
  imports: [ReactiveFormsModule, CodemirrorEditorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` @let ts = form.controls.language.value === 'typescript';
    @let runner = form.controls.runner.controls;
    <div [formGroup]="form" class="lab__grid">
      <section class="lab__card lab__panel lab__stack">
        <nav class="lab__tabs" aria-label="Code files">
          <button [attr.aria-pressed]="!solution()" (click)="solution.set(false)">
            Starter code</button
          ><button [attr.aria-pressed]="solution()" (click)="solution.set(true)">
            Reference solution
          </button>
          <span class="lab__chip" [class.lab__warning]="solution()">{{
            solution() ? 'Admin only' : 'Learner visible'
          }}</span>
        </nav>
        <div class="lab__file">
          <header class="lab__spread">
            <span
              >{{ ts ? 'TS' : 'JS' }}　{{ solution() ? 'solution' : 'starter' }}.{{
                ts ? 'ts' : 'js'
              }}</span
            >{{ ts ? 'TypeScript' : 'JavaScript' }}
          </header>
          <ngx-codemirror-editor
            [hidden]="solution()"
            label="Starter code"
            heightPx="465"
            formControlName="starterCode"
            [language]="form.controls.language.value"
          />
          <div formGroupName="referenceSolution" [hidden]="!solution()">
            <ngx-codemirror-editor
              label="Reference solution"
              heightPx="465"
              formControlName="code"
              [language]="form.controls.language.value"
            />
          </div>
        </div>
        <div class="lab__spread">
          <small class="lab__muted">{{
            solution()
              ? 'Only admins see this file. Verification runs it against every test.'
              : 'Learners begin with this code.'
          }}</small>
          <button class="lab__primary" (click)="solution() ? next.emit() : solution.set(true)">
            {{ solution() ? 'Next · Test cases →' : 'Reference solution →' }}
          </button>
        </div>
        <ng-content />
      </section>
      <aside class="lab__card lab__panel lab__stack" formGroupName="runner">
        <h2>Runner settings</h2>
        <label class="lab__field"
          >Language<select class="lab__input" [formControl]="form.controls.language">
            <option value="typescript">TypeScript</option>
            <option value="javascript">JavaScript</option>
          </select></label
        >
        <label class="lab__field"
          >Entry function<input class="lab__input lab__mono" formControlName="entryFnName"
        /></label>
        @if (runner.entryFnName.invalid) {
          <small role="alert">Enter a valid function name.</small>
        } @else {
          <small class="lab__muted"
            >The runner calls {{ runner.entryFnName.value }}(input) with one JSON value.</small
          >
        }
        <div class="lab__pair">
          <label class="lab__field"
            >Timeout (ms)<input
              class="lab__input"
              type="number"
              formControlName="timeoutMs"
              min="100"
              max="10000"
            />
            @if (runner.timeoutMs.invalid) {
              <small role="alert">Use 100–10000 ms.</small>
            }
          </label>
          <label class="lab__field"
            >Memory (MB)<input
              class="lab__input"
              type="number"
              formControlName="memoryMb"
              min="64"
              max="512"
            />
            @if (runner.memoryMb.invalid) {
              <small role="alert">Use 64–512 MB.</small>
            }
          </label>
        </div>
        <label class="lab__field lab__line"
          >Solution notes<small class="lab__muted">Admin only</small
          ><textarea
            class="lab__input"
            rows="4"
            [formControl]="form.controls.referenceSolution.controls.notesMarkdown"
          ></textarea>
        </label>
      </aside>
    </div>`,
  styles: [
    `
      .lab__grid {
        --left: 2fr;
        align-items: stretch;
      }
      .lab__tabs span {
        margin-left: auto;
      }
      .lab__tabs button {
        padding-inline: 8px;
      }
    `,
  ],
})
export class EditorCodeComponent {
  @Input({ required: true }) form!: EditorForm;
  readonly solution = model(false);
  readonly next = output<void>();
}
