<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Administrative access is verified by authenticated server functions reading public.user_roles; never grant permissions from browser storage or user metadata.
- Password fields use the shared PasswordInput control so visibility toggles remain accessible and consistent across sign-in, registration and password recovery.
- DISC scoring lives only in src/lib/disc-motor.ts, copied verbatim from the mentor's official guide; AI receives finished numbers and never scores.
- Client DISC links use a random 64-hex token as the sole credential; public server functions validate it and use the admin client only for that row.
- DISC workspace stores owner-scoped JSON records with append-only revisions in Lovable Cloud; legacy browser data is imported only explicitly to avoid silently persisting sample clients.
- DISC instruments select a supported deterministic scoring engine and snapshot their authorized configuration into each assessment; editing metadata must never change the scoring tables.
- DISC AI and document extraction use server-only Responses SDK helpers; reviewed original data is separate from generated interpretations and action plans.
- App emails use the managed sendTemplateEmail helper from feature-specific server code; no email queues or generic send endpoints, to keep recipients and triggers scoped.
- DISC plan sharing uses a separate expiring, revocable capability scoped to owner and client; public reads project only the latest approved cloud plan, never assessment tokens or draft content. Sender verification snapshots display their check time; only the managed email API decides whether sending is allowed.
