import { CodingLabsApiClient } from '../../../../../../src/app/features/coding-labs/api/coding-labs-api-client.service';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { WorkshopDirectory } from '../../../../../../src/app/features/coding-labs/state/workshop-directory.store';
import { FormBuilder } from '@angular/forms';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CodingLabEditorPage } from '../../../../../../src/app/features/coding-labs/pages/editor/coding-lab-editor.page';
import { CodingLabEditorViewModel } from '../../../../../../src/app/features/coding-labs/pages/editor/coding-lab-editor.view-model';
import {
  createEditorForm,
  learnerPreview,
} from '../../../../../../src/app/features/coding-labs/pages/editor/editor-form';

describe('Challenge studio layout', () => {
  const setup = () => {
    const form = createEditorForm(new FormBuilder());
    const vm = {
      form,
      lab: signal(null),
      conflict: signal(false),
      tab: signal('problem'),
      checks: signal([{ tab: 'results', label: 'Tests', ready: true }]),
      sampleJsonErrors: signal({}),
      hiddenJsonErrors: signal({}),
      labTitle: signal('Challenge'),
      versionNumber: signal(3),
      versionId: signal('draft'),
      loading: signal(false),
      busy: signal(''),
      published: signal(false),
      dirty: signal(false),
      error: signal(null),
      notice: signal(''),
      verification: signal(null),
      preview: () => learnerPreview(form),
      saveDraft: jasmine.createSpy('save'),
      verifyReference: jasmine.createSpy('verify'),
      publishDraft: jasmine.createSpy('publish'),
      addTest: jasmine.createSpy(),
      removeTest: jasmine.createSpy(),
      setJsonErrors: jasmine.createSpy(),
      beforeUnload: jasmine.createSpy(),
      hasUnsavedChanges: () => form.dirty,
    };
    TestBed.configureTestingModule({
      imports: [CodingLabEditorPage],
      providers: [
        provideRouter([]),
        { provide: WorkshopDirectory, useValue: { name: () => '' } },
      ],
    });
    TestBed.overrideComponent(CodingLabEditorPage, {
      set: { providers: [{ provide: CodingLabEditorViewModel, useValue: vm }] },
    });
    const fixture = TestBed.createComponent(CodingLabEditorPage);
    fixture.detectChanges();
    return { fixture, vm };
  };
  it('retains the same edited controls and code editor while switching sections and panels', () => {
    const { fixture, vm } = setup();
    const prompt: HTMLTextAreaElement = fixture.nativeElement.querySelector('#statement');
    const editor = fixture.nativeElement.querySelector('ngx-codemirror-editor');
    prompt.value = 'Retained problem';
    prompt.dispatchEvent(new Event('input'));
    const button = (label: string) =>
      [...fixture.nativeElement.querySelectorAll('nav button')].find(
        (b: any) => b.textContent.trim() === label
      ) as HTMLButtonElement;
    button('Code').click();
    fixture.detectChanges();
    expect(vm.form.controls.promptMarkdown.value).toBe('Retained problem');
    button('Results').click();
    fixture.detectChanges();
    button('Problem').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#statement')).toBe(prompt);
    expect(prompt.value).toBe('Retained problem');
    expect(fixture.nativeElement.querySelector('ngx-codemirror-editor')).toBe(editor);
  });
  it('wires commands and locks authoring actions after publication', () => {
    const { fixture, vm } = setup();
    const buttons = [
      ...fixture.nativeElement.querySelectorAll('.labs-journey__actions button'),
    ] as HTMLButtonElement[];
    buttons.forEach((button) => button.click());
    expect(vm.saveDraft).toHaveBeenCalledTimes(1);
    expect(vm.verifyReference).toHaveBeenCalledTimes(1);
    expect(vm.publishDraft).not.toHaveBeenCalled();
    fixture.detectChanges();
    const publish = fixture.nativeElement.querySelector('ngx-publish-review .lab__primary');
    expect(publish.textContent).toContain('Publish version 3');
    publish.click();
    expect(vm.publishDraft).toHaveBeenCalledTimes(1);
    vm.tab.set('problem');
    fixture.detectChanges();
    const current = [
      ...fixture.nativeElement.querySelectorAll('.labs-journey__actions button'),
    ] as HTMLButtonElement[];
    vm.published.set(true);
    fixture.detectChanges();
    expect(current.every((button) => button.disabled)).toBeTrue();
    current.forEach((button) => button.click());
    expect(vm.publishDraft).toHaveBeenCalledTimes(1);
  });
});

describe('Draft to diagnostic', () => {
  it('runs saved code, opens the failing hidden case and invalidates results on edit', () => {
    const api = {
      getLab: () =>
        of({ _id: 'lab', title: 'Sum', workshopId: 'arrays', currentDraftVersionId: 'draft' }),
      listVersions: () => of([{ _id: 'draft', isDraft: true }]),
      getVersion: () =>
        of({
          _id: 'draft',
          isDraft: true,
          versionNumber: 2,
          language: 'typescript',
          promptMarkdown: 'Add values',
          starterCode: 'function sum(a){}',
          referenceSolution: { code: 'function sum(a){return 6}' },
          runner: { entryFnName: 'sum', timeoutMs: 1000, memoryMb: 128 },
          sampleTests: [{ name: 'Single', kind: 'io', input: [1], expected: 1 }],
          hiddenTests: [{ name: 'Mixed signs', kind: 'io', input: [5, -8, 1], expected: -2 }],
        }),
      updateDraftVersion: () => of({ contentHash: 'saved' }),
      verifyVersion: () =>
        of({
          passed: false,
          totalTests: 2,
          passedTests: 1,
          results: [
            { suite: 'sample', name: 'Single', status: 'passed', expected: 1, actual: 1 },
            { suite: 'hidden', name: 'Mixed signs', status: 'failed', expected: -2, actual: 6 },
          ],
        }),
    };
    TestBed.configureTestingModule({
      imports: [CodingLabEditorPage],
      providers: [
        provideRouter([]),
        { provide: WorkshopDirectory, useValue: { name: () => 'Arrays' } },
        { provide: CodingLabsApiClient, useValue: api },
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ labId: 'lab' })),
            snapshot: {},
            root: {},
            url: of([]),
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(CodingLabEditorPage);
    const host: HTMLElement = fixture.nativeElement;
    const vm = fixture.componentInstance.vm;
    fixture.detectChanges();
    vm.verifyReference();
    fixture.detectChanges();
    expect(host.querySelector('ngx-verification-results aside')?.textContent).toContain(
      'Mixed signs'
    );
    expect(host.querySelector('ngx-verification-results aside')?.textContent).toContain('-8');
    host.querySelector<HTMLButtonElement>('ngx-verification-results aside button')!.click();
    fixture.detectChanges();
    expect(vm.tab()).toBe('tests');
    expect(fixture.componentInstance.tests()?.key()).toBe('hidden0');
    vm.hiddenTests.at(0).setValue({ ...vm.hiddenTests.at(0).value, expected: 0 });
    fixture.detectChanges();
    expect(vm.verification()).toBeNull();
    expect(vm.hasUnsavedChanges()).toBeTrue();
  });
});
