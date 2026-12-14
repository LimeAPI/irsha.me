/* Irsha Global · public site settings (safe to be public; contains NO secrets).
   apiBase: the address of your lead API (the Cloudflare Worker), e.g. "https://irsha-api.YOURNAME.workers.dev".
   Leave it empty ("") and the forms keep working through Web3Forms exactly as before.
   turnstileSiteKey: optional Cloudflare Turnstile *site* key for an invisible spam check. */
window.IRSHA_API = { base: "https://irsha-api.irsha.workers.dev", turnstileSiteKey: "" };
