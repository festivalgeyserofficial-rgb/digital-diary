/* Digital Diario — banche di idee e struttura di base.
   Tutto il testo qui è modificabile: aggiungi o togli idee liberamente. */
(window.DD_LANGS ||= {}).it = { name: 'Italiano', short: 'IT', locale: 'it-IT', ui: {}, data: {

  /* Le 10 domande giornaliere del metodo (Parte 3) */
  defaultQuestions: [
    "Quali sono state tre cose meravigliose che sono accadute ieri?",
    "Quali difficoltà ho superato ieri?",
    "Quali sono le tre cose per cui sono grato questa mattina?",
    "Qual è il mio obiettivo di oggi?",
    "Chi sarò diventato da qui a 5 anni?",
    "In che modo avrei potuto rendere ieri una giornata migliore?",
    "Cosa mi ha fatto sorridere ieri?",
    "Quali sono le tre attività che faranno di oggi una giornata grandiosa?",
    "Con che azione realizzerò il mio obiettivo di oggi?",
    "Pensieri magici?"
  ],

  questionIdeas: {
    "Gratitudine": [
      "Chi mi ha aiutato di recente e come posso ringraziarlo?",
      "Quale piccola cosa di ieri darei per scontata, ma non lo è?",
      "Quale parte del mio corpo oggi voglio ringraziare?",
      "Quale persona mi manca e posso chiamare oggi?"
    ],
    "Focus e azione": [
      "Qual è l'unica cosa che, se fatta oggi, renderebbe tutto più facile?",
      "Cosa posso eliminare oggi dalla mia lista?",
      "Quale abitudine oggi mi avvicina ai miei obiettivi annuali?",
      "Su cosa dirò di no oggi?",
      "Qual è il primo passo, piccolissimo, che posso fare in 5 minuti?"
    ],
    "Riflessione": [
      "Cosa ho imparato ieri?",
      "Quale emozione ha guidato la mia giornata di ieri?",
      "Cosa mi sta preoccupando e cosa posso controllare davvero?",
      "Come si comporterebbe oggi la versione migliore di me?",
      "Cosa c'è di buono in quello che sta succedendo?"
    ],
    "Relazioni": [
      "A chi posso fare un gesto gentile oggi?",
      "Come posso essere più presente con le persone che amo?",
      "Con chi voglio passare del tempo di qualità questa settimana?"
    ],
    "Benessere": [
      "Come ho dormito e cosa posso fare per dormire meglio stanotte?",
      "Da 1 a 10, quanta energia ho? Cosa la alzerebbe di un punto?",
      "Come voglio muovere il mio corpo oggi?",
      "Cosa posso fare oggi solo per il piacere di farlo?"
    ],
    "Futuro e sogni": [
      "Cosa mi direbbe il me stesso del futuro, guardando la giornata di oggi?",
      "Se oggi fosse un film della mia vita, cosa urlerebbe il pubblico?",
      "Quale sogno ho messo in pausa e merita un passo oggi?",
      "Come voglio essere ricordato?"
    ]
  },

  /* Idee per le abitudini da tracciare (Parte 1) */
  habitIdeas: {
    "Corpo": ["Dormire almeno 7-8 ore", "Bere 2 litri d'acqua", "30 minuti di camminata", "Allenamento", "Stretching 10 minuti", "Mangiare leggero", "Niente alcol", "Niente zuccheri aggiunti", "Frutta e verdura a ogni pasto", "Digiuno intermittente 16 ore", "Lavare i denti 2 volte", "Integratori (Omega 3, Magnesio)"],
    "Mente": ["Lettura del Tutto al mattino", "10 minuti di meditazione", "5x4 respiri profondi", "Leggere 10 pagine", "Scrivere il diario", "15 sorrisi senza motivo", "Imparare qualcosa di nuovo", "Ascoltare un podcast"],
    "Digitale": ["Max 10 minuti di social", "Max 1 ora di chat e browser", "Niente telefono a letto", "Niente schermi dopo le 22"],
    "Crescita e lavoro": ["Preparare la giornata la sera prima", "Lavorare al mio progetto", "Scrivania in ordine", "Una task difficile prima delle 10", "Controllare le spese", "Contattare 5 potenziali clienti"],
    "Relazioni": ["Un gesto d'amore", "Giocare con i figli", "Chiamare un amico o un familiare", "Cena senza telefono", "Fare un complimento sincero"],
    "Hobby e gioia": ["10 minuti di pianoforte", "10 minuti di scacchi", "Disegnare o suonare", "Stare un po' all'aria aperta", "Ascoltare un album intero"]
  },

  /* Sezioni del "Tutto" (Parte 2). type: list | grouped | goals | text | wants | done */
  tuttoSections: [
    { id: "obiettivi", title: "Obiettivi annuali", type: "grouped",
      hint: "Le mete concrete dei prossimi 12 mesi. Sii specifico, scrivi al presente, 3-5 per area, e collega ognuno a un perché.",
      groups: ["Salute e benessere", "Crescita personale", "Relazioni", "Tempo libero"],
      ideas: ["Corro 10 km senza fermarmi", "Leggo 12 libri", "Mi alleno 3 volte a settimana", "Imparo una nuova lingua", "Passo una serata a settimana con la famiglia senza telefono", "Faccio un viaggio in un posto nuovo", "Avvio un hobby creativo", "Risparmio il 10% di ogni stipendio", "Dono il sangue", "Entro in un gruppo di corsa", "Faccio un breve ritiro spirituale", "Riduco lo screen time"] },
    { id: "iosono", title: "Io sono", type: "grouped",
      hint: "Le qualità e gli atteggiamenti che vuoi incarnare ogni giorno. Scegline una ventina dalla lista o aggiungi le tue.",
      groups: ["Energia e vitalità", "Focus e disciplina", "Resilienza e grinta", "Serenità ed equilibrio", "Relazioni e cuore aperto", "Crescita e conoscenza"],
      ideas: "qualities" },
    { id: "valori", title: "Top 5 valori", type: "list", max: 5,
      hint: "Ciò che conta di più per te e guida le scelte fondamentali. Più generici e meno numerosi delle qualità.",
      ideas: "values" },
    { id: "amo", title: "Cose che amo, che mi piacciono e che mi rendono felice", short: "Cose che amo", type: "grouped",
      hint: "Il tuo scrigno di gioia. Sii specifico: non \"il mare\" ma \"una corsa sul mare all'alba\". Rileggila quando sei giù.",
      groups: ["Persone e momenti speciali", "Esperienze e luoghi", "Passioni e attività", "Musica, libri, film e arte", "Piccoli piaceri quotidiani"],
      ideas: ["Una colazione lenta in hotel", "I viaggi in treno", "Una chiacchierata con un vecchio amico", "Il profumo del mare", "Cantare a squarciagola in macchina", "Rilassarmi in giardino", "Una meditazione sul mare", "Il suono della pioggia sul tetto", "Un film che conosco a memoria", "Le cicale d'estate", "Una doccia all'aperto", "Il primo caffè del mattino"] },
    { id: "voglio", title: "Io voglio", type: "wants",
      hint: "Traguardi a breve termine (30-90 giorni) collegati agli obiettivi annuali. Da 3 a 7 alla volta, con una scadenza. Quando ne raggiungi uno, spuntalo: finisce in \"Raggiunto\" con la data.",
      ideas: ["Correre 10 km senza fermarmi entro fine mese", "Fare una colazione sana ogni mattina per 30 giorni", "Finire un corso online entro due mesi", "Contattare tre vecchi amici e organizzare una cena", "Risparmiare 200 € entro fine mese", "Allenarmi 3 volte a settimana per 60 giorni", "Leggere 2 libri entro il 30 del mese prossimo"] },
    { id: "raggiunto", title: "Io voglio (raggiunto)", type: "done",
      hint: "La tua bacheca delle vittorie, dalla più recente. Ricordati che stai avanzando, passo dopo passo." },
    { id: "scopo", title: "Qual è il mio vero scopo nella vita", short: "Scopo", type: "text",
      hint: "L'impatto positivo che vuoi lasciare nel mondo. Quali attività ti fanno sentire vivo? Quali cause ti toccano? In cosa sei portato? Come vorresti essere ricordato?",
      ideas: ["Desidero costruire qualcosa che porti felicità e valore reale alle persone.", "Voglio essere un esempio per chi amo, mostrando che la felicità è un modo di vivere.", "Pratico la gentilezza come scelta consapevole, sapendo che anche i gesti più piccoli lasciano un segno.", "Il mio successo non si misura solo nei traguardi, ma nella capacità di tenere unita e felice la mia famiglia.", "Aiuto tre persone con gesti alla mia portata e chiedo loro di fare lo stesso."] },
    { id: "viaggi", title: "I miei viaggi più belli", type: "list",
      hint: "Non solo \"New York 2025\": aggiungi un dettaglio emotivo e le persone che erano con te. Valgono anche le gite di un giorno.",
      ideas: ["Islanda, 2022 – L'aurora boreale vista per la prima volta", "Roma – La prima volta davanti al Colosseo, gelato al pistacchio in mano", "Cammino di Santiago – 120 km di silenzio e incontri", "Weekend in Toscana – Vino tra colline dorate", "Venezia – Perdersi nei vicoli senza turisti"] },
    { id: "momenti", title: "I miei momenti più belli", type: "grouped",
      hint: "I ricordi che ti fanno sorridere, emozionare, ridere fino alle lacrime. Segui l'emozione, non la logica. Anche i momenti buffi.",
      groups: ["Famiglia e affetti", "Musica e concerti", "Sport e imprese personali", "Viaggi e avventure", "Ricordi d'infanzia", "Momenti divertenti", "Persone che stimo"],
      ideas: ["La prima colazione in terrazza guardando il mare all'alba", "Quel pranzo improvvisato con gli amici finito a cantare al tramonto", "La mia prima mezza maratona", "Un pomeriggio d'estate su un'amaca", "Il primo capodanno lontano da casa", "Il giorno in cui è nato/a…"] },
    { id: "umore", title: "Modi per cambiare stato d'animo in meglio, subito", short: "Cambiare umore", type: "list", numbered: true,
      hint: "Cosa ti ha fatto passare da \"giornata storta\" a \"ok, si riparte\"? Usa sensi e corpo, mescola cose immediate e cose più lunghe. Il banale funziona.",
      ideas: ["Fare un breve giro in auto", "Ascoltare la mia playlist \"energia immediata\"", "Passeggiata di 10 minuti", "Bere una tisana calda", "Due minuti di respirazione profonda", "Chiamare un amico", "Mettere in ordine la scrivania", "Scrivere 3 cose belle delle ultime 24 ore", "Guardare un video divertente", "Una doccia calda", "Suonare uno strumento", "Aprire la finestra e respirare", "Mangiare un frutto", "Completare una task sospesa", "Buttare via vestiti che non uso più", "Aiutare qualcuno", "Dormire"] },
    { id: "frasi", title: "Frasi e domande", type: "list",
      hint: "Le piccole ancore che ti riportano in rotta. Annotale al volo, anche quelle dure o provocatorie, e tieni quelle che cambiano davvero come agisci.",
      ideas: "phrases" }
  ],

  qualities: ["Accogliente","Calmo","Disciplinato","Gentile","Motivazionale","Rispettabile","Tollerante","Affettuoso","Caloroso","Efficiente","Gioioso","Onesto","Rispettoso","Tranquillo","Affidabile","Competente","Empatico","Impeccabile","Onnipotente","Sensato","Umile","Altruista","Concentrato","Energico","Incisivo","Ordinato","Sensibile","Valoroso","Ambizioso","Consapevole","Energizzante","Ineluttabile","Organizzato","Sereno","Vibrante","Amichevole","Coraggioso","Entusiasta","Intelligente","Ottimista","Sicuro","Virtuoso","Amorevole","Corretto","Equanime","Intraprendente","Perspicace","Sincero","Visionario","Appagato","Costante","Equilibrato","Intrepido","Positivo","Sobrio","Vivace","Appassionato","Creativo","Esuberante","Intuitivo","Premuroso","Solidale","Volenteroso","Attento","Curato","Fedele","Leale","Propositivo","Sorridente","Zelante","Attivo","Curioso","Felice","Libero","Prudente","Sostenibile","Audace","Deciso","Fidato","Luminoso","Realista","Spiritoso","Autonomo","Determinato","Fiducioso","Lungimirante","Responsabile","Spontaneo","Benevolo","Dettagliato","Flessibile","Metodico","Riconoscente","Tattico","Brillante","Dinamico","Forte","Motivato","Rilassato","Tenace"],

  values: ["Amore","Crescita personale","Giustizia","Perseveranza","Autenticità","Empatia","Gratitudine","Responsabilità","Compassione","Equilibrio","Lealtà","Rispetto","Coraggio","Fiducia","Libertà","Semplicità","Creatività","Generosità","Onestà","Umiltà","Felicità","Determinazione","Positività","Appagamento","Gentilezza","Famiglia","Salute","Avventura","Saggezza","Serenità"],

  phrases: ["Quali piccole abitudini oggi mi permetteranno di raggiungere i miei obiettivi domani?","Immagina solo…","Cosa ti suggerirebbe di fare il te stesso del futuro?","Se tu fossi il protagonista di un film della tua vita, cosa ti urlerebbe di fare il pubblico?","Sono grato della mia salute.","Questa è la tua vita: smetti di preoccuparti per nulla e goditela!","Cosa c'è di buono in quello che sta succedendo?","Sorridi molto ogni giorno, anche senza motivo.","Respira.","C'è un modo.","Il futuro a cui tanto aspiri è oggi: vivi il presente.","Cosa posso fare meglio oggi rispetto a ieri?","Sii il cambiamento che vuoi vedere nel mondo.","Non sprecare questa giornata, non tornerà mai più.","È il pensiero, non l'evento, che ci rende tristi.","Rimanda il piacere che non ti porta ai tuoi obiettivi.","E se?","Se non hai tempo per l'esercizio, troverai tempo per la malattia.","Come posso aiutarti?","Non fermarti quando sei stanco, fermati quando hai finito.","La vittoria è celebrata nella luce, ma è vinta nell'oscurità.","Accetta quello che non puoi cambiare, cambia ciò che non puoi accettare.","Mi darà felicità nel lungo periodo?","Come posso sfruttare questa situazione?","Troverò sempre un modo se mi impegnerò.","Non ti disunire.","Un problema scritto è un problema risolto a metà."],

  /* Banca di mantra per stato emotivo */
  mantraIdeas: {
    stress: { label: "Stress", p: ["È molto probabile che l'evento temuto accada? No.", "Questo pensiero mi sta aiutando o è inutile?", "Sto vivendo il presente o sto anticipando un futuro improbabile?", "Una cosa alla volta. Adesso solo questa.", "Respiro lento: inspiro quattro, espiro sei.", "Ho superato giornate peggiori di questa.", "Non devo risolvere tutto oggi."] },
    sadness: { label: "Tristezza", p: ["Un piccolo cambio di prospettiva può cambiare tutto.", "Non è la realtà a ferirmi, ma il modo in cui la guardo.", "La bellezza esiste ovunque, anche ora. Basta saperla cogliere.", "Ogni situazione ha più angolazioni: ne cerco una che mi faccia stare meglio.", "Anche questa passerà, come sono passate le altre.", "Mi tratto come tratterei il mio migliore amico.", "Oggi scelgo di vedere ciò che di positivo c'è attorno a me."] },
    anger: { label: "Rabbia", p: ["La rabbia è un'illusione di controllo; il vero potere è lasciarla andare.", "Non c'è nessun vantaggio nell'arrabbiarmi. Posso scegliere un altro pensiero.", "Ciò che mi irrita ora sarà irrilevante tra poco.", "La calma è una scelta. La faccio mia, adesso.", "Guardo il problema con distacco e cerco soluzioni, non ostacoli.", "Prima respiro, poi rispondo.", "La mia mente è libera, il mio tempo è prezioso: non lo spreco nella rabbia."] },
    rumination: { label: "Rimuginare", p: ["Pensare troppo non cambia il passato né crea il futuro. Mi concentro sull'oggi.", "Se una soluzione esiste, la troverò. Se non esiste, perché pensarci ancora?", "Ogni minuto passato a rimuginare è un minuto tolto alla mia pace.", "Lasciar andare non è debolezza, è libertà.", "Il presente è l'unico momento reale.", "Le risposte arrivano nella calma, non nell'ansia.", "Scrivo il pensiero sul diario e lo lascio lì."] },
    sport: { label: "Fatica nello sport", p: ["Sto sfidando me stesso oggi. Posso farlo.", "Ogni passo mi rende più forte, dentro e fuori.", "Quando sembra difficile, è lì che devo dare il massimo.", "La mia determinazione è più grande della fatica che sento.", "Mantengo il mio ritmo. So di poterlo gestire fino alla fine.", "Rilassa le spalle, sei già stato qui.", "Quanto lo vuoi davvero?", "Le crisi come arrivano, passano."] },
    anxiety: { label: "Ansia", p: ["Sono al sicuro, qui e ora.", "Nomino cinque cose che vedo, quattro che sento, tre che ascolto.", "L'ansia è un'onda: sale, ha un picco e scende.", "Non sono i miei pensieri, sono chi li osserva.", "Posso sentirmi così e fare comunque il prossimo piccolo passo."] },
    insecurity: { label: "Insicurezza", p: ["Ho già fatto cose difficili. Posso farne un'altra.", "Non devo essere perfetto, devo essere presente.", "Il coraggio non è non avere paura, è agire lo stesso.", "Il mio valore non dipende dal giudizio degli altri.", "Ogni esperto è stato un principiante."] },
    procrastination: { label: "Procrastinazione", p: ["Cinque minuti. Solo cinque minuti e poi decido.", "Fatto è meglio di perfetto.", "Il me stesso di domani mi ringrazierà.", "Non serve motivazione per iniziare: la motivazione arriva iniziando.", "Qual è il passo più piccolo possibile? Lo faccio ora."] },
    silence: { label: "Chiudersi nel silenzio", p: ["Il silenzio non risolve nulla, crea solo distanza.", "Non ho bisogno di chiudermi per far capire come mi sento.", "Posso scegliere di comunicare invece di chiudermi.", "L'orgoglio separa, la gentilezza unisce.", "Oggi scelgo di restare aperto, oggi scelgo di amare."] }
  }
}};

