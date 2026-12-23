import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { WorkshopDirectory } from '../../state/workshop-directory.store';
import { CodingLabOverviewViewModel } from './coding-lab-overview.view-model';
@Component({
  selector: 'ngx-coding-lab-overview-page',
  imports: [RouterLink, DatePipe, TitleCasePipe],
  providers: [CodingLabOverviewViewModel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="lab__link" routerLink="..">← All coding labs</a>
    @if (vm.loading()) {
      <p role="status">Loading history…</p>
    } @else if (vm.error()) {
      <p role="alert">{{ vm.error() }}</p>
      <button class="lab__link" (click)="vm.load()">Retry</button>
    } @else if (vm.lab(); as lab) {
      @let archived = vm.status() === 'archived';
      @let draft = vm.draftVersion();
      <header class="lab__heading">
        <div>
          <span class="lab__kicker">Publisher　 /　 Coding labs</span>
          <h1>{{ lab.title }}</h1>
        </div>
        @if (!archived) {
          <button class="lab__primary" (click)="vm.openEditor()">
            {{
              draft
                ? 'Continue editing'
                : 'Start draft v' + ((vm.versions()[0]?.versionNumber || 0) + 1)
            }}
          </button>
        }
      </header>
      @if (archived) {
        <p class="lab__note" role="status">
          This lab is archived. Editing has stopped. You can still inspect its versions.
        </p>
      } @else if (publishedId && publishedId === lab.latestPublishedVersionId) {
        <p class="lab__note lab__success" role="status">
          Version {{ vm.versions()[0]?.versionNumber }} published. All tests passed again. This
          version is available to use in workshop content.
        </p>
      }
      <div class="lab__grid">
        <section class="lab__card lab__panel lab__stack">
          @if (!archived && draft) {
            <div class="lab__kicker">Active draft</div>
            <h2>Version {{ draft.versionNumber }}</h2>
            <p class="lab__muted">
              Updated {{ draft.updatedAt || draft.createdAt | date: 'mediumDate' }} ·
              {{ draft.language === 'typescript' ? 'TypeScript' : 'JavaScript' }}
            </p>
          }
          <h2>Version history</h2>
          <p class="lab__muted">
            Published snapshots are read-only. Changes belong in a draft.
          </p>
          @for (v of vm.versions(); track v._id) {
            <div class="lab__line lab__spread">
              <strong>Version {{ v.versionNumber }}</strong>
              <span class="lab__chip" [class.lab__success]="!v.isDraft">{{
                v.isDraft ? 'Draft' : 'Published'
              }}</span>
              <span>{{ v.publishedAt || v.createdAt | date: 'mediumDate' }}</span>
              <button class="lab__link" (click)="vm.viewVersion(v)">View snapshot →</button>
              @if (!archived && v.isDraft) {
                <button class="lab__link" (click)="vm.editDraft(v)">Edit draft →</button>
              }
            </div>
          } @empty {
            <p>No versions yet.</p>
          }
          @if (lab.latestPublishedVersionId && !archived) {
            <h3>Using this lab</h3>
            <p>Select this version in a workshop document or copy its pinned reference.</p>
            <pre class="lab__note">{{ vm.embedReference() }}</pre>
            <button class="lab__outline" (click)="vm.copyReference()">
              Copy embed reference
            </button>
          }
        </section>
        <aside class="lab__card lab__panel lab__stack">
          <h2>Lab details</h2>
          @for (
            entry of [
              ['Workshop', directory.name(lab.workshopId)],
              ['Slug', lab.slug],
              ['Difficulty', lab.difficulty || 'Unset' | titlecase],
              [
                'Estimated duration',
                lab.estimatedMinutes ? lab.estimatedMinutes + ' min' : 'Not set',
              ],
              ['Tags', (lab.tags || []).join(', ') || 'No tags'],
              ['Last updated', lab.updatedAt | date: 'medium'],
            ];
            track $index
          ) {
            <div>
              <p class="lab__muted">{{ entry[0] }}</p>
              <strong>{{ entry[1] }}</strong>
            </div>
          }
          @if (!archived) {
            <div class="lab__line">
              <h3>Archive this lab</h3>
              <p>Archiving stops further editing. Version history remains available.</p>
            </div>
            <button
              class="lab__link lab__error"
              [disabled]="vm.archiving()"
              (click)="confirm.showModal()"
            >
              Archive lab…
            </button>
            <dialog #confirm aria-labelledby="archive-title">
              <div class="lab__stack">
                <span class="lab__kicker">{{ lab.title }}</span>
                <h2 id="archive-title">Archive this lab?</h2>
                <p>
                  You won’t be able to edit the draft while the lab is archived. Existing
                  version history will remain available.
                </p>
                <div class="lab__spread">
                  <button class="lab__outline" autofocus (click)="confirm.close()">
                    Cancel</button
                  ><button class="lab__primary" (click)="confirm.close(); vm.archiveLab()">
                    Archive lab
                  </button>
                </div>
              </div>
            </dialog>
          }
        </aside>
      </div>
    }
  `,
  styles: [
    `
      :host {
        display: grid;
        gap: 18px;
      }
      :host > .lab__link {
        justify-self: start;
      }
      .lab__heading {
        margin: 0;
      }
      .lab__grid {
        --left: 1.55fr;
      }
    `,
  ],
})
export class CodingLabOverviewPage {
  readonly vm = inject(CodingLabOverviewViewModel);
  readonly directory = inject(WorkshopDirectory);
  readonly publishedId = inject(ActivatedRoute).snapshot.queryParamMap.get('published');
}
