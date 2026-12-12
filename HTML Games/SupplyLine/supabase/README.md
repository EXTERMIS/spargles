# Supabase setup

1. Create a Supabase project and enable anonymous sign-ins in its Authentication settings.
2. Run [`setup.sql`](./setup.sql) in the project's SQL Editor.
3. From this folder's parent directory, link and deploy the Edge Function:

   ```sh
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   supabase functions deploy match
   ```

4. Put the project's URL and publishable key in [`supabase-config.js`](../supabase-config.js).
5. Host the web app as usual. The publishable key is intended for browser use; never put a service-role key in the web app.

Anonymous identity is kept in the browser's Supabase session. Rejoining a match works in that same browser session; clearing browser storage or switching devices creates a different player identity.
