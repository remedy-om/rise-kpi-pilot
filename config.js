/* NEDC pilot, hosted copy: where the API lives. Both values are public by design (the key only lets a browser CALL the
   nedc_ functions; every function still demands a valid session). Fill them in from the Supabase project's API settings. */
window.NEDC_CONFIG = {
  api: "https://YOUR-PROJECT-REF.supabase.co/rest/v1/rpc/",
  key: "YOUR-PUBLISHABLE-KEY",
  ai: ""          /* no model behind the hosted copy: Ask RISE answers from the scorecard data */
};
