import { Injectable, inject, signal } from '@angular/core';
import { WorkshopDirectoryService } from '../api/workshop-directory.service';
@Injectable({ providedIn: 'root' })
export class WorkshopDirectory {
  private readonly api = inject(WorkshopDirectoryService);
  readonly rows = signal<{ id: string; name: string; section: string }[]>([]);
  readonly loading = signal(false);
  constructor() {
    this.reload();
  }
  reload() {
    if (this.loading()) return;
    this.loading.set(true);
    this.api.list().subscribe({
      next: (rows) => {
        this.rows.set(rows);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
  name(id: string) {
    return this.rows().find((w) => w.id === id)?.name || id;
  }
}
