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

- The app is a verbatim mirror of the original 99Food static build: page HTML in src/mirror is served by route server handlers, bundles/images live in public/, and /api/* is proxied to the original Vercel backend, except PIX creation, payment status checks and coupon quotes, which run here against catalog prices so the browser cannot set the charged amount.
- Mirrored checkout entries use the catalog's client dependency graph and share transient coupon state; version changed bundles and their imports together to avoid duplicate cart instances and stale payment code.

- Mirrored payment polling uses /api/status with the payment proof; only allowlisted original tracking RPCs are forwarded, because imported server-function IDs are absent from this project.
- New PIX charges use Mangofy with server-only API Key and Store Code and signed status proofs; retain Invictus and Fruitfy for existing payment status checks so switching providers does not orphan pending payments.
