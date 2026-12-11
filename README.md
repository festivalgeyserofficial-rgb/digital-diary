# Digital Diario v2.0

Disponibile in **4 lingue**: italiano, English, español, français. La lingua si sceglie in alto a destra o nella prima schermata; all'apertura il sito usa quella del browser.

La versione digitale del metodo **"Diario"** in 4 parti:

1. **Tracciatore di abitudini**: spunti ogni giorno le tue abitudini, vedi le serie ("di fila") e le percentuali giornaliere, settimanali e mensili.
2. **Il Tutto**: obiettivi annuali, Io sono, Top 5 valori, cose che ami, Io voglio / Raggiunto, scopo, viaggi, momenti più belli, modi per cambiare umore, frasi e domande. Con idee per ogni sezione e una *modalità lettura* per la rilettura del mattino.
3. **Domande giornaliere**: le 10 domande del metodo, modificabili, con una banca di idee.
4. **Pensieri liberi**: un riquadro libero in ogni pagina.

In più: **calendario** colorato in base alle abitudini completate, **mantra** con pulsanti di "pronto intervento" per stato emotivo, **stampa** delle pagine giornaliere in A4 per il raccoglitore ad anelli, **backup** esportabile e importabile, funziona **offline** e si può installare sul telefono come app.

## Account e sincronizzazione (v2, opzionale)

Con un account gratuito il diario si salva anche nel cloud e si ritrova su telefono, tablet e computer. Funziona offline: le modifiche si sincronizzano appena si torna in rete; se due dispositivi hanno cambiato il diario nello stesso momento, l'app chiede quale versione tenere.

Si appoggia a [Supabase](https://supabase.com) (piano gratuito). Per attivarlo:

1. Crea un account su supabase.com e un nuovo progetto (regione Europa, es. Frankfurt).
2. Apri **SQL Editor → New query**, incolla il contenuto di `supabase.sql` e premi **Run**.
3. In **Authentication → URL Configuration** metti come *Site URL* l'indirizzo del sito (es. `https://TUONOME.github.io/digital-diary/`) e aggiungilo anche in *Redirect URLs*.
4. In **Project Settings → API Keys** copia *Project URL* e la chiave **publishable** (o *anon*), e incollale in `js/config.js`.

La chiave publishable è fatta per stare nel sito pubblico: i diari sono protetti dalle regole Row Level Security di `supabase.sql`, per cui ogni utente legge e scrive solo il proprio. Non mettere mai nel sito la chiave *secret* / *service_role*.

### Accesso con Google, Facebook, Apple e Yahoo

I pulsanti compaiono in base alla lista `providers` in `js/config.js`. Ognuno va attivato su Supabase in **Authentication → Sign In / Providers**, e per ognuno serve come *Redirect / Callback URL* quello che Supabase mostra (`https://PROGETTO.supabase.co/auth/v1/callback`):

- **Google**: crea un *OAuth client ID* (tipo Web application) su console.cloud.google.com → APIs & Services → Credentials, poi incolla Client ID e Secret su Supabase.
- **Facebook**: crea un'app su developers.facebook.com con "Facebook Login", poi incolla App ID e App Secret.
- **Apple**: serve l'Apple Developer Program (99 $/anno). Crea un *Services ID* con "Sign in with Apple" e una chiave, poi incollali su Supabase.
- **Yahoo**: non è tra i provider standard. Si aggiunge come provider OIDC personalizzato con identificativo `custom:yahoo`, issuer `https://api.login.yahoo.com`, e Client ID e Secret creati su developer.yahoo.com.

Togli dalla lista quelli che non attivi, altrimenti il pulsante porta a una pagina di errore.

Se `js/config.js` resta vuoto il sito funziona come la v1, solo nel browser.

## Privacy

Senza account tutto resta nel browser di chi lo usa (localStorage). Con l'account, una copia del diario sta anche nel database Supabase del proprietario del sito. Per spostare il diario su un altro dispositivo: *Personalizza → Esporta backup*, poi *Importa backup* sull'altro.

## Metterlo online gratis con GitHub Pages

1. Crea un nuovo repository **pubblico** su GitHub (es. `digital-diary`).
2. Carica tutti i file di questa cartella (anche `.nojekyll`): *Add file → Upload files*, trascina tutto, *Commit*.
3. Vai su *Settings → Pages*, in *Build and deployment* scegli **Deploy from a branch**, branch `main`, cartella `/ (root)`, *Save*.
4. Dopo un minuto il sito è su `https://TUONOME.github.io/digital-diary/`.

Funziona anche su Netlify o Cloudflare Pages (trascina la cartella, nessuna build) oppure aprendo `index.html` in locale.

## Struttura

```
index.html        la pagina
css/style.css     lo stile (anche quello di stampa)
js/i18n/it.js     testi dell'app + idee in italiano (domande, abitudini, Tutto, qualità, valori, frasi, mantra, esempio)
js/i18n/en.js     … in inglese
js/i18n/es.js     … in spagnolo
js/i18n/fr.js     … in francese
js/config.js      indirizzo e chiave pubblica di Supabase (vuoto = solo browser)
js/app.js         l'app
supabase.sql      tabella e regole di sicurezza del database
sw.js             cache per l'uso offline
manifest.json     per installarla come app
```

Per cambiare le idee proposte o un testo basta modificare il file della lingua in `js/i18n/`. Per aggiungere una quinta lingua: copia `en.js`, traducilo, cambia la prima riga (es. `.de = { name: 'Deutsch', short: 'DE', locale: 'de-DE', …`) e aggiungi il suo `<script>` in `index.html`.
