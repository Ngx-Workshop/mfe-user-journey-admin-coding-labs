import {
  Component,
  ChangeDetectionStrategy,
  HostListener,
  inject,
  viewChild,
  signal,
  effect,
  ElementRef,
} from '@angular/core';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { CodingLabEditorViewModel } from './coding-lab-editor.view-model';
import { EditorCodeComponent } from './editor-code.component';
import { EditorProblemComponent } from './editor-problem.component';
import { EditorTestsComponent, CaseIndex } from './editor-tests.component';
import { EditorPreviewComponent } from './editor-preview.component';
import { VerificationResultsComponent } from './verification-results.component';
import {
  PublishReviewComponent,
  PublishChecksComponent,
  StudioTab,
} from './publish-review.component';
import { WorkshopDirectory } from '../../state/workshop-directory.store';
@Component({
  selector: 'ngx-coding-lab-editor-page',
  providers: [CodingLabEditorViewModel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    EditorCodeComponent,
    EditorProblemComponent,
    EditorTestsComponent,
    EditorPreviewComponent,
    VerificationResultsComponent,
    PublishReviewComponent,
    PublishChecksComponent,
  ],
  template: `
    @let tab = vm.tab();
    @let lab = vm.lab();
    @let workshop = directory.name(lab?.workshopId || '');
    @let run = vm.verification();
    @let locked = !!vm.busy() || vm.published();
    <div class="lab__stack">
      <div class="lab__row">
        <a class="lab__link" routerLink="../..">← Coding labs</a
        ><a routerLink=".." class="lab__kicker">/　{{ workshop || 'Overview' }}</a>
      </div>
      @if (vm.loading()) {
        <p role="status">Opening draft…</p>
      } @else if (!vm.versionId()) {
        <p role="alert">{{ vm.error() }}</p>
        <button class="lab__outline" (click)="vm.load()">Retry</button>
      } @else {
        <header class="lab__spread">
          <div class="lab__row">
            <h1>{{ tab === 'review' ? 'Review and publish' : vm.labTitle() }}</h1>
            <span class="lab__chip lab__warning"
              >{{ vm.published() ? 'Published' : 'Draft' }} v{{ vm.versionNumber() }}</span
            ><small>{{ vm.dirty() ? 'Unsaved changes' : 'Saved' }}</small>
          </div>
          @if (tab !== 'review') {
            <div class="lab__row labs-journey__actions">
              <button class="lab__outline" [disabled]="locked" (click)="vm.saveDraft()">
                {{ vm.busy() === 'save' ? 'Saving…' : 'Save draft' }}
              </button>
              <button class="lab__outline" [disabled]="locked" (click)="vm.verifyReference()">
                {{ vm.busy() === 'verify' ? 'Running…' : 'Verify solution' }}
              </button>
              <button class="lab__primary" [disabled]="locked" (click)="go('review')">
                Review &amp; publish
              </button>
            </div>
          } @else {
            <button class="lab__link" [disabled]="locked" (click)="go(previous())">
              ← Return to editor
            </button>
          }
        </header>
        @if (vm.error()) {
          <div class="lab__note lab__spread" role="alert">
            {{ vm.error() }}
            @if (vm.conflict()) {
              <button class="lab__link" (click)="conflict.showModal()">Resolve conflict</button>
            }
          </div>
        }
        @if (vm.notice()) {
          <p role="status" class="lab__note">{{ vm.notice() }}</p>
        }
        @if (tab !== 'review') {
          <nav class="lab__tabs" aria-label="Authoring sections">
            @for (t of tabs; track t.id) {
              <button
                [attr.aria-pressed]="tab === t.id || (t.id === 'starter' && tab === 'solution')"
                (click)="go(t.id)"
              >
                {{ t.label }}
              </button>
            }
            <span
              class="lab__chip"
              [class.lab__warning]="!run"
              [class.lab__success]="run?.passed"
              [class.lab__error]="run && !run.passed"
              >{{
                run
                  ? run.passedTests + ' of ' + run.totalTests + ' passed'
                  : vm.busy() === 'verify'
                    ? 'Running tests…'
                    : 'Verification needed'
              }}</span
            >
          </nav>
        }
        <div [hidden]="tab !== 'problem'">
          <ngx-editor-problem
            [form]="vm.form"
            [title]="vm.labTitle()"
            [prompt]="vm.preview().promptMarkdown"
            (go)="go($event)"
          >
            <ngx-publish-checks [checks]="vm.checks()" [busy]="locked" (go)="check($event)" />
          </ngx-editor-problem>
        </div>
        <div [hidden]="tab !== 'starter' && tab !== 'solution'">
          <ngx-editor-code
            [form]="vm.form"
            [solution]="tab === 'solution'"
            (solutionChange)="go($event ? 'solution' : 'starter')"
            (next)="go('tests')"
          >
            @if (run && !run.passed) {
              <button class="lab__link" (click)="go('results')">Inspect failed tests →</button>
            }
          </ngx-editor-code>
        </div>
        <div [hidden]="tab !== 'tests'">
          <ngx-editor-tests
            (replacing)="vm.markPendingReplacement()"
            [form]="vm.form"
            [entry]="vm.form.controls.runner.controls.entryFnName.value"
            [disabled]="locked"
            [sampleErrors]="vm.sampleJsonErrors()"
            [hiddenErrors]="vm.hiddenJsonErrors()"
            (move)="vm.moveTest($event)"
            (verify)="vm.verifyReference()"
            (add)="vm.addTest($event)"
            (remove)="vm.removeTest($event.suite, $event.index)"
            (jsonErrors)="vm.setJsonErrors($event.suite, $event.index, $event.errors)"
          />
        </div>
        @switch (tab) {
          @case ('results') {
            @if (run) {
              <ngx-verification-results
                [verification]="run"
                [samples]="vm.sampleTests.getRawValue()"
                [hidden]="vm.hiddenTests.getRawValue()"
                [language]="vm.form.controls.language.value"
                (open)="openCase($event)"
                (fix)="go('solution')"
                (preview)="go('preview')"
                (retry)="vm.verifyReference()"
              />
            } @else if (vm.busy()) {
              <p role="status">Saving and running the reference solution…</p>
            } @else {
              <ngx-publish-checks [checks]="vm.checks()" [busy]="locked" (go)="check($event)" />
            }
          }
          @case ('preview') {
            <ngx-editor-preview
              [title]="vm.labTitle()"
              [value]="vm.preview()"
              [entry]="vm.form.controls.runner.controls.entryFnName.value"
              [difficulty]="lab?.difficulty || ''"
              [minutes]="lab?.estimatedMinutes"
              [hints]="vm.form.controls.hints.value"
              [language]="vm.form.controls.language.value"
              (review)="go('review')"
              (results)="go('results')"
            />
          }
          @case ('review') {
            <ngx-publish-review
              [form]="vm.form"
              [title]="vm.labTitle()"
              [version]="vm.versionNumber()"
              [workshop]="workshop"
              [checks]="vm.checks()"
              [busy]="locked"
              (go)="check($event)"
              (publish)="vm.publishDraft()"
            />
          }
        }
      }
    </div>
    <dialog #conflict aria-labelledby="conflict-title" (close)="vm.conflict.set(false)">
      <div class="lab__stack">
        <h2 id="conflict-title">This draft changed elsewhere</h2>
        <p>
          Copy your edits before reloading. Opening the latest saved draft will replace your
          local changes.
        </p>
        <button class="lab__outline" (click)="copy()">{{ copyStatus() }}</button>
        <div class="lab__spread">
          <button class="lab__link" (click)="conflict.close()">Keep editing</button
          ><button class="lab__primary" (click)="conflict.close(); vm.load()">
            Open latest saved draft
          </button>
        </div>
      </div>
    </dialog>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      h1 {
        font-size: clamp(27px, 2.8vw, 39px);
      }
      :host > .lab__stack > .lab__row:first-child {
        margin-block: -10px;
      }
      header .lab__row:first-child {
        flex: 1 1 440px;
      }
      .lab__tabs span {
        margin-left: auto;
      }
      :host > .lab__stack {
        gap: 20px;
      }
      @media (max-width: 720px) {
        .labs-journey__actions button {
          flex: auto;
          font-size: 14px;
        }
        :host > .lab__stack > .lab__row:first-child {
          margin-block: -10px;
        }
        header .lab__row:first-child {
          flex: 1 1 440px;
        }
        .lab__tabs span {
          margin-left: 0;
        }
        .lab__tabs {
          gap: 3px;
        }
        .lab__tabs button {
          min-height: 44px;
        }
      }
    `,
  ],
})
export class CodingLabEditorPage {
  readonly vm = inject(CodingLabEditorViewModel);
  readonly directory = inject(WorkshopDirectory);
  readonly tabs = [
    { id: 'problem', label: 'Problem' },
    { id: 'starter', label: 'Code' },
    { id: 'tests', label: 'Test cases' },
    { id: 'results', label: 'Results' },
    { id: 'preview', label: 'Learner preview' },
  ] as const;
  readonly previous = signal<StudioTab>('problem');
  readonly copyStatus = signal('Copy my draft');
  readonly tests = viewChild(EditorTestsComponent);
  readonly conflict = viewChild<ElementRef<HTMLDialogElement>>('conflict');
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  constructor() {
    effect(() => {
      if (this.vm.conflict()) this.conflict()?.nativeElement.showModal();
    });
    effect(() => {
      if (this.vm.published())
        this.router.navigate(['..'], {
          relativeTo: this.route,
          queryParams: { published: this.vm.versionId() },
          replaceUrl: true,
        });
    });
  }
  go(next: StudioTab) {
    if (next === 'review') this.previous.set(this.vm.tab());
    this.vm.tab.set(next);
    if (next === 'tests') {
      for (const suite of ['sample', 'hidden'] as const) {
        const group = suite === 'sample' ? this.vm.sampleTests : this.vm.hiddenTests;
        const errors =
          suite === 'sample' ? this.vm.sampleJsonErrors() : this.vm.hiddenJsonErrors();
        const i = group.controls.findIndex(
          (c, j) => errors[j]?.length || c.value.kind !== 'io'
        );
        if (i >= 0) {
          this.tests()?.pick(suite, i);
          break;
        }
      }
    }
  }
  check(next: StudioTab) {
    if (next === 'results' && !this.vm.verification()) this.vm.verifyReference();
    else this.go(next);
  }
  openCase({ suite, index }: CaseIndex) {
    this.go('tests');
    this.tests()?.pick(suite, index);
  }
  async copy() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(this.vm.form.getRawValue(), null, 2));
      this.copyStatus.set('Draft copied');
    } catch {
      this.copyStatus.set('Copy failed. Select your edits manually.');
    }
  }
  @HostListener('window:beforeunload', ['$event'])
  beforeUnload(e: BeforeUnloadEvent) {
    this.vm.beforeUnload(e);
  }
  hasUnsavedChanges() {
    return this.vm.hasUnsavedChanges();
  }
}
