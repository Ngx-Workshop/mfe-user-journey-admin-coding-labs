import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { WorkshopDirectory } from '../../../../../src/app/features/coding-labs/state/workshop-directory.store';
describe('Workshop directory', () => {
  it('uses a section key, preserves other matches on partial failure and falls back to IDs', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const store = TestBed.inject(WorkshopDirectory),
      http = TestBed.inject(HttpTestingController);
    const root = '/api/documents/navigation/';
    http
      .expectOne(root + 'sections')
      .flush({
        sections: {
          a: { _id: 'angular', sectionTitle: 'Angular' },
          b: { _id: 'ts', sectionTitle: 'TypeScript' },
        },
      });
    http
      .expectOne(root + 'workshops?section=angular')
      .flush({}, { status: 503, statusText: 'Unavailable' });
    http.expectOne(root + 'workshops?section=ts').flush([{ _id: 'course', name: 'Arrays' }]);
    expect(store.name('course')).toBe('Arrays');
    expect(store.name('unavailable')).toBe('unavailable');
    expect(store.loading()).toBeFalse();
    http.verify();
  });
});
