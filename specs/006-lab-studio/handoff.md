# Coding Labs Editor handoff

The remote now follows the [admin designs](https://www.figma.com/design/v0kXPnSMndXtWj4t5h24c0/NGX-Workshop?node-id=103-873) across the catalog, creation, authoring, verification, learner preview, review, release history and archive flow. Existing route exports and coding lab service contracts remain intact. Workshop names come from the host documents gateway with an ID fallback.

The service owns draft conflicts, code execution and immutable publication. Client checks guide authors to missing fields or failed cases. The learner preview excludes reference code and hidden tests. Use fixtures for writes and a preexisting draft for read-only deployment checks.

## Local verification

- Layout and architecture checks passed. Component length remains advisory.
- All 40 Jasmine tests passed with Angular AOT and a temporary JSDOM runner. The local ChromeHeadless command stopped during build before providing a test result.
- Production compilation emitted the federation entry and third-party licenses. The npm clean install dry run passed offline.
