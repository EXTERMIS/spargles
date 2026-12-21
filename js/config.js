/* Connects the forum to your Supabase project (the same project your accounts are in).
   Fill in the first two values: Supabase dashboard -> Project Settings -> API.
   Both are meant to be public, so it is fine for them to be in this file.
   NEVER put the "service_role" or "secret" key here. */
window.SPARGLES_SUPABASE = {
  url: "https://wzglbwbxbbwwqtulwmah.supabase.co",           // looks like https://abcdefghijklmnop.supabase.co
  anonKey: "sb_publishable_K81NtF6IW4zXX34tE9-5Hg_mAjZroqW",  // the "anon" (public) key, or the "publishable" key (sb_publishable_...)
  signupUrl: ""                                 // optional: a page where people can create an account, e.g. "https://spargles.com/signup". Leave "" to hide the link.
};
