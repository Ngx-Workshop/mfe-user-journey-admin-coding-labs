# Implementation plan — Lab studio

Replace the bounded panel layout with a themed routed wrapper, focused inline Angular views and page models. Keep the existing shell exports, CodeMirror controls, typed forms, store command sequencing and authenticated lab API. Resolve workshop names with the documents navigation contract, with ID fallback on lookup failure. Use server-side snapshots for release history. Test verification state, privacy, validation, draft recovery, navigation and theme sizing before deployment.

## Beta UI review · 2026-12-22

Keep workshop ID lookup and free text tag filtering. Suggest known tags and expose four mobile cards per page while preserving the selection on resize. Match status colors and spacing, bound long prompt panels and place Add hint beside the numbered list.
