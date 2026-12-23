import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { of, Subject } from 'rxjs';
import { CodingLabsApiClient } from '../../../../../../src/app/features/coding-labs/api/coding-labs-api-client.service';
import { LabEntity } from '../../../../../../src/app/features/coding-labs/models/coding-labs.models';
import { CodingLabsCatalogViewModel } from '../../../../../../src/app/features/coding-labs/pages/catalog/coding-labs-catalog.view-model';

describe('Catalog view model request recovery', () => {
  it('cancels an older search so it cannot replace newer results', () => {
    const oldRequest = new Subject<LabEntity[]>();
    const latestRequest = new Subject<LabEntity[]>();
    const api = {
      listLabs: jasmine.createSpy().and.returnValues(oldRequest, latestRequest),
    };
    TestBed.configureTestingModule({
      providers: [
        { provide: CodingLabsApiClient, useValue: api },
        {
          provide: ActivatedRoute,
          useValue: { queryParamMap: of(convertToParamMap({})) },
        },
        {
          provide: Router,
          useValue: { navigate: jasmine.createSpy() },
        },
        {
          provide: MatSnackBar,
          useValue: { open: jasmine.createSpy() },
        },
      ],
    });
    const page = TestBed.runInInjectionContext(() => new CodingLabsCatalogViewModel());
    page.reload();
    oldRequest.error(new Error('late failure'));
    expect(page.error()).toBeNull();
    expect(page.loading()).toBeTrue();
    latestRequest.next([]);
    latestRequest.complete();
    expect(page.loading()).toBeFalse();
    expect(page.error()).toBeNull();
  });
});

describe('Catalog selection', () => {
  it('changes page and discards details from a previous selection', () => {
    const labs = Array.from({ length: 9 }, (_, i) => ({
      _id: String(i),
      tags: ['shared', i % 2 ? 'arrays' : 'strings'],
      currentDraftVersionId: 'v' + i,
    }));
    const old = new Subject<unknown[]>();
    const api = {
      listLabs: () => of(labs),
      listVersions: (id: string) =>
        id === '0' ? old : of([{ _id: 'v' + id, isDraft: true, versionNumber: 3 }]),
    };
    TestBed.configureTestingModule({
      providers: [
        { provide: CodingLabsApiClient, useValue: api },
        { provide: ActivatedRoute, useValue: { queryParamMap: of(convertToParamMap({})) } },
        { provide: Router, useValue: { navigate: jasmine.createSpy() } },
      ],
    });
    const vm = TestBed.runInInjectionContext(() => new CodingLabsCatalogViewModel());
    expect(vm.visible().length).toBe(7);
    vm.showPage(1);
    old.next([]);
    expect(vm.visible().length).toBe(2);
    expect(vm.selected()?._id).toBe('7');
    expect(vm.draft()?.versionNumber).toBe(3);
    expect(vm.tags()).toEqual(['arrays', 'shared', 'strings']);
    vm.resize(true);
    expect(vm.visible().length).toBe(4);
    expect(vm.visible()).toContain(vm.selected()!);
    expect(vm.pageCount()).toBe(3);
    vm.sort();
    vm.resize(false);
    expect(vm.page()).toBe(0);
    expect(vm.selected()?._id).toBe('8');
  });
});