Object.assign(window.DD_LANGS.it.data, {
  readWord: 'tutto',
  wizardHabits: ["Lettura del Tutto al mattino", "Bere 2 litri d'acqua", "30 minuti di camminata", "10 minuti di meditazione", "Leggere 10 pagine", "Max 10 minuti di social"],
  demo: {
    name: 'Sam',
    habits: ["Dormire almeno 7-8 ore", "Lettura del Tutto al mattino", "Bere 2 litri d'acqua", "30 minuti di camminata", "10 minuti di meditazione", "Leggere 10 pagine", "Max 10 minuti di social", "Niente alcol", "10 minuti di pianoforte", "Un gesto d'amore"],
    goals: ["Finire il progetto", "Correre 5 km", "Chiamare la nonna", "Studiare un'ora"],
    free: "Giornata piena ma bella. Ho notato che quando leggo il Tutto al mattino sono più calmo.",
    tutto: {
      obiettivi: { "Salute e benessere": ["Corro una mezza maratona", "Bevo alcol solo nelle occasioni speciali", "Faccio 3 allenamenti a settimana"], "Crescita personale": ["Leggo 12 libri", "Imparo le basi dello spagnolo"], "Relazioni": ["Una cena al mese con i vecchi amici", "Un weekend al mese senza telefono con la famiglia"], "Tempo libero": ["Faccio un viaggio in camper", "Suono un brano completo al pianoforte"] },
      iosono: { "Energia e vitalità": ["Sorridente", "Energico", "Entusiasta"], "Focus e disciplina": ["Curioso", "Presente", "Disciplinato", "Deciso"], "Resilienza e grinta": ["Tenace", "Coraggioso", "Costante"], "Serenità ed equilibrio": ["Sereno", "Empatico", "Umile"] },
      valori: { _: ["Felicità", "Determinazione", "Gentilezza", "Famiglia", "Libertà"] },
      amo: { "Persone e momenti speciali": ["Mia sorella che ride", "Una chiacchierata lunga con un amico"], "Esperienze e luoghi": ["Una corsa sul mare all'alba", "I viaggi in treno", "La colazione degli hotel"], "Musica, libri, film e arte": ["Il pianoforte", "I festival estivi", "Il film \"Interstellar\""], "Piccoli piaceri quotidiani": ["Il primo caffè in silenzio", "Le cicale d'estate"] },
      voglio: { _: ["Correre 10 km senza fermarmi entro fine mese", "Leggere 2 libri entro il 31", "Organizzare una cena con tre vecchi amici"] },
      scopo: "Desidero costruire qualcosa che porti felicità e valore reale alle persone.\nPratico la gentilezza come scelta consapevole, sapendo che anche i gesti più piccoli lasciano un segno.",
      viaggi: { _: ["Islanda – L'aurora boreale vista per la prima volta, mani congelate e cuore caldissimo", "Cammino di Santiago – 120 km di silenzio e incontri incredibili"] },
      momenti: { "Famiglia e affetti": ["Il pranzo improvvisato in campagna finito a cantare al tramonto"], "Sport e imprese personali": ["Il traguardo della prima mezza maratona"] },
      umore: { _: ["Fare un breve giro in auto", "Bere una tisana alla menta", "Suonare il pianoforte", "Chiamare un amico", "Passeggiata di 10 minuti"] },
      frasi: { _: ["Cosa ti suggerirebbe di fare il te stesso del futuro?", "C'è un modo.", "Non fermarti quando sei stanco, fermati quando hai finito.", "Il futuro a cui tanto aspiri è oggi: vivi il presente."] }
    },
    done: [["Colazione sana ogni giorno per 30 giorni", 12], ["Risparmiare 200 € in un mese", 40]]
  }
});

