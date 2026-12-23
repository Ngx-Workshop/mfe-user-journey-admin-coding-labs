import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'ngx-lab-shell',
  host: { class: 'lab-shell ngx-design-system' },
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `<div class="lab__wrap"><router-outlet /></div>`,
  styles: [
    `
      .lab-shell {
        --rule: 1px solid var(--ngx-color-border);
        --ink: var(--ngx-color-text);
        --muted: var(--ngx-color-muted);
        --link: var(--ngx-color-secondary);
        --soft: var(--ngx-color-surface-low);
        --positive: var(--ngx-color-success);
        --danger: var(--ngx-color-error);
        --pad: clamp(16px, 3.05vw, 44px);
        --gap: clamp(14px, 1.7vw, 24px);
        --panel-radius: calc(var(--ngx-radius) + 2px);
        display: block;
        min-width: 0;
        background: var(--ngx-color-canvas);
        color: var(--ink);
        min-height: calc(100dvh - 72px);
        font: 400 16px/1.5 var(--ngx-font-body);
        overflow-wrap: anywhere;
        *,
        *::before,
        *::after {
          box-sizing: border-box;
        }
        :where(h1, h2, h3, h4, p, figure, ol, ul) {
          margin: 0;
        }
        :where(h1, h2, h3) {
          font: 400 30px/1.16 var(--ngx-font-heading);
          letter-spacing: -0.02em;
        }
        :where(button) {
          background: none;
          border: none;
          padding: 0;
          color: inherit;
          font: inherit;
        }
        :where(button:not(:disabled), summary, select) {
          cursor: pointer;
        }
        :where(button:disabled) {
          opacity: 0.55;
        }
        :where(button, a, summary, input, textarea, select):focus-visible {
          outline: 3px solid var(--link);
          outline-offset: 2px;
        }
        mat-icon {
          flex: none;
          width: 20px;
          height: 20px;
          font-size: 20px;
          vertical-align: middle;
        }
        .lab__wrap {
          margin: auto;
          max-width: 1440px;
          padding: 28px var(--pad);
        }
        .lab__card {
          min-width: 0;
          border: var(--rule);
          background: var(--ngx-color-surface);
          border-radius: var(--panel-radius);
        }
        .lab__row,
        .lab__spread,
        .lab__link,
        .lab__primary,
        .lab__outline,
        .lab__chip {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
        }
        .lab__spread {
          justify-content: space-between;
        }
        .lab__kicker {
          font: 500 13px/20px var(--ngx-font-mono);
          color: var(--link);
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        .lab__muted {
          color: var(--muted);
        }
        .lab__error,
        [role='alert'] {
          color: var(--danger);
        }
        .lab__success {
          color: var(--positive);
        }
        .lab__chip {
          display: inline-flex;
          background: var(--soft);
          border-radius: var(--ngx-radius);
          padding: 5px 11px;
          font: var(--ngx-font-label);
          font-size: 13px;
          gap: 6px;
        }
        .lab__primary,
        .lab__outline,
        .lab__link {
          justify-content: center;
          font: var(--ngx-font-label);
          gap: 7px;
          min-height: 40px;
          color: var(--link);
        }
        .lab__link:hover:not(:disabled) {
          text-decoration: underline;
          text-underline-offset: 4px;
        }
        .lab__primary,
        .lab__outline {
          min-height: 48px;
          padding: 10px 22px;
          border-radius: var(--ngx-radius);
        }
        .lab__primary {
          background: var(--ngx-color-action, var(--ngx-color-primary));
          color: var(--ngx-color-on-action, var(--ngx-color-on-primary));
          border: var(--ngx-action-border, none);
          box-shadow: var(--ngx-depth);
        }
        .lab__primary:hover:not(:disabled) {
          background: var(--ngx-color-action-hover);
        }
        .lab__outline {
          border: 1px solid var(--ngx-color-outline);
        }
        .lab__outline:hover:not(:disabled) {
          background: var(--soft);
        }
      }
    `,
    `
      .lab-shell {
        .lab__field {
          display: grid;
          gap: 8px;
          min-width: 0;
          font: var(--ngx-font-label);
        }
        .lab__input {
          font: 400 16px/1.5 var(--ngx-font-body);
          padding: 12px 15px;
          width: 100%;
          min-width: 0;
          color: var(--ink);
          background: var(--ngx-color-surface);
          border: 1px solid var(--ngx-color-outline);
          border-radius: var(--ngx-radius);
        }
        .lab__input::placeholder {
          color: var(--muted);
          opacity: 1;
        }
        select.lab__input {
          appearance: none;
        }
        select.lab__input,
        input[aria-autocomplete] {
          padding-right: 40px;
          background-image:
            linear-gradient(45deg, transparent 50%, var(--muted) 50%),
            linear-gradient(135deg, var(--muted) 50%, transparent 50%);
          background-size: 6px 6px;
          background-position:
            right 22px center,
            right 16px center;
          background-repeat: no-repeat;
        }
        @media (forced-colors: active) {
          select.lab__input {
            appearance: auto;
            background-image: none;
          }
        }
        textarea.lab__input {
          resize: vertical;
          field-sizing: content;
        }
        .lab__input.ng-touched.ng-invalid {
          border-color: var(--danger);
        }
        .lab__note {
          padding: 18px;
          border-radius: var(--ngx-radius);
          background: var(--soft);
        }

        [hidden] {
          display: none !important;
        }
        a {
          text-decoration: none;
        }
        h1 {
          font-size: clamp(30px, 3.25vw, 46px);
        }
        h2 {
          font-size: clamp(23px, 2vw, 29px);
        }
        h3 {
          font: var(--ngx-font-label);
          font-size: 18px;
        }
        .lab__heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 18px;
          margin: 6px 0 34px;
        }
        .lab__heading h1 {
          margin-top: 12px;
        }
        .lab__panel {
          padding: clamp(16px, 2vw, 28px);
        }
        .lab__stack {
          display: flex;
          flex-direction: column;
          gap: var(--gap);
          min-width: 0;
        }
        .lab__grid,
        .lab__pair {
          display: grid;
          grid-template-columns: minmax(0, var(--left, 1.6fr)) minmax(0, 1fr);
          gap: var(--gap);
          align-items: start;
        }
        .lab__pair {
          --left: 1fr;
        }
        .lab__grid > *,
        .lab__pair > *,
        .lab__spread > *,
        .lab__row > * {
          min-width: 0;
        }
        .lab__tabs {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
          border-bottom: var(--rule);
          align-items: center;
        }
        .lab__tabs button {
          font: var(--ngx-font-label);
          font-size: 16px;
          color: var(--muted);
          min-height: 56px;
          padding: 10px clamp(8px, 1.55vw, 24px);
          border-bottom: 3px solid transparent;
        }
        .lab__tabs button[aria-pressed='true'],
        .lab__tabs button:hover {
          border-color: var(--ngx-color-primary);
          color: var(--ngx-color-primary);
        }
        .lab__warning {
          color: var(--ngx-color-warning);
        }
        .lab__line {
          padding-block: 16px;
          border-top: var(--rule);
        }
        .lab__markdown {
          line-height: 1.65;
          overflow-wrap: anywhere;
        }
        .lab__markdown :where(p, ul, ol, h1, h2, h3) {
          margin-block: 10px;
        }
        .lab__markdown :where(ul, ol) {
          padding-left: 24px;
        }
        .lab__markdown a {
          color: var(--link);
          text-decoration: underline;
        }
        img,
        table,
        pre {
          max-width: 100%;
        }
        pre,
        code,
        .lab__mono {
          font: 500 15px/1.6 var(--ngx-font-mono);
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }
        pre {
          margin: 0;
          overflow: auto;
        }
        .lab__file {
          background: #2a2139;
          color: #fff;
          border-radius: var(--ngx-radius);
          overflow: hidden;
        }
        .lab__file > header {
          padding: 14px 20px;
          font: 500 15px/1.5 var(--ngx-font-mono);
        }
        .lab__file .cm-editor {
          height: 100%;
          font: 15px/1.7 var(--ngx-font-mono);
        }
        .lab__file .cm-scroller {
          overflow: auto;
        }
        dialog {
          border: var(--rule);
          border-radius: var(--panel-radius);
          width: min(92%, 618px);
          color: var(--ink);
          background: var(--ngx-color-surface);
          padding: 32px;
        }
        dialog::backdrop {
          background: rgb(15 27 52 / 52%);
        }
        @media (max-width: 940px) {
          .lab__grid {
            grid-template-columns: minmax(0, 1fr);
          }
        }
        @media (max-width: 640px) {
          .lab__pair {
            grid-template-columns: minmax(0, 1fr);
          }
          .lab__tabs button {
            font-size: 14px;
            padding: 9px 6px;
          }
          .lab__outline,
          .lab__primary {
            padding: 10px 13px;
          }
          .lab__wrap {
            padding-top: 20px;
          }
        }
        .lab__footer {
          margin-top: auto;
          border-top: var(--rule);
          padding-top: 18px;
        }
      }
      html[data-ngx-theme^='rewind'] .lab-shell.ngx-design-system {
        --panel-radius: 4px;
        --heading-scale: 0.85;
      }
    `,
  ],
})
export class LabShellComponent {}
