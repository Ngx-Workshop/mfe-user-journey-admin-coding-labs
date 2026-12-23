import { Component, ChangeDetectionStrategy, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'ngx-json-value-editor',
  template: `<label class="lab__field"
    ><span class="lab__spread"
      >{{ caption || label }} <small class="lab__kicker">JSON</small></span
    >
    <textarea
      class="lab__input lab__mono"
      rows="5"
      [disabled]="disabled"
      [value]="value"
      (input)="valueChange.emit($any($event.target).value)"
      [attr.aria-invalid]="!!error"
      spellcheck="false"
    ></textarea>
    @if (error) {
      <span role="alert">{{ error }}</span>
    }
  </label>`,
  styles: [
    `
      textarea.lab__input {
        background: var(--soft);
        min-height: 150px;
      }
      textarea[aria-invalid='true'] {
        border-color: var(--danger);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JsonValueEditorComponent {
  @Input() label = 'JSON';
  @Input() caption = '';
  @Input() value = '';
  @Input() disabled = false;
  @Input() error?: string;
  @Output() readonly valueChange = new EventEmitter<string>();
}
