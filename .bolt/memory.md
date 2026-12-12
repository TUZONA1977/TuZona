# Project memory

## Product intent & audience

- TuZona: marketplace app (Vite + React) where users publish listings, browse/detail them, and manage a personal profile with identity verification.
- Block 2 enhancements completed: owner edit/delete of listings, real identity verification flow, richer registration, account deletion.

## Brand personality & voice

- Spanish-language UI; friendly, direct tone with confirmation dialogs for destructive actions.

## Visual design & UX direction

- Shared image picker utility handles camera/gallery upload with compression (same pipeline for publish and edit).
- Reusable confirmation dialog component for destructive actions (delete listing, delete account).
- Registration UX: eye toggle for password visibility, live "passwords don't match" hint, submit disabled until form valid.
- Verification UX: thumbnails of uploaded documento/selfie, submit disabled until both loaded; status shown as "En revisión (Pendiente)" badge.

## Decisions, constraints & rationale

- Verification never auto-approves: DB migration added profile fields for document/selfie photos and a review status; only a reviewer can approve/reject (column-level security on `verificado`; users can't self-edit). Rejected users can re-upload.
- Listing edit is a dedicated new screen routed in App.tsx; reuse of publish form patterns for title, price, description, photos.
- Listing detail reuses existing `isOwner` computation to show owner-only edit/delete alongside "Confirmar venta".
- Profile row deletion does not remove the auth account; account deletion requires a server-side operation — an RPC deletes app data (listings, history, profile) and permanently logs out the user.
- Auth context exposes `perfil` / `refreshPerfil`, used to reflect real verification state after submission.
- DB uses RPCs for profile updates; perfiles has column-level permissions preventing users from editing `verificado`/`saldo`.
- Registration requires a mandatory confirm-password field.

## Open questions & assumptions

- Approval/rejection of verifications requires a manual reviewer process (no reviewer UI yet); photos sit pending until then.
- Account deletion is permanent and cannot be undone — confirm dialog is the only safeguard.