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
