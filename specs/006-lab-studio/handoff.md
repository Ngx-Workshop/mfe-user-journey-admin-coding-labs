# Coding Labs Editor handoff

The remote now follows the [admin designs](https://www.figma.com/design/v0kXPnSMndXtWj4t5h24c0/NGX-Workshop?node-id=103-873) across the catalog, creation, authoring, verification, learner preview, review, release history and archive flow. Existing route exports and coding lab service contracts remain intact. Workshop names come from the host documents gateway with an ID fallback.

The service owns draft conflicts, code execution and immutable publication. Client checks guide authors to missing fields or failed cases. The learner preview excludes reference code and hidden tests. Use fixtures for writes and a preexisting draft for read-only deployment checks.

## Local verification

- Layout and architecture checks passed. Component length remains advisory.
- All 40 Jasmine tests passed with Angular AOT and a temporary JSDOM runner. The local ChromeHeadless command stopped during build before providing a test result.
- Production compilation emitted the federation entry and third-party licenses. The npm clean install dry run passed offline.

## Beta UI review · 2026-12-22

Keep workshop ID lookup and free text tag filtering. Suggest known tags and expose four mobile cards per page while preserving the selection on resize. Match status colors and spacing, bound long prompt panels and place Add hint beside the numbered list.

The production build and layout check passed. Tests ran with Angular AOT and Jasmine in JSDOM because local browser serving was unavailable. All 40 Jasmine checks and the architecture check passed. Selection, tag suggestions and page size changes are covered. No lab was saved, verified or published on beta.

The shared header owns the 72px navigation bar and active menu. The admin shell resets scroll between authoring paths. Service contracts are unchanged.
