import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DatePipe, JsonPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NgxCodeBlock } from '@tmdjr/ngx-workshop-design-system';
import { CodingLabVersionViewViewModel } from './coding-lab-version-view.view-model';
@Component({
  selector: 'ngx-coding-lab-version-view-page',
  imports: [RouterLink, DatePipe, JsonPipe, NgxCodeBlock],
  providers: [CodingLabVersionViewViewModel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="lab__heading">
      <div>
        <div class="lab__kicker">Publisher　 /　 Coding labs</div>
        <h1>{{ vm.lab()?.title || 'Version snapshot' }}</h1>
      </div>
      <a class="lab__link" routerLink="../..">← Version history</a>
    </header>
    @if (vm.loading()) {
      <p role="status">Loading snapshot…</p>
    } @else if (vm.error()) {
      <p role="alert">{{ vm.error() }}</p>
      <button class="lab__link" (click)="vm.load()">Retry</button>
    } @else if (vm.version(); as v) {
      <section class="lab__card lab__panel lab__stack">
        <div class="lab__row">
          <h2>Version {{ v.versionNumber }}</h2>
          <span class="lab__chip">Read only</span>
        </div>
        <p>
          {{
            v.isDraft ? 'Draft snapshot' : 'Published ' + (v.publishedAt | date: 'mediumDate')
          }}
          · {{ v.language }} · {{ v.runner.entryFnName }}(input) · {{ v.runner.timeoutMs }} ms ·
          {{ v.runner.memoryMb }} MB
        </p>
        <div class="lab__grid lab__line">
          <article class="lab__stack">
            <span class="lab__kicker">Problem</span>
            <div class="lab__markdown" [innerHTML]="vm.markdown(v.promptMarkdown)"></div>
            @for (hint of v.hints; track $index) {
              <p>Hint {{ $index + 1 }} · {{ hint }}</p>
            }
            @for (
              group of [
                { name: 'Sample tests', tests: v.sampleTests },
                { name: 'Hidden tests · Admin only', tests: v.hiddenTests },
              ];
              track group.name
            ) {
              <h3>{{ group.name }}</h3>
              @for (t of group.tests; track $index) {
                <div class="lab__note">
                  <strong>{{ t.name }}</strong>
                  @if (t.kind === 'io') {
                    <pre>{{ t.input | json }} → {{ t.expected | json }}</pre>
                    <small>{{ vm.comparatorLabel(t.comparator?.kind) }}</small>
                  } @else {
                    <pre>{{ t.testCode }}</pre>
                  }
                </div>
              } @empty {
                <p>No tests in this version.</p>
              }
            }
            @if (vm.lab(); as lab) {
              @if (lab.status !== 'archived') {
                <a class="lab__primary" routerLink="../../editor">{{
                  lab.currentDraftVersionId ? 'Continue editing' : 'Start next draft'
                }}</a>
              }
            }
          </article>
          <aside class="lab__stack">
            <h3>Starter code</h3>
            <ngx-code-block
              [code]="v.starterCode || ''"
              [language]="v.language"
              [wrap]="true"
            />
            <button
              class="lab__outline"
              (click)="vm.showReference.set(!vm.showReference())"
              [attr.aria-expanded]="vm.showReference()"
            >
              {{ vm.showReference() ? 'Hide' : 'Show' }} reference solution · Admin only
            </button>
            @if (vm.showReference()) {
              <ngx-code-block
                [code]="v.referenceSolution?.code || ''"
                [language]="v.language"
                [wrap]="true"
              />
              <div
                class="lab__markdown"
                [innerHTML]="vm.markdown(v.referenceSolution?.notesMarkdown)"
              ></div>
            }
          </aside>
        </div>
      </section>
    }
  `,
  styles: [
    `
      .lab__grid {
        --left: 0.65fr;
      }
    `,
  ],
})
export class CodingLabVersionViewPage {
  readonly vm = inject(CodingLabVersionViewViewModel);
}
