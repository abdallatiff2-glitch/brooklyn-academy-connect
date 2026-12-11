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
- Staff cards pair verified names with imported portrait asset pointers; use uncropped images so staff faces stay visible.
- Finance uses separate fee accounts, payment ledgers, and expense records with admin-only RLS; balances are derived from payments so totals stay consistent.
- Main administrator membership is protected separately; role changes use an atomic database function and trigger enforcement, and signup never grants administrator access.
- Admissions are posted to Apps Script only through the server function; map form keys to its camelCase contract and require an explicit saved response to avoid false success notifications.
- Admissions client and server share the same required-field schema, and validation issues are shown beside their fields so incomplete applications cannot reach Apps Script.
