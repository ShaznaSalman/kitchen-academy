/* =========================================================
   Cloud settings. Leave url empty to keep the journal on this
   device only. See BACKEND.md for how to fill these in.

   The anon key is meant to be public: it only lets people do
   what the database's row level security allows. Never put the
   service_role key (or any other secret) in this file.
   ========================================================= */
const CLOUD_CONFIG={
  url:'https://qcayszinoqkbdoqrbedt.supabase.co',
  anonKey:'sb_publishable_kkf3ERCLFNLcpq-njB390Q_Wumkh-7R',  /* publishable key: safe to be public */
  google:false,    /* true once Google sign-in is switched on in Supabase */
  contact:'kitchen0academy@gmail.com',  /* an email address to show on the About & privacy page; leave empty to show none */
  siteUrl:'https://shaznasalman.github.io/kitchen-academy/'  /* where share links point */
};
