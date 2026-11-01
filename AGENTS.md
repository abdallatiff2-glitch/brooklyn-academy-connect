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

- School contact details and WhatsApp number live in src/lib/site.ts; all WhatsApp links use waLink() so the number changes in one place.
- Admin access is granted via the user_roles table (role=admin); new sign-ups get the student role by trigger.
- Shared subtitle typography is defined globally for h2–h4 and eyebrow labels; keep their backgrounds light to preserve black text contrast.
- Password setup uses a public reset-password page and requires a recovery/invitation session; ordinary signed-in sessions cannot use that page to change passwords.
