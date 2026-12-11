/* Configurazione del cloud (v2).
   Lascia vuoto per usare il diario solo nel browser, come nella v1.
   Per attivare account e sincronizzazione: crea un progetto gratuito su supabase.com,
   esegui supabase.sql nel suo SQL Editor e incolla qui sotto
   Project URL e la chiave "publishable" (o "anon"), che sono pubbliche per natura:
   i dati di ognuno sono protetti dalle regole Row Level Security del database. */
window.DD_CONFIG = {
  supabaseUrl: 'https://wtjsrsgvmtcsydqqqevf.supabase.co',   // es. 'https://abcdefgh.supabase.co'
  supabaseKey: 'sb_publishable_izV7gcIiYCNFmKuDPWV0zQ_CI0lwqyg',   // es. 'sb_publishable_...'
  // Pulsanti di accesso social. Ognuno va prima attivato su Supabase
  // (Authentication -> Sign In / Providers). Yahoo e' un provider OIDC personalizzato: 'custom:yahoo'.
  // Togli dalla lista quelli che non hai attivato, altrimenti il pulsante porta a una pagina di errore.
  providers: ['google', 'facebook', 'apple', 'custom:yahoo']
};
