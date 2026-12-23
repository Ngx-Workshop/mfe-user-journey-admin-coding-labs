import {
  Component,
  ChangeDetectionStrategy,
  DestroyRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CodingLabsCatalogViewModel } from './coding-labs-catalog.view-model';
import { WorkshopPickerComponent } from '../../components/workshop-picker.component';
import type { LabEntity } from '../../models/coding-labs.models';
import { WorkshopDirectory } from '../../state/workshop-directory.store';
@Component({
  selector: 'ngx-coding-labs-catalog-page',
  providers: [CodingLabsCatalogViewModel],
  imports: [RouterLink, DatePipe, TitleCasePipe, WorkshopPickerComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="lab__heading">
      <div>
        <div class="lab__kicker">Publisher　 /　 Coding labs</div>
        <h1>Coding labs</h1>
      </div>
      <a class="lab__primary" routerLink="new">＋　New lab</a>
    </header>
    <form
      [formGroup]="vm.filtersForm"
      class="catalog__filters"
      [class.catalog__filters--open]="expanded()"
      aria-label="Filter coding labs"
    >
      <label class="lab__field"
        >Search labs<input
          type="search"
          class="lab__input"
          formControlName="q"
          placeholder="Search by title"
      /></label>
      <button
        type="button"
        class="lab__link catalog__toggle"
        (click)="expanded.set(!expanded())"
        [attr.aria-expanded]="expanded()"
      >
        Filters {{ expanded() ? '−' : '+' }}
      </button>
      <small class="catalog__total">{{ vm.labs().length }} labs</small>
      <ngx-workshop-picker [optional]="true" [control]="vm.filtersForm.controls.workshopId" />
      <label class="lab__field"
        >Status<select class="lab__input" formControlName="status">
          <option value="">All statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select></label
      >
      <label class="lab__field"
        >Tag<input
          class="lab__input"
          placeholder="All tags"
          list="lab-tags"
          formControlName="tag"
          type="search"
      /></label>
      <datalist id="lab-tags">
        @for (tag of vm.tags(); track tag) {
          <option [value]="tag"></option>
        }
      </datalist>
      <button type="button" class="lab__link" (click)="clear()">Clear filters</button>
    </form>
    @if (vm.loading()) {
      <p role="status">Loading coding labs…</p>
    } @else if (vm.error()) {
      <p role="alert">{{ vm.error() }}</p>
      <button class="lab__link" (click)="vm.reload()">Retry</button>
    } @else if (!vm.labs().length) {
      <section class="lab__card lab__panel lab__stack">
        <h2>{{ vm.hasFilters() ? 'No matching labs' : 'Create your first coding lab' }}</h2>
        @if (vm.hasFilters()) {
          <button class="lab__outline" (click)="clear()">Clear filters</button>
        } @else {
          <a routerLink="new" class="lab__primary">New lab</a>
        }
      </section>
    } @else {
      <div class="lab__grid catalog__body">
        <section class="lab__card">
          <header class="lab__spread">
            <div class="lab__row">
              <h2>Challenges</h2>
              <span class="lab__chip">{{ vm.labs().length }} labs</span>
            </div>
            <div class="lab__row">
              <button class="lab__link" (click)="vm.sort()">
                {{ vm.ascending() ? 'Oldest first ↑' : 'Updated recently ↓' }}</button
              ><button class="lab__link" aria-label="Refresh labs" (click)="vm.reload()">
                ↻
              </button>
            </div>
          </header>
          <div class="catalog__row lab__kicker">
            <span>Lab</span><span>Level</span><span>Status</span><span>Updated</span>
          </div>
          @for (lab of vm.visible(); track lab._id) {
            <button
              class="catalog__row"
              [attr.aria-pressed]="lab === vm.selected()"
              (click)="vm.select(lab); mobileSelection.set(lab)"
            >
              <span
                ><strong>{{ lab.title }}</strong
                ><small>{{ directory.name(lab.workshopId) }}</small></span
              >
              <span>{{ lab.difficulty || '—' | titlecase }}</span>
              <span
                class="lab__chip"
                [class.lab__success]="lab.status === 'published'"
                [class.lab__warning]="lab.status === 'draft'"
                >{{ lab.status | titlecase }}</span
              >
              <span>{{ lab.updatedAt | date: 'MMM d' }}</span
              ><span class="lab__link">›</span>
            </button>
            @if (lab === vm.selected() && lab === mobileSelection()) {
              <div class="catalog__mobile lab__row">
                @if (lab.status !== 'archived') {
                  <a class="lab__primary" [routerLink]="[lab._id, 'editor']">{{
                    lab.currentDraftVersionId ? 'Continue editing' : 'Start draft'
                  }}</a>
                }
                <a class="lab__outline" [routerLink]="[lab._id]">Overview</a>
              </div>
            }
          }
          <footer class="lab__spread">
            <small
              >{{ vm.page() * vm.pageSize() + 1 }}–{{
                vm.page() * vm.pageSize() + vm.visible().length
              }}
              of {{ vm.labs().length }} labs</small
            >
            <div class="lab__row">
              <button
                class="lab__link"
                aria-label="Previous page"
                [disabled]="!vm.page()"
                (click)="vm.showPage(vm.page() - 1)"
              >
                ←
              </button>
              {{ vm.page() + 1 }} / {{ vm.pageCount()
              }}<button
                class="lab__link"
                aria-label="Next page"
                [disabled]="vm.page() + 1 >= vm.pageCount()"
                (click)="vm.showPage(vm.page() + 1)"
              >
                →
              </button>
            </div>
          </footer>
        </section>
        @if (vm.selected(); as lab) {
          <aside class="lab__card lab__stack lab__panel" aria-live="polite">
            <div class="lab__spread">
              <span class="lab__kicker">{{ directory.name(lab.workshopId) }}</span
              ><span
                class="lab__chip"
                [class.lab__warning]="!!vm.draft()"
                [class.lab__success]="!vm.draft() && lab.status === 'published'"
                >{{
                  lab.status === 'archived'
                    ? 'Archived'
                    : vm.draft()
                      ? 'Draft v' + vm.draft()?.versionNumber
                      : (lab.status | titlecase)
                }}</span
              >
            </div>
            <h2>{{ lab.title }}</h2>
            <p class="lab__muted">
              {{
                lab.difficulty === 'intro'
                  ? 'Introductory'
                  : (lab.difficulty || 'Unrated' | titlecase)
              }}
              @if (lab.estimatedMinutes) {
                · {{ lab.estimatedMinutes }} min
              }
              @if (vm.draft() || vm.release()) {
                ·
                {{
                  (vm.draft() || vm.release())?.language === 'typescript'
                    ? 'TypeScript'
                    : 'JavaScript'
                }}
              }
            </p>
            @if (lab.status !== 'archived') {
              <div class="lab__line lab__stack">
                <h3>Current draft</h3>
                <p>
                  {{
                    vm.draft()
                      ? 'Version ' + vm.draft()?.versionNumber
                      : lab.currentDraftVersionId
                        ? 'In progress'
                        : 'No active draft'
                  }}
                  · Updated {{ lab.updatedAt | date: 'mediumDate' }}
                </p>
                @if (lab.tags && lab.tags.length) {
                  <div class="lab__row">
                    @for (tag of lab.tags; track $index) {
                      <span class="lab__chip">{{ tag }}</span>
                    }
                  </div>
                }
              </div>
            }
            <div class="lab__line lab__stack">
              <h3>Published version</h3>
              <p class="lab__muted">
                {{
                  lab.latestPublishedVersionId
                    ? (vm.release() ? 'Version ' + vm.release()?.versionNumber : 'A release') +
                      ' is available to workshops.'
                    : 'No published version yet.'
                }}
                @if (lab.currentDraftVersionId) {
                  Draft changes stay private until you publish.
                }
              </p>
              <a class="lab__link" [routerLink]="[lab._id]">View version history →</a>
            </div>
            <div class="lab__row catalog__buttons">
              @if (lab.status !== 'archived') {
                <a class="lab__primary" [routerLink]="[lab._id, 'editor']">{{
                  lab.currentDraftVersionId
                    ? 'Continue editing'
                    : lab.latestPublishedVersionId
                      ? 'Start next draft'
                      : 'Open editor'
                }}</a>
              }
              <a class="lab__outline" [routerLink]="[lab._id]">Overview</a>
            </div>
          </aside>
        }
      </div>
    }
  `,
  styles: [
    `
      .catalog__filters {
        display: grid;
        grid-template-columns: 405fr 304fr 212fr 192fr minmax(108px, 159fr);
        align-items: end;
        gap: 20px;
        margin-bottom: 28px;
      }
      :host {
        display: block;
        --catalog-accent: var(--ngx-color-primary);
      }
      .lab__heading .lab__primary {
        min-width: 186px;
      }
      .lab__kicker,
      .lab__link:not(.lab__outline) {
        color: var(--catalog-accent);
      }
      section header .lab__link {
        color: var(--muted);
        font-size: 14px;
      }
      aside.lab__stack {
        gap: 16px;
      }
      aside .lab__line {
        gap: 10px;
        padding-block: 26px 14px;
        color: var(--muted);
      }
      aside .lab__line h3 {
        color: var(--ink);
      }
      aside .lab__spread {
        flex-wrap: nowrap;
      }
      aside .lab__spread .lab__chip {
        flex: none;
      }
      .catalog__body {
        --left: 1.68fr;
        align-items: stretch;
      }
      section > header,
      footer {
        padding: 16px var(--gap);
      }
      .catalog__row {
        display: grid;
        width: 100%;
        padding: 10px var(--gap);
        min-height: 73px;
        color: var(--muted);
        gap: 12px;
        grid-template-columns: minmax(0, 1fr) 12% 16% 14% 14px;
        align-items: center;
        text-align: left;
        font-size: 15px;
        border-bottom: var(--rule);
      }
      .catalog__row strong {
        font-weight: 600;
        color: var(--ink);
      }
      .catalog__row.lab__kicker {
        min-height: 44px;
        font-size: 13px;
        color: var(--muted);
        background: var(--soft);
      }
      .catalog__row[aria-pressed='true'],
      .catalog__row:hover {
        background: var(--soft);
      }
      .catalog__row[aria-pressed='true'] strong,
      .catalog__row:hover strong {
        color: var(--catalog-accent);
      }
      small {
        color: var(--muted);
        display: block;
        font-size: 14px;
      }
      .lab__chip {
        justify-self: start;
      }
      aside h2 {
        font-size: 32px;
      }
      aside .lab__link {
        align-self: start;
      }
      .catalog__buttons {
        margin-top: auto;
      }
      .catalog__buttons a {
        flex: auto;
      }
      .catalog__total,
      .catalog__toggle.lab__link,
      .catalog__mobile.lab__row {
        display: none;
      }
      @media (max-width: 1000px) {
        .catalog__filters {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      @media (max-width: 940px) {
        .catalog__body {
          display: flex;
          flex-direction: column;
        }
        aside.lab__stack {
          display: none;
        }
        .catalog__mobile.lab__row {
          display: flex;
          padding: 12px;
        }
      }
      @media (max-width: 610px) {
        .lab__heading {
          gap: 8px;
          align-items: end;
        }
        .lab__heading h1 {
          font-size: clamp(25px, 7.8vw, 32px);
        }
        .lab__heading .lab__primary {
          min-width: 0;
          padding-inline: 12px;
          min-height: 44px;
        }
        .catalog__total {
          display: block;
          align-self: center;
          justify-self: end;
        }
        .catalog__body section {
          border: none;
          background: none;
        }
        .catalog__body section header {
          padding: 0;
          justify-content: end;
        }
        .catalog__body section header .lab__row:first-child {
          display: none;
        }
        .catalog__body section header .lab__row:last-child {
          display: none;
        }
        .catalog__filters--open + .catalog__body section header .lab__row:last-child {
          display: flex;
        }
        .catalog__body footer {
          padding-inline: 0;
        }
        .catalog__filters:not(.catalog__filters--open) > :nth-child(n + 4) {
          display: none;
        }
        .catalog__toggle.lab__link {
          display: flex;
          justify-content: start;
        }
        .catalog__filters {
          gap: 12px;
        }
        .catalog__filters label:first-child,
        .catalog__filters ngx-workshop-picker {
          grid-column: 1/-1;
        }
        .catalog__row.lab__kicker,
        .catalog__row > span:nth-child(2),
        .catalog__row > span:nth-child(4) {
          display: none;
        }
        .catalog__row {
          grid-template-columns: minmax(0, 1fr) auto 12px;
          background: var(--ngx-color-surface);
          border: var(--rule);
          border-radius: var(--panel-radius);
          padding: 16px;
          min-height: 104px;
          margin-top: 14px;
        }
        .catalog__buttons a {
          padding-inline: 9px;
        }
      }
    `,
  ],
})
export class CodingLabsCatalogPage {
  readonly mobileSelection = signal<LabEntity | null>(null);
  readonly expanded = signal(false);
  readonly picker = viewChild(WorkshopPickerComponent);
  clear() {
    this.picker()?.reset();
    this.vm.clearFilters();
  }
  readonly vm = inject(CodingLabsCatalogViewModel);
  readonly directory = inject(WorkshopDirectory);

  constructor() {
    const screen = matchMedia('(max-width: 610px)');
    const resize = () => this.vm.resize(screen.matches);
    resize();
    screen.addEventListener('change', resize);
    inject(DestroyRef).onDestroy(() => screen.removeEventListener('change', resize));
  }
}
