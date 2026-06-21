# V1.0.3 Guided BRSM Demo

## Purpose

V1.0.3 should turn the current V1 portal into a guided BRSM customer presentation.

The runtime experience starts with two paths: BRSM / Packhouse and Grower. The presentation starts on the BRSM side, publishes a queued Preliminary Packout Report, then moves to the grower side where the newly published report appears and can be opened as a PDF.

## Runtime Tone

The customer-facing app should feel like a normal portal, not a test environment. Remove visible wording such as `demo`, `mock`, `simulated`, `not real data`, `test data`, and `placeholder` from runtime UI.

Internal docs and README safety notes must still say that public preview files need approval and that no secrets or confidential grower data belong in the repo.

## Report Story

- Receiving Report: already published and read.
- Preliminary Sizer Report: already published and new/unread.
- Preliminary Packout Report: starts in the BRSM review queue.
- Publishing the queued Packout report makes it appear for the grower.

## PDF Files

Use `public/reports/` for approved presentation PDFs. Existing `public/demo-reports/` files can be read for compatibility, but the UI must not display the word `demo`.

Do not publish files with real names or report details unless Roydon confirms they are approved for the intended public/private preview.

