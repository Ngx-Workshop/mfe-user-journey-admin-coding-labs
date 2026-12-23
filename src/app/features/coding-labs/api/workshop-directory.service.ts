import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { SectionsMapDto, WorkshopDto } from '@tmdjr/document-contracts';
import { catchError, from, map, mergeMap, of, switchMap, toArray } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class WorkshopDirectoryService {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/documents/navigation';
  list() {
    return this.http.get<SectionsMapDto>(this.url + '/sections').pipe(
      switchMap(({ sections }) => from(Object.values(sections))),
      mergeMap(
        (section) =>
          this.http
            .get<WorkshopDto[]>(this.url + '/workshops', { params: { section: section._id } })
            .pipe(
              map((rows) =>
                rows.map(({ _id, name }) => ({ id: _id, name, section: section.sectionTitle }))
              ),
              catchError(() => of([]))
            ),
        4
      ),
      toArray(),
      map((groups) => groups.flat().sort((a, b) => a.name.localeCompare(b.name)))
    );
  }
}
