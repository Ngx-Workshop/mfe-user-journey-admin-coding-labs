import { TestBed } from '@angular/core/testing';
import { VerificationResultsComponent } from '../../../../../../src/app/features/coding-labs/pages/editor/verification-results.component';

describe('Verification result code blocks', () => {
  it('displays false and null values without interpreting returned text as HTML', () => {
    const fixture = TestBed.createComponent(VerificationResultsComponent);
    fixture.componentRef.setInput('verification', {
      passed: false,
      passedTests: 0,
      totalTests: 2,
      durationMs: 12,
      results: [
        {
          name: 'Falsy values',
          suite: 'sample',
          status: 'failed',
          durationMs: 6,
          expected: false,
          actual: null,
        },
        {
          name: 'Text result',
          suite: 'hidden',
          status: 'failed',
          durationMs: 6,
          expected: 0,
          actual: '<img src=x onerror=alert(1)>',
        },
      ],
    });
    fixture.detectChanges();
    const values = () =>
      [...fixture.nativeElement.querySelectorAll('aside pre')].map(
        (e: HTMLElement) => e.textContent
      );
    const code = values();
    fixture.nativeElement.querySelectorAll('button.results__row')[1].click();
    fixture.detectChanges();
    code.push(...values());
    expect(code).toEqual(['false', 'null', '0', '"<img src=x onerror=alert(1)>"']);
    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    expect(fixture.componentInstance.position()).toEqual({ suite: 'hidden', index: 0 });
  });
});
