import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TitleCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CodingLabCreateViewModel } from './coding-lab-create.view-model';
import { TagsChipsEditorComponent } from '../../components/tags-chips-editor.component';
import { WorkshopPickerComponent } from '../../components/workshop-picker.component';
import { WorkshopDirectory } from '../../state/workshop-directory.store';
@Component({
  selector: 'ngx-coding-lab-create-page',
  providers: [CodingLabCreateViewModel],
  imports: [
    RouterLink,
    TitleCasePipe,
    TagsChipsEditorComponent,
    WorkshopPickerComponent,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="lab__heading">
      <div>
        <div class="lab__kicker">Publisher　 /　 Coding labs</div>
        <h1>New coding lab</h1>
      </div>
      <a class="lab__link" routerLink="..">← Cancel</a>
    </header>
    <form class="lab__grid" [formGroup]="vm.form" (ngSubmit)="vm.submit()">
      <section class="lab__card lab__panel lab__stack">
        <h2>Lab details</h2>
        <p class="lab__muted">Choose the workshop where this challenge belongs.</p>
        <ngx-workshop-picker [control]="c.workshopId" />
        <label class="lab__field"
          >Title<input class="lab__input" maxlength="200" formControlName="title" required />
          @if (c.title.touched && c.title.invalid) {
            <small role="alert">Enter a title.</small>
          }
        </label>
        <label class="lab__field"
          >Slug<input
            class="lab__input lab__mono"
            maxlength="200"
            formControlName="slug"
            (input)="vm.onSlugInput()"
            required
          />
          @if (c.slug.touched && c.slug.invalid) {
            <small role="alert">Use lowercase letters, numbers and single hyphens.</small>
          } @else {
            <small class="lab__muted"
              >Generated from the title. You can edit it before creating the lab.</small
            >
          }
        </label>
        <div class="lab__pair">
          <label class="lab__field"
            >Difficulty<select class="lab__input" formControlName="difficulty">
              <option value="intro">Introductory</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select></label
          >
          <label class="lab__field"
            >Estimated minutes<input
              type="number"
              class="lab__input"
              formControlName="estimatedMinutes"
              min="1"
              max="600"
              placeholder="Optional"
            />
            @if (c.estimatedMinutes.invalid) {
              <small role="alert">Enter 1–600 minutes.</small>
            }
          </label>
        </div>
        <ngx-tags-chips-editor formControlName="tags" />
      </section>
      <aside class="lab__card lab__panel lab__stack">
        <span class="lab__kicker">Lab preview</span>
        <h2>{{ c.title.value || 'Untitled lab' }}</h2>
        <p>{{ directory.name(c.workshopId.value) || 'Choose a workshop' }}</p>
        <div class="lab__row">
          <span class="lab__chip">{{
            c.difficulty.value === 'intro' ? 'Introductory' : (c.difficulty.value | titlecase)
          }}</span>
          @if (c.estimatedMinutes.value) {
            <span class="lab__chip">{{ c.estimatedMinutes.value }} min</span>
          }
        </div>
        <h2 class="lab__line">After you create the lab</h2>
        @for (step of steps; track step) {
          <div class="lab__row">
            <span class="lab__kicker">0{{ $index + 1 }}</span> {{ step }}
          </div>
        }
        @if (vm.error()) {
          <p role="alert">{{ vm.error() }}</p>
        }
        <button type="submit" class="lab__primary" [disabled]="vm.saving()">
          {{ vm.saving() ? 'Creating…' : 'Create and open editor →' }}</button
        ><small class="lab__muted">Your draft stays private until you publish.</small>
      </aside>
    </form>
  `,
  styles: [
    `
      form {
        align-items: stretch;
      }
      button {
        margin-top: auto;
      }
    `,
  ],
})
export class CodingLabCreatePage {
  readonly vm = inject(CodingLabCreateViewModel);
  readonly c = this.vm.form.controls;
  readonly directory = inject(WorkshopDirectory);
  readonly steps = [
    'Describe the problem and add hints.',
    'Write starter and reference code.',
    'Add sample and hidden tests.',
    'Verify the solution and publish.',
  ];
}
