/* Connects the forum to your Supabase project (the same project your accounts are in).
   Fill in the first two values: Supabase dashboard -> Project Settings -> API.
   Both are meant to be public, so it is fine for them to be in this file.
   NEVER put the "service_role" or "secret" key here. */
window.SPARGLES_SUPABASE = {
  url: "PASTE-YOUR-PROJECT-URL-HERE",           // looks like https://abcdefghijklmnop.supabase.co
  anonKey: "PASTE-YOUR-ANON-OR-PUBLISHABLE-KEY-HERE",  // the "anon" (public) key, or the "publishable" key (sb_publishable_...)
  signupUrl: ""                                 // optional: a page where people can create an account, e.g. "https://spargles.com/signup". Leave "" to hide the link.
};
