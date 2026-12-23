import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder } from '@angular/forms';

import { ActivatedRoute, Router } from '@angular/router';
import { catchError, debounceTime, EMPTY, of, Subject, switchMap } from 'rxjs';
import { LabEntity, LabVersionEntity } from '../../models/coding-labs.models';
import { CodingLabsStore } from '../../state/coding-labs.store';
import { entityId } from '../../utils/lab-entity.utils';

@Injectable()
export class CodingLabsCatalogViewModel {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(CodingLabsStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly filtersForm = this.fb.group({
    workshopId: this.fb.control(''),
    status: this.fb.control(''),
    tag: this.fb.control(''),
    q: this.fb.control(''),
  });

  readonly page = signal(0);
  readonly ascending = signal(false);
  readonly pageSize = signal(7);
  readonly tags = signal<string[]>([]);

  resize(compact: boolean) {
    const size = compact ? 4 : 7;
    if (size === this.pageSize()) return;
    const current = this.selected();
    this.pageSize.set(size);
    const index = current ? this.labs().indexOf(current) : -1;
    const offset = this.ascending() ? this.labs().length - 1 - index : index;
    this.page.set(index < 0 ? 0 : Math.floor(offset / size));
  }
  readonly pageCount = computed(() => Math.ceil(this.labs().length / this.pageSize()));
  readonly visible = computed(() => {
    const start = this.page() * this.pageSize();
    const rows = this.ascending() ? [...this.labs()].reverse() : this.labs();
    return rows.slice(start, start + this.pageSize());
  });
  readonly selected = signal<LabEntity | null>(null);
  readonly versions = signal<LabVersionEntity[]>([]);
  readonly draft = computed(() =>
    this.versions().find(
      (v) => v.isDraft && entityId(v) === this.selected()?.currentDraftVersionId
    )
  );
  readonly release = computed(() =>
    this.versions().find((v) => entityId(v) === this.selected()?.latestPublishedVersionId)
  );
  private readonly selection = new Subject<string>();
  select(lab: LabEntity) {
    this.selected.set(lab);
    this.versions.set([]);
    this.selection.next(entityId(lab));
  }
  showPage(index: number) {
    this.page.set(index);
    const first = this.visible()[0];
    if (first) this.select(first);
    else this.selected.set(null);
  }
  sort() {
    this.ascending.update((v) => !v);
    this.showPage(0);
  }

  readonly labs = computed(() => this.store.catalog.data() ?? []);
  readonly loading = this.store.catalog.loading;
  readonly error = this.store.catalog.error;

  private readonly refresh = new Subject<void>();

  constructor() {
    this.selection
      .pipe(
        switchMap((id) => this.store.versionsFor(id).pipe(catchError(() => of([])))),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((v) => this.versions.set(v));
    this.refresh
      .pipe(
        switchMap(() =>
          this.store.loadCatalog(this.toQueryParams()).pipe(catchError(() => EMPTY))
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        const tags = this.labs().flatMap((lab) => lab.tags ?? []);
        const known = this.hasFilters() ? this.tags() : [];
        this.tags.set([...new Set([...known, ...tags])].sort());
        this.showPage(0);
      });
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.filtersForm.patchValue(
        {
          workshopId: params.get('workshopId') ?? '',
          status: params.get('status') ?? '',
          tag: params.get('tag') ?? '',
          q: params.get('q') ?? '',
        },
        { emitEvent: false }
      );
      this.reload();
    });

    this.filtersForm.valueChanges
      .pipe(debounceTime(300), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.router.navigate([], {
          relativeTo: this.route,
          queryParams: this.toQueryParams(),
          replaceUrl: true,
        });
      });
  }

  reload(): void {
    this.selected.set(null);
    this.refresh.next();
  }

  hasFilters(): boolean {
    return Object.values(this.filtersForm.getRawValue()).some(Boolean);
  }

  clearFilters(): void {
    this.filtersForm.reset({}, { emitEvent: false });
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {},
      replaceUrl: true,
    });
  }

  private toQueryParams(): Record<string, string> {
    const v = this.filtersForm.getRawValue();
    return {
      ...(v.workshopId ? { workshopId: v.workshopId } : {}),
      ...(v.status ? { status: v.status } : {}),
      ...(v.tag ? { tag: v.tag } : {}),
      ...(v.q ? { q: v.q } : {}),
    };
  }
}