window.DD_LANGS.it.ui = {
  appName: 'Digital Diario', language: 'Lingua',
  tab_oggi: 'Oggi', tab_calendario: 'Calendario', tab_tutto: 'Tutto', tab_mantra: 'Mantra', tab_personalizza: 'Personalizza',
  saveFail: 'Non riesco a salvare in questo browser: esporta un backup.', undo: 'Annulla', saved: 'Salvato',
  hello: 'Ciao, oggi è', helloName: 'Ciao {name}, oggi è', viewing: 'Stai guardando', futurePage: 'Pagina futura',
  prevDay: 'Giorno precedente', nextDay: 'Giorno successivo', pickDay: 'Scegli un giorno', backToday: 'Torna a oggi',
  habitsDone: 'Abitudini completate', xOfY: '{x} su {y}', habitsLower: 'abitudini',
  readTutto: 'Leggi il tuo Tutto', rereadTutto: 'Rileggi il tuo Tutto',
  dailyQuestions: 'Domande giornaliere', changeQuestions: 'Cambia le domande', noQuestions: 'Nessuna domanda.', addSome: 'Aggiungine qualcuna',
  habits: 'Abitudini', manageHabits: 'Gestisci abitudini', inARow: '{n} di fila', inARowTitle: 'Giorni di fila',
  noHabits: 'Non hai ancora abitudini da tracciare.', pickSome: 'Scegline qualcuna dalle idee.',
  onlyToday: 'Solo per oggi', onlyTodayPh: "Un'attività da fare solo oggi", remove: 'Togli', add: 'Aggiungi',
  freeThoughts: 'Pensieri liberi', freePh: 'Pensieri, dubbi, riflessioni a mano libera…',
  printThis: 'Stampa questa pagina', printBlank: 'Stampa pagine vuote', taskRemoved: 'Attività tolta',
  mantraPrefix: 'Mantra', tuttoEmpty: 'Il tuo Tutto è ancora vuoto. Comincia dalla sezione Tutto: bastano poche righe.',
  close: 'Chiudi', myTutto: 'Il mio Tutto', readerIntro: 'Leggi con calma: ti ricorda chi sei, cosa vuoi e perché vale la pena alzarsi dal letto.',
  didRead: 'Ho letto il mio Tutto', readTicked: 'Fatto: "{name}" spuntata', goodStart: 'Ottimo inizio di giornata',
  youWrote: 'hai scritto', prevMonth: 'Mese precedente', nextMonth: 'Mese successivo', today: 'Oggi',
  statToday: 'oggi', stat7: 'ultimi 7 giorni', statMonth: 'questo mese', stat80: "giorni di fila sopra l'80%",
  less: 'Meno', more: 'Più', pagesWritten: '{n} pagine scritte in tutto. Tocca un giorno per aprirlo.',
  last30: 'Le tue abitudini negli ultimi 30 giorni', noHabitsStats: 'Aggiungi delle abitudini in Personalizza per vedere qui le statistiche.',
  readingMode: 'Modalità lettura', print: 'Stampa',
  tuttoLead: 'Il documento che rileggi ogni mattina: chi sei, cosa vuoi, cosa ami. È un lavoro in corso: scrivi, cancella, modifica, aggiungi. Tocca una riga per modificarla.',
  sections: 'Sezioni', newSection: 'Nuova sezione', addOwnSection: 'Aggiungi una sezione tua',
  addOwnSectionHint: 'Il Tutto cresce con te: aggiungi le categorie che ti servono (es. "Persone che stimo", "Libri che mi hanno cambiato").',
  newSectionPh: 'Nome della nuova sezione', create: 'Crea', howTo: 'Come compilarla', deleteSection: 'Elimina sezione',
  purposePh: 'Scrivi qui la tua missione personale…', backToWants: 'Riporta in Io voglio', delete: 'Elimina',
  doneEmpty: 'Ancora vuota: quando spunti un obiettivo in "Io voglio" arriva qui con la data.', doneAddPh: 'Aggiungi un traguardo già raggiunto',
  general: 'Generale', sectionEmpty: 'Ancora vuota. Scrivi la prima riga o prendi spunto dalle idee.', addPh: 'Aggiungi…',
  category: 'Categoria', newCategory: 'Nuova categoria', newCategoryPh: 'Es. Sport e imprese personali', ideas: 'Idee',
  wantsPh: 'Un traguardo con una scadenza, es. entro fine marzo', reached: 'Raggiunto', ideasToStart: 'Idee per iniziare',
  ideasHintGrouped: "Scegli la categoria qui sopra, poi tocca un'idea per aggiungerla.", ideasHint: "Tocca un'idea per aggiungerla. Poi modificala con parole tue.",
  maxN: 'Massimo {n}: togline uno prima di aggiungerne un altro', itemDeleted: 'Voce eliminata',
  reachedToast: 'Raggiunto! Spostato nella bacheca delle vittorie', sectionDeleted: 'Sezione eliminata',
  mantraLead: "Frasi di pronto intervento: le leggi quando un'emozione ti porta fuori rotta, per reinquadrare la situazione.",
  howFeel: 'Come ti senti adesso?', mantraEmpty: 'Crea il tuo primo mantra qui sotto: poi comparirà qui come pulsante di pronto intervento.',
  noPhrases: 'Nessuna frase ancora.', mantraPh: 'Una frase che ti aiuta a uscirne', tapToAdd: 'Tocca per aggiungere',
  newMantra: 'Nuovo mantra', newMantraHint: 'Da quale stato emotivo vuoi allontanarti? Scegli tra questi (con frasi già pronte da cui partire) o scrivine uno tuo.',
  newMantraPh: 'Es. Gelosia, Paura di sbagliare…', phraseDeleted: 'Frase eliminata', mantraDeleted: 'Mantra eliminato',
  nextPhrase: 'Prossima frase', restart: 'Ricomincia', feelBetter: 'Sto meglio, chiudi', sosHint: 'Leggila lentamente, ad alta voce se puoi. Respira.',
  persLead: 'Il diario deve essere al tuo servizio, non un peso. Cambia domande e abitudini quando vuoi: lo storico resta.',
  languageHint: "Cambia la lingua dell'app e delle idee proposte. Quello che hai già scritto resta com'è.",
  yourName: 'Il tuo nome', namePh: 'Come ti chiami?', save: 'Salva',
  habitsToTrack: 'Abitudini da tracciare', habitsHint: 'Ogni giorno le trovi nella pagina di Oggi da spuntare. Se ne togli una, lo storico resta nel calendario.',
  moveUp: 'Sposta su', moveDown: 'Sposta giù', noHabitsYet: 'Nessuna abitudine. Scegline dalle idee qui sotto.',
  newHabitPh: 'Nuova abitudine, es. 10 minuti di lettura', removedHabits: 'Abitudini tolte ({n})', removedOn: 'tolta il {d}', restore: 'Rimetti',
  questionsHint: 'Non serve rispondere a tutte: anche due o tre domande ben scelte fanno una grande differenza.',
  newQuestionPh: 'Scrivi una tua domanda', methodQuestions: 'Le 10 domande del metodo',
  printHint: 'Preferisci la carta? Stampa le pagine giornaliere con le tue domande e abitudini e mettile nel raccoglitore ad anelli.',
  blankDaily: 'Pagine giornaliere vuote', backupPrivacy: 'Backup e privacy',
  privacyHint: 'Tutto quello che scrivi resta solo in questo browser, su questo dispositivo: nessun server, nessun account. Esporta un backup ogni tanto e importalo per spostare il diario su un altro dispositivo.',
  notSaving: 'Attenzione: questo browser non sta salvando. Esporta subito un backup.',
  exportBackup: 'Esporta backup', importBackup: 'Importa backup', deleteAll: 'Cancella tutto',
  footer: 'Digital Diario v1.1 · metodo "Diario" in 4 parti: tracciatore di abitudini, Tutto, domande giornaliere, pensieri liberi.',
  habitRemoved: 'Abitudine tolta', questionRemoved: 'Domanda tolta (le risposte passate restano nel backup)',
  wipeTitle: 'Cancellare tutto?', wipeText: 'Diario, abitudini, Tutto e mantra verranno eliminati da questo browser. Se non hai un backup, non si potrà recuperare.',
  exportFirst: 'Prima esporta un backup', yesDelete: 'Sì, cancella', cancel: 'Annulla',
  backup: 'Backup', backupDownloaded: 'Il file {name} dovrebbe essere nei download.', backupCopyHint: 'Se non è partito, copia questo testo e salvalo in un file .json.',
  copy: 'Copia', copied: 'Copiato', copyManual: 'Seleziona e copia a mano', invalidFile: 'File non valido',
  notBackup: 'Questo file non sembra un backup di Digital Diario', imported: 'Backup importato',
  printDailyTitle: 'Stampa pagine giornaliere', printDailyHint: 'Le pagine useranno le tue domande e abitudini di oggi. Puoi metterle in un raccoglitore ad anelli.',
  withDate: 'Con la data, a partire da domani', noDate: 'Senza data', howMany: 'Quante pagine?',
  printUnavailable: 'La stampa non è disponibile qui: apri il sito nel browser',
  w0Title: 'Crea il tuo Diario', w0Lead: 'Uno strumento per abbandonare il pilota automatico e tenere ben salda la cloche: ogni giorno ti ricorda chi sei, cosa vuoi e cosa stai facendo per arrivarci.',
  part: 'Parte {n}', p1Title: 'Tracciatore di abitudini', p1Text: 'Spunti ogni giorno le azioni che vuoi rendere costanti e non rompi la catena.',
  p2Title: 'Il Tutto', p2Text: 'Obiettivi, Io sono, valori, cose che ami, scopo, ricordi, frasi e mantra da rileggere ogni mattina.',
  p3Title: 'Domande giornaliere', p3Text: 'Dieci minuti di domande per partire con energia e chiarezza.',
  p4Title: 'Pensieri liberi', p4Text: 'Uno spazio senza schema per dubbi, idee, intuizioni.',
  whatName: 'Come ti chiami?', start3: 'Inizia, ci vogliono 3 minuti', seeExample: 'Guarda un esempio', haveBackup: 'Ho già un backup',
  localOnly: 'Tutto resta nel tuo browser. Nessun account, nessun server.',
  w1Title: 'Le tue domande del mattino', w1Lead: 'Ecco le dieci domande del metodo. Togli quelle che non ti risuonano: anche due o tre bastano. Potrai cambiarle quando vuoi.',
  moreQuestionIdeas: 'Altre idee di domande',
  w2Title: 'Le abitudini da tracciare', w2Lead: 'Scegli le azioni che vuoi spuntare ogni giorno. Meglio poche e costanti che tante e abbandonate. Le cambierai quando vuoi.',
  yours: 'Le tue', addOwnHabit: 'Aggiungi una tua abitudine', nChosen: '{n} scelte',
  w3Title: 'Chi vuoi essere', w3Lead: 'Per iniziare il tuo Tutto: scegli una ventina di qualità che ti seducono come le Sirene con Ulisse, e i tuoi 5 valori.',
  openDiary: 'Apri il mio Diario', max5: 'Massimo 5 valori', back: 'Indietro', next: 'Avanti',
  diaryReady: 'Il tuo Diario è pronto', demoLoaded: 'Esempio caricato. Quando vuoi, in Personalizza puoi cancellarlo e creare il tuo.'
};
