import { TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { WorkshopDirectory } from '../../../../../src/app/features/coding-labs/state/workshop-directory.store';
import { WorkshopPickerComponent } from '../../../../../src/app/features/coding-labs/components/workshop-picker.component';
describe('Workshop picker', () => {
  it('keeps search text separate from IDs and displays the chosen name', () => {
    const directory = {
      loading: () => false,
      name: (id: string) => (id === 'course' ? 'Arrays' : id),
      rows: () => [{ id: 'course', name: 'Arrays', section: 'TypeScript' }],
    };
    TestBed.configureTestingModule({
      providers: [{ provide: WorkshopDirectory, useValue: directory }],
    });
    const fixture = TestBed.createComponent(WorkshopPickerComponent),
      picker = fixture.componentInstance,
      control = new FormControl('');
    fixture.componentRef.setInput('control', control);
    fixture.detectChanges();
    picker.type('arr');
    expect(control.value).toBe('');
    expect(picker.matches().length).toBe(1);
    picker.choose('course');
    fixture.detectChanges();
    expect(control.value).toBe('course');
    expect(fixture.nativeElement.querySelector('input').value).toBe('Arrays');
    picker.type('6ad03e8e4d4ddb09fe8505d5');
    expect(control.value).toBe('6ad03e8e4d4ddb09fe8505d5');
  });
});
