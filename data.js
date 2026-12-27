// Schema & date inițiale ELSA România, 100% aliniate cu theme.xml.

window.ELSA_AREAS = [
  { code: 'AA', name: 'Academic Activities', slug: '/p/academic-activities.html' },
  { code: 'C', name: 'Competitions', slug: '/p/competitions.html' },
  { code: 'S&C', name: 'Seminars & Conferences', slug: '/p/seminars-conferences.html' },
  { code: 'PD', name: 'Professional Development', slug: '/p/professional-development.html' },
  { code: 'HR', name: 'Human Resources', slug: '/p/human-resources.html' },
  { code: 'FR', name: 'Fundraising', slug: '/p/fundraising.html' },
  { code: 'FM', name: 'Financial Management', slug: '/p/financial-management.html' },
  { code: 'MKT', name: 'Marketing', slug: '/p/marketing-pr.html' },
  { code: 'PR', name: 'Public Relations', slug: '/p/marketing-pr.html' },
  { code: 'IM', name: 'Internal Management', slug: '/p/internal-management.html' },
  { code: 'BEE', name: 'Board Management, External Relations & Expansion', slug: '/p/external-relations.html' }
];

// Matrice oficială de permisiuni bazată pe adresa de email @ro.elsa.org
window.ELSA_EMAIL_PROFILES = {
  'marketing@ro.elsa.org': {
    name: 'Marketing',
    role: 'Admin',
    initials: 'MK',
    tabs: ['browser', 'cms', 'files', 'write', 'review'],
    collections: '*',
    docAreas: '*',
    articleAreas: '*',
    pageAreas: '*',
    canWriteArticles: true,
    canPublish: true,
    canAccessReview: true,
    canApproveReview: true,
    canEditInReview: true,
    isAdmin: true
  },
  'president@ro.elsa.org': {
    name: 'President',
    role: 'Admin',
    initials: 'PR',
    tabs: ['browser', 'cms', 'files', 'write', 'review'],
    collections: '*',
    docAreas: '*',
    articleAreas: '*',
    pageAreas: '*',
    defaultArea: 'BEE',
    canWriteArticles: true,
    canPublish: true,
    canAccessReview: true,
    canApproveReview: false, // Nu poate aproba/publica din Review
    canEditInReview: false,
    isAdmin: true
  },
  'publicrelations@ro.elsa.org': {
    name: 'Public Relations',
    role: 'Editor',
    initials: 'PR',
    tabs: ['browser', 'cms', 'files', 'write', 'review'],
    collections: ['dashboard', 'articles', 'pages', 'board', 'team', 'former-board', 'local-groups', 'projects', 'partners', 'documents', 'banner', 'header-footer', 'about', 'contact', 'legal', 'error404'],
    docAreas: ['PR'],
    articleAreas: '*',
    pageAreas: '*',
    canWriteArticles: true,
    canPublish: true,
    canAccessReview: true,
    canApproveReview: true,
    canEditInReview: true,
    isAdmin: false
  },
  'academicactivities@ro.elsa.org': {
    name: 'Academic Activities',
    role: 'Editor',
    initials: 'AA',
    tabs: ['browser', 'cms', 'files', 'write', 'review'],
    collections: ['dashboard', 'articles', 'pages', 'documents'],
    docAreas: ['AA'],
    articleAreas: ['AA'],
    pageAreas: ['AA'],
    canWriteArticles: true,
    canPublish: true,
    canAccessReview: true,
    canApproveReview: true,
    canEditInReview: true,
    isAdmin: false
  },
  'competitions@ro.elsa.org': {
    name: 'Competitions',
    role: 'Author',
    initials: 'C',
    tabs: ['browser', 'cms', 'files', 'write'],
    collections: ['dashboard', 'articles', 'pages', 'documents'],
    docAreas: ['C'],
    articleAreas: ['C'],
    pageAreas: ['C'],
    canWriteArticles: true,
    canPublish: false,
    canAccessReview: false,
    canApproveReview: false,
    canEditInReview: false,
    isAdmin: false
  },
  'humanresources@ro.elsa.org': {
    name: 'Human Resources',
    role: 'Author',
    initials: 'HR',
    tabs: ['browser', 'cms', 'files', 'write'],
    collections: ['dashboard', 'articles', 'pages', 'documents'],
    docAreas: ['HR'],
    articleAreas: ['HR'],
    pageAreas: ['HR'],
    canWriteArticles: true,
    canPublish: false,
    canAccessReview: false,
    canApproveReview: false,
    canEditInReview: false,
    isAdmin: false
  },
  'professionaldevelopment@ro.elsa.org': {
    name: 'Professional Development',
    role: 'Author',
    initials: 'PD',
    tabs: ['browser', 'cms', 'files', 'write'],
    collections: ['dashboard', 'articles', 'pages', 'documents'],
    docAreas: ['PD'],
    articleAreas: ['PD'],
    pageAreas: ['PD'],
    canWriteArticles: true,
    canPublish: false,
    canAccessReview: false,
    canApproveReview: false,
    canEditInReview: false,
    isAdmin: false
  },
  'seminarsconferences@ro.elsa.org': {
    name: 'Seminars & Conferences',
    role: 'Author',
    initials: 'SC',
    tabs: ['browser', 'cms', 'files', 'write'],
    collections: ['dashboard', 'articles', 'pages', 'documents'],
    docAreas: ['S&C'],
    articleAreas: ['S&C'],
    pageAreas: ['S&C'],
    canWriteArticles: true,
    canPublish: false,
    canAccessReview: false,
    canApproveReview: false,
    canEditInReview: false,
    isAdmin: false
  },
  'fundraising@ro.elsa.org': {
    name: 'Fundraising',
    role: 'Editor',
    initials: 'FR',
    tabs: ['browser', 'cms', 'files'],
    collections: ['dashboard', 'documents', 'partners'],
    docAreas: ['FR'],
    articleAreas: [],
    canWriteArticles: false,
    canPublish: true,
    canAccessReview: false,
    canApproveReview: false,
    canEditInReview: false,
    isAdmin: false
  },
  'treasurer@ro.elsa.org': {
    name: 'Treasurer',
    role: 'Editor',
    initials: 'FM',
    tabs: ['browser', 'cms', 'files'],
    collections: ['dashboard', 'documents', 'partners'],
    docAreas: ['FM'],
    articleAreas: [],
    canWriteArticles: false,
    canPublish: true,
    canAccessReview: false,
    canApproveReview: false,
    canEditInReview: false,
    isAdmin: false
  },
  'secgen@ro.elsa.org': {
    name: 'Secretary General',
    role: 'Editor',
    initials: 'SG',
    tabs: ['browser', 'cms', 'files'],
    collections: ['dashboard', 'board', 'team', 'local-groups', 'legal', 'contact', 'documents'],
    docAreas: '*',
    articleAreas: [],
    canWriteArticles: false,
    canPublish: true,
    canAccessReview: false,
    canApproveReview: false,
    canEditInReview: false,
    isAdmin: false
  }
};

window.ELSA_PERMISSION_CATALOG = [
  { key: 'articles', label: 'Articole Blog & Articol nou', desc: 'Poate scrie și edita articole' },
  { key: 'review', label: 'Review Queue (comentarii)', desc: 'Acces la coada de review' },
  { key: 'approveReview', label: 'Aprobare & Publicare Review', desc: 'Poate aproba articole spre publicare' },
  { key: 'documents', label: 'National Documents', desc: 'Adaugă/editează documente naționale' },
  { key: 'projects', label: 'Project Cards', desc: 'Carduri de proiecte și taguri' },
  { key: 'partners', label: 'Sigle Parteneri', desc: 'Adaugă/editează partenerii site-ului' },
  { key: 'board', label: 'National Board (BN)', desc: 'Membrii Biroului Național' },
  { key: 'team', label: 'National Team', desc: 'Directori și asistenți' },
  { key: 'former-board', label: 'Former Board History', desc: 'Istoricul mandatelor BN' },
  { key: 'local-groups', label: 'Local Groups', desc: 'Filiale și harta grupurilor' },
  { key: 'banner', label: 'Home Banner', desc: 'Bannerul principal' },
  { key: 'header-footer', label: 'Header & Footer', desc: 'Meniu navigare, buton CTA și coloane footer' },
  { key: 'about', label: 'About Us', desc: 'Pagina Despre noi' },
  { key: 'contact', label: 'Contact & FAQ', desc: 'Formular, rutare și FAQ' },
  { key: 'legal', label: 'Legal & Confidențialitate', desc: 'GDPR și politici' },
  { key: 'error404', label: 'Pagina 404', desc: 'Configurare eroare 404' },
  { key: 'branding', label: 'Branding & Proiecte', desc: 'Palete culori și sigle' }
];

window.ELSA_SEED_DATA = {
  articles: [
    {
      id: 'art-1',
      title: 'Impactul inteligenței artificiale asupra dreptului muncii în Europa',
      author: 'Ana-Maria Popescu',
      area: 'AA',
      project: 'ELSA Law Review',
      tags: ['GDPR', 'AI', 'DreptulMuncii', 'UE'],
      isHero: true,
      isFeatured: true,
      status: 'live',
      coverUrl: 'https://placehold.co/960x540/0A3087/FFFFFF?text=ELSA+Law+Review',
      body: 'Analizăm modul în care regulamentul european privind inteligența artificială redefinește relațiile de muncă, monitorizarea angajaților și protecția datelor cu caracter personal.\n\n## Ce se schimbă concret\nÎn ultima perioadă, tot mai multe organizații juridice discută despre echilibrul dintre automatizare și garanțiile fundamentale ale salariaților.',
      updatedAt: '2026-12-20 14:30',
      comments: []
    },
    {
      id: 'art-2',
      title: 'Ghid complet pentru înscrierea la Helga Pedersen Moot Court',
      author: 'Mihai Ionescu',
      area: 'C',
      project: 'Helga Pedersen Moot Court',
      tags: ['MootCourt', 'CEDO', 'StudentiDrept'],
      isHero: true,
      isFeatured: false,
      status: 'live',
      coverUrl: 'https://placehold.co/960x540/1B69EE/FFFFFF?text=Helga+Pedersen+MCC',
      body: 'Procesul simulat dedicat drepturilor omului oferă studenților la drept ocazia de a pleda pe spețe complexe inspirate din jurisprudența CEDO.\n\nAflă cum se formează echipa, care sunt etapele scrise și cum te pregătești pentru runde.',
      updatedAt: '2026-12-18 11:15',
      comments: []
    },
    {
      id: 'art-3',
      title: 'GDPR în proiectele ONG: 5 greșeli frecvente la colectarea formularelor',
      author: 'Ioana Dumitrescu',
      area: 'AA',
      project: 'Legal Research Groups',
      tags: ['GDPR', 'ONG', 'DatePersonale'],
      isHero: false,
      isFeatured: true,
      status: 'review',
      coverUrl: 'https://placehold.co/960x540/FF7400/FFFFFF?text=GDPR+pentru+ONG',
      body: 'De la lipsa notei de informare până la păstrarea listelor de participanți ani la rând în Google Sheets nesecurizate, trecem în revistă cele mai comune erori din mediul asociativ.\n\nRecomandăm verificarea consimțământului explicit și ștergerea periodică a datelor expirate.',
      updatedAt: '2026-12-25 18:40',
      comments: [
        {
          author: 'Elena Marinescu',
          role: 'Reviewer',
          text: 'Verifică te rog dacă menționăm și termenul legal pentru ștergerea formularelor după eveniment.',
          at: '2026-12-26 09:10'
        }
      ]
    },
    {
      id: 'art-4',
      title: 'Cum să îți construiești un CV juridic competitiv pentru stagiile de vară',
      author: 'Radu Stanciu',
      area: 'PD',
      project: 'ELSA Traineeships',
      tags: ['Cariera', 'CV', 'StudentiDrept', 'GDPR'],
      isHero: true,
      isFeatured: false,
      status: 'draft',
      coverUrl: 'https://placehold.co/960x540/07215F/FFFFFF?text=ELSA+Traineeships',
      body: 'Un CV clar, structurat pe o singură pagină, face diferența în procesul de selecție pentru casele de avocatură.\n\nIncludem un checklist rapid pentru voluntariat, procese simulate și competențe lingvistice.',
      updatedAt: '2026-12-26 10:05',
      comments: []
    }
  ],

  pages: [
    { id: 'pg-about', title: 'About Us', slug: '/p/about-us.html', template: 'about (.au-page)', status: 'live', updatedAt: '2026-11-12', editorKey: 'about' },
    { id: 'pg-ro', title: 'ELSA România', slug: '/p/elsa-romania.html', template: 'board+team (.elsa-ro-page)', status: 'live', updatedAt: '2026-11-28', editorKey: 'board' },
    { id: 'pg-fb', title: 'Former Board Members', slug: '/p/istoric-membrii-bn.html', template: 'history (.fb-page)', status: 'live', updatedAt: '2026-11-10', editorKey: 'former-board' },
    { id: 'pg-lg', title: 'Local Groups', slug: '/p/local-groups.html', template: 'map (.lg-page)', status: 'live', updatedAt: '2026-12-01', editorKey: 'local-groups' },
    { id: 'pg-nd', title: 'National Documents', slug: '/p/national-documents.html', template: 'docs (.nd-page)', status: 'live', updatedAt: '2026-12-15', editorKey: 'documents' },
    { id: 'pg-bh', title: 'Blog Home', slug: '/p/blog.html', template: 'blog-home (.bh-page)', status: 'live', updatedAt: '2026-12-19', editorKey: 'articles' },
    { id: 'pg-ct', title: 'Contact', slug: '/p/contact.html', template: 'contact (.ct-page)', status: 'live', updatedAt: '2026-12-05', editorKey: 'contact' },
    { id: 'pg-lp', title: 'Politică de confidențialitate', slug: '/p/politica-de-confidentialitate.html', template: 'legal (.lp-page)', status: 'live', updatedAt: '2026-10-20', editorKey: 'legal' },
    { id: 'pg-404', title: '404 Config', slug: '/p/404.html', template: 'error (.err-editor-config)', status: 'live', updatedAt: '2026-11-30', editorKey: 'error404' }
  ],

  documents: [
    { id: 'doc-1', dept: 'IM', filter: 'Statute & Regulamente', title: 'Statutul ELSA România 2026', url: 'https://drive.google.com/' },
    { id: 'doc-2', dept: 'IM', filter: 'Statute & Regulamente', title: 'Regulament de Ordine Interioară', url: 'https://drive.google.com/' },
    { id: 'doc-3', dept: 'AA', filter: 'Ghiduri', title: 'Manual Academic Activities', url: 'https://drive.google.com/' },
    { id: 'doc-4', dept: 'M&PR', filter: 'Identitate Vizuală', title: 'Brand Book ELSA România', url: 'https://drive.google.com/' }
  ],

  projects: [
    { id: 'prj-1', label: 'ELSA Law Review', btnText: 'About project', btnBg: '#FFFFFF', btnColor: '#0A3087', href: '/p/elsa-law-review.html', imgUrl: 'https://placehold.co/640x400/0A3087/FFFFFF?text=ELSA+Law+Review' },
    { id: 'prj-2', label: 'Legal Research Groups', btnText: 'About project', btnBg: '#FFFFFF', btnColor: '#0A3087', href: '/p/legal-research-groups.html', imgUrl: 'https://placehold.co/640x400/1B69EE/FFFFFF?text=Legal+Research+Groups' },
    { id: 'prj-3', label: 'Helga Pedersen Moot Court', btnText: 'Detalii concurs', btnBg: '#FF7400', btnColor: '#FFFFFF', href: '/p/competitions.html', imgUrl: 'https://placehold.co/640x400/2D2A73/FFFFFF?text=Helga+Pedersen+MCC' },
    { id: 'prj-4', label: 'ELSA Traineeships', btnText: 'Aplică acum', btnBg: '#0A3087', btnColor: '#FFFFFF', href: '/p/elsa-traineeships.html', imgUrl: 'https://placehold.co/640x400/07215F/FFFFFF?text=ELSA+Traineeships' },
    { id: 'prj-5', label: 'Annual Human Rights Campaign', btnText: 'Despre campanie', btnBg: '#FFFFFF', btnColor: '#0A3087', href: '/p/human-rights-campaign.html', imgUrl: 'https://placehold.co/640x400/9E2A2B/FFFFFF?text=Human+Rights+Campaign' }
  ],

  banner: {
    title: 'Join ELSA Romania',
    desc: 'Become part of the largest network of law students and young lawyers.',
    btnText: 'Join us',
    btnLink: '/p/join-us.html',
    boxBg: '#0A3087',
    titleColor: '#FFFFFF',
    descColor: '#B3C8F9',
    btnBg: '#FF7400',
    btnTextColor: '#FFFFFF',
    imgUrl: 'https://placehold.co/640x320/0A3087/FFFFFF?text=Join+ELSA'
  },

  nationalBoard: [
    { id: 'nb-1', role: 'President', name: 'Nume Prenume', email: 'president@ro.elsa.org', linkedin: 'https://linkedin.com/', imgUrl: 'https://placehold.co/325x280/0A3087/FFFFFF?text=President' },
    { id: 'nb-2', role: 'Secretary General', name: 'Nume Prenume', email: 'secgen@ro.elsa.org', linkedin: 'https://linkedin.com/', imgUrl: 'https://placehold.co/325x280/1B69EE/FFFFFF?text=SecGen' },
    { id: 'nb-3', role: 'Treasurer', name: 'Nume Prenume', email: 'treasurer@ro.elsa.org', linkedin: 'https://linkedin.com/', imgUrl: 'https://placehold.co/325x280/07215F/FFFFFF?text=Treasurer' }
  ],

  nationalTeam: [
    { dept: 'AA', members: [{ role: 'Director Academic Activities', name: 'Ioana Dumitrescu' }, { role: 'Asistent ELR', name: 'Andrei Popa' }] },
    { dept: 'MCC', members: [{ role: 'Director Moot Courts', name: 'Mihai Ionescu' }] },
    { dept: 'S&C', members: [{ role: 'Director Seminars & Conferences', name: 'Elena Marinescu' }] },
    { dept: 'M&PR', members: [{ role: 'Director Visual Identity', name: 'Robert' }, { role: 'Director Social Media', name: 'Maria Stan' }] },
    { dept: 'PD', members: [{ role: 'Director Traineeships', name: 'Radu Stanciu' }] }
  ],

  formerBoards: [
    {
      year: '2025-2026',
      members: [
        { role: 'President', name: 'Exemplu Președinte', linkedin: '' },
        { role: 'Secretary General', name: 'Exemplu Secretar General', linkedin: '' },
        { role: 'Treasurer', name: 'Exemplu Trezorier', linkedin: '' }
      ]
    },
    {
      year: '2024-2025',
      members: [
        { role: 'President', name: 'Exemplu Președinte 24', linkedin: '' },
        { role: 'VP Marketing', name: 'Exemplu VP M&PR', linkedin: '' }
      ]
    }
  ],

  localGroups: [
    { code: 'AB', name: 'Alba Iulia', url: '' },
    { code: 'BV', name: 'Brașov', url: '' },
    { code: 'B', name: 'ELSA Bucharest', url: '' },
    { code: 'CJ', name: 'Cluj-Napoca', url: '/p/cluj-napoca.html' },
    { code: 'CT', name: 'Constanța', url: '' },
    { code: 'DJ', name: 'Craiova', url: '' },
    { code: 'SB', name: 'Sibiu', url: '' },
    { code: 'SV', name: 'Suceava', url: '' },
    { code: 'IS', name: 'Iași', url: '' },
    { code: 'BH', name: 'Oradea', url: '' },
    { code: 'MS', name: 'Târgu Mureș', url: '' },
    { code: 'TM', name: 'Timișoara', url: '' }
  ],

  contact: {
    heroTitle: 'Contact Us',
    heroSubtitle: 'Ai o întrebare despre proiecte, parteneriate sau apartenența la ELSA România? Scrie-ne direct.',
    endpoint: 'https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec',
    topics: [
      { label: 'General & Informații', email: 'office@ro.elsa.org' },
      { label: 'Parteneriate & Fundraising', email: 'marketing@ro.elsa.org' },
      { label: 'ELSA Blog & Presă', email: 'pr@ro.elsa.org' },
      { label: 'Evenimente & Competiții', email: 'aa@ro.elsa.org' },
      { label: 'Protecția Datelor (GDPR)', email: 'privacy@ro.elsa.org' }
    ],
    faqs: [
      { question: 'Cum pot deveni membru ELSA România?', answer: 'Poți aplica în perioada de recrutări a grupului local din centrul tău universitar. Verifică pagina Local Groups pentru linkul filialei tale.' },
      { question: 'Cum pot publica un articol pe ELSA Blog?', answer: 'Trimite-ne un mesaj alegând motivul „ELSA Blog & Presă” și echipa editorială îți va transmite ghidul de redactare.' }
    ]
  },

  about: {
    heroTitle: 'About Us',
    heroImgUrl: '',
    eyebrow: 'Who we are',
    introTitle: 'The European Law Students’ Association',
    introLead: 'ELSA România este cea mai mare rețea independentă de studenți la drept și tineri juriști din țară, prezentă în 12 centre universitare.',
    introImgUrl: 'https://placehold.co/553x324/0A3087/FFFFFF?text=ELSA+Romania',
    values: [
      { title: 'Vision', text: 'A just world in which there is respect for human dignity and cultural diversity.' },
      { title: 'Purpose', text: 'To contribute to legal education, to foster mutual understanding and to promote social responsibility.' },
      { title: 'Means', text: 'Providing opportunities for law students and young lawyers to learn about other cultures and legal systems.' }
    ],
    cards: [
      { type: 'board', title: 'Meet our National Board', desc: 'Descoperă echipa care coordonează activitatea ELSA România.', link: '/p/elsa-romania.html', imgUrl: 'https://placehold.co/578x240/0A3087/FFFFFF?text=National+Board' },
      { type: 'partner', title: 'Become a Partner', desc: 'Sprijină educația juridică a viitorilor profesioniști ai dreptului.', link: '/p/contact.html', imgUrl: 'https://placehold.co/578x199/3A77EA/FFFFFF?text=Partners' }
    ],
    quote: 'All different, all together.',
    quoteMeta: 'ELSA Spirit — since 1981'
  },

  legalPages: [
    {
      id: 'lp-privacy',
      title: 'Politică de confidențialitate',
      slug: '/p/politica-de-confidentialitate.html',
      updated: 'Ultima actualizare: Decembrie 2026',
      sections: [
        { heading: '1. Cine suntem', body: 'ELSA România (The European Law Students’ Association – România) respectă confidențialitatea datelor personale ale vizitatorilor, membrilor și partenerilor.' },
        { heading: '2. Ce date colectăm', body: 'Colectăm doar datele transmise voluntar prin formularul de contact (nume, email, mesaj) și datele necesare participării la evenimente.' },
        { heading: '3. Drepturile tale (GDPR)', body: 'Ai dreptul de acces, rectificare, ștergere și opoziție. Ne poți scrie oricând la privacy@ro.elsa.org.' }
      ]
    },
    {
      id: 'lp-legal',
      title: 'Legal & Termeni de utilizare',
      slug: '/p/legal.html',
      updated: 'Ultima actualizare: Decembrie 2026',
      sections: [
        { heading: '1. Drepturi de autor', body: 'Conținutul articolelor publicate pe acest site aparține autorilor și ELSA România.' },
        { heading: '2. Limitarea răspunderii', body: 'Articolele publicate pe ELSA Blog au scop educațional și nu constituie consultanță juridică oficială.' }
      ]
    }
  ],

  error404: {
    code: '404',
    title: 'Pagina nu a fost găsită',
    desc: 'Linkul accesat nu mai există, a fost mutat sau adresa a fost introdusă greșit. Poți reveni la pagina principală sau ne poți semnala eroarea.',
    btn1Text: 'Înapoi pe prima pagină',
    btn1Link: '/',
    btn2Text: 'Raportează linkul greșit',
    btn2Link: '/p/contact.html',
    recHeading: 'Unde poți merge mai departe',
    featLabel: 'Recomandat',
    featTitle: 'ELSA Blog',
    featDesc: 'Articole juridice, analize și noutăți scrise de studenții la drept și tinerii juriști din rețeaua ELSA România.',
    featBtnText: 'Citește articolele',
    featBtnLink: '/p/blog.html',
    links: [
      { title: 'Grupuri Locale', url: '/p/local-groups.html', desc: 'Descoperă harta interactivă și filiala ELSA din centrul tău universitar.' },
      { title: 'Documente Naționale', url: '/p/national-documents.html', desc: 'Accesează statute, ghiduri, manuale și resurse oficiale ale asociației.' },
      { title: 'Despre ELSA România', url: '/p/about-us.html', desc: 'Află valorile noastre, misiunea și structura Biroului Național.' }
    ]
  },

  socialCatalog: [
    { id: 'instagram', name: 'Instagram', placeholder: 'https://www.instagram.com/elsaromania/', svg: '<svg viewBox="0 0 24 24"><path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z"/></svg>' },
    { id: 'linkedin', name: 'LinkedIn', placeholder: 'https://www.linkedin.com/company/elsa-romania/', svg: '<svg viewBox="0 0 24 24"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"/></svg>' },
    { id: 'facebook', name: 'Facebook', placeholder: 'https://www.facebook.com/elsaromania', svg: '<svg viewBox="0 0 24 24"><path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02Z"/></svg>' },
    { id: 'youtube', name: 'YouTube', placeholder: 'https://www.youtube.com/@elsaromania', svg: '<svg viewBox="0 0 24 24"><path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 19c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L22 12c0-2.19.16-3.8.44-4.83.25-.9.83 1.48 1.73 1.73Z"/></svg>' },
    { id: 'tiktok', name: 'TikTok', placeholder: 'https://www.tiktok.com/@elsaromania', svg: '<svg viewBox="0 0 24 24"><path d="M16.6 5.82s.51.5 0 0A4.278 4.278 0 0 1 15.54 3h-3.09v12.4a2.592 2.592 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z"/></svg>' },
    { id: 'x', name: 'X / Twitter', placeholder: 'https://x.com/elsaromania', svg: '<svg viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>' },
    { id: 'whatsapp', name: 'WhatsApp', placeholder: 'https://wa.me/40...', svg: '<svg viewBox="0 0 24 24"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2m.01 16.67c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.19 8.19 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.55-3.7 8.24-8.23 8.24m4.52-6.17c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43s-.56-1.34-.76-1.84c-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.84-.86 2.05s.88 2.38 1 2.55c.13.17 1.74 2.65 4.21 3.72.59.25 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.12-.22-.19-.47-.31Z"/></svg>' },
    { id: 'telegram', name: 'Telegram', placeholder: 'https://t.me/elsaromania', svg: '<svg viewBox="0 0 24 24"><path d="m20.665 3.717-17.73 6.837c-1.21.486-1.203 1.161-.222 1.462l4.552 1.42 10.532-6.645c.498-.303.953-.14.579.192l-8.533 7.701h-.002l-.313 4.693c.46 0 .663-.211.921-.46l2.211-2.15 4.599 3.397c.848.467 1.457.227 1.668-.785l3.019-14.228c.309-1.239-.473-1.8-1.282-1.434z"/></svg>' },
    { id: 'discord', name: 'Discord', placeholder: 'https://discord.gg/...', svg: '<svg viewBox="0 0 24 24"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>' },
    { id: 'spotify', name: 'Spotify', placeholder: 'https://open.spotify.com/...', svg: '<svg viewBox="0 0 24 24"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10A10 10 0 0 0 12 2m4.586 14.424a.627.627 0 0 1-.86.208c-2.355-1.439-5.32-1.764-8.812-.966a.625.625 0 1 1-.278-1.22c3.821-.873 7.1-.506 9.742 1.118a.627.627 0 0 1 .208.86m1.225-2.724a.784.784 0 0 1-1.077.258c-2.695-1.656-6.804-2.135-9.99-1.168a.784.784 0 1 1-.453-1.5c3.634-1.103 8.163-.574 11.262 1.333a.784.784 0 0 1 .258 1.077m.106-2.835C14.692 8.95 9.375 8.775 6.297 9.71a.94.94 0 1 1-.55-1.8c3.535-1.073 9.404-.866 13.115 1.337a.94.94 0 0 1-.945 1.616"/></svg>' },
    { id: 'threads', name: 'Threads', placeholder: 'https://www.threads.net/@elsaromania', svg: '<svg viewBox="0 0 24 24"><path d="M12.004 2C6.477 2 2 6.477 2 12s4.477 10 10.004 10 10-4.477 10-10-4.477-10-10-10m4.053 12.164c-.235 2.126-1.574 3.498-3.987 3.498-2.628 0-4.32-1.89-4.32-4.814 0-3.07 1.83-4.99 4.49-4.99 2.502 0 4.103 1.644 4.103 4.12 0 .324-.029.658-.088.98H9.72c.118 1.82 1.147 2.872 2.574 2.872 1.03 0 1.765-.47 1.97-1.166h1.793zm-4.007-4.52c-1.353 0-2.265.95-2.324 2.45h4.648c-.059-1.5-.97-2.45-2.324-2.45z"/></svg>' },
    { id: 'github', name: 'GitHub', placeholder: 'https://github.com/elsaromania', svg: '<svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z"/></svg>' },
    { id: 'mail', name: 'Email', placeholder: 'mailto:contact@ro.elsa.org', svg: '<svg viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2m0 4-8 5-8-5V6l8 5 8-5v2Z"/></svg>' }
  ],

  headerFooter: {
    _themeSeedV2: true,
    logoUrl: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiRESU8AEGCcgAtOeDUyCsyXfAATdJ3mAbzPoiAAMyociPPBYNwFPR6KbGjL7PrcDeDPzV4Wxv5N4BfCxJbOx6QAWl2vbEutQGxPFDSQIQO9o0qC8NAzhfaX8dIjlKahmFJH-_7av8I_3ILlM2VGDYCFrloPgHfNbA-ZGxnq0vRZsM65yMqWMe6FJ5lGDZR/s1600/Sigla%20ELSA%20Romania%20Albastra%20RGB%20(1).png',
    navLinks: [
      {
        label: 'About us',
        url: '/p/about-us.html',
        sublinks: [
          { label: 'ELSA Romania', url: '/p/elsa-romania.html' },
          { label: 'Former Members', url: '/p/istoric-membrii-bn.html' },
          { label: 'Local Groups', url: '/p/local-groups.html' }
        ]
      },
      {
        label: 'For Members',
        url: '-',
        sublinks: [
          { label: 'National Documents', url: '/p/national-documents.html' },
          { label: "Officers' Portal", url: 'https://officers.elsa.org/' }
        ]
      },
      { label: 'Projects', url: '/p/project-cards.html', sublinks: [] },
      { label: 'Blog', url: '/p/blog.html', sublinks: [] },
      { label: 'Partners', url: '/p/parteneri.html', sublinks: [] }
    ],
    ctaText: 'Contact Us',
    ctaUrl: '/p/contact.html',
    footerTitle: 'ELSA Romania',
    footerDesc: "The European Law Students' Association - România.",
    socialLinks: [
      { platform: 'instagram', url: 'https://instagram.com', enabled: true },
      { platform: 'linkedin', url: 'https://linkedin.com', enabled: true },
      { platform: 'tiktok', url: 'https://www.tiktok.com/@elsaromania', enabled: true }
    ],
    footerCols: [
      {
        heading: 'Arii de activitate',
        links: [
          { label: 'External Relations & Expansion', url: '/p/external-relations.html' },
          { label: 'Financial Management', url: '/p/financial-management.html' },
          { label: 'Internal Management', url: '/p/internal-management.html' },
          { label: 'Academic Activities', url: '/p/academic-activities.html' },
          { label: 'Competitions', url: '/p/competitions.html' },
          { label: 'Seminars & Conferences', url: '/p/seminars-conferences.html' },
          { label: 'Professional Development', url: '/p/professional-development.html' },
          { label: 'Marketing & Public Relations', url: '/p/marketing-pr.html' },
          { label: 'Human Resources', url: '/p/human-resources.html' },
          { label: 'Fundraising', url: '/p/fundraising.html' }
        ]
      },
      {
        heading: 'Projects',
        links: [
          { label: 'Competitions', url: '/p/competitions.html' },
          { label: 'Legal Research Group', url: '/p/legal-research-groups.html' },
          { label: 'ELSA Law Review', url: '/p/elsa-law-review.html' },
          { label: 'Annual Human Rights Campaign', url: '/p/human-rights-campaign.html' },
          { label: 'ELSA Traineeships', url: '/p/elsa-traineeships.html' },
          { label: 'ELSA Delegations', url: '/p/elsa-delegations.html' },
          { label: 'ELSA Law Schools', url: '/p/elsa-law-schools.html' },
          { label: 'National Meetings', url: '/p/national-meetings.html' },
          { label: 'Trainings', url: '/p/trainings.html' }
        ]
      },
      {
        heading: 'Support',
        links: [
          { label: 'Contact', url: '/p/contact.html' },
          { label: 'About us', url: '/p/about-us.html' },
          { label: 'Legal', url: '/p/legal.html' },
          { label: 'Politică de confidențialitate', url: '/p/politica-de-confidentialitate.html' }
        ]
      }
    ]
  },

  partners: [
    { id: 'pt-1', name: 'Partener Instituțional', category: 'Instituțional', url: 'https://elsaromania.blogspot.com/p/parteneri.html', logoUrl: 'https://placehold.co/220x80/FFFFFF/0A3087?text=Partener+1', active: true },
    { id: 'pt-2', name: 'Casa de Avocatură Parteneră', category: 'Gold', url: 'https://elsaromania.blogspot.com/p/parteneri.html', logoUrl: 'https://placehold.co/220x80/FFFFFF/1B69EE?text=Partener+2', active: true }
  ],

  brands: [
    { id: 'br-elsa', name: 'ELSA România (Default)', primary: '#0A3087', secondary: '#3A77EA', accent: '#FF7400', surface: '#F3F5F9', logoUrl: '' },
    { id: 'br-elr', name: 'ELSA Law Review', primary: '#07215F', secondary: '#1B69EE', accent: '#FF7400', surface: '#EEF3FC', logoUrl: '' }
  ],

  folders: ['Articole 2026', 'Campanii Naționale', 'Grupuri Locale', 'Documente Legale'],

  media: [
    { id: 'm-1', name: 'hero-blog-law.webp', folder: 'Articole 2026', size: '112 KB', alt: 'ELSA Law editorial cover', caption: 'Foto: Arhiva ELSA România', url: 'https://placehold.co/640x360/0A3087/FFFFFF?text=ELSA+Law' },
    { id: 'm-2', name: 'helga-pedersen-cover.webp', folder: 'Campanii Naționale', size: '148 KB', alt: 'Helga Pedersen Moot Court cover', caption: 'Foto: ELSA România · Competitions', url: 'https://placehold.co/640x360/1B69EE/FFFFFF?text=MCC+Cover' },
    { id: 'm-3', name: 'gdpr-guide-thumb.webp', folder: 'Articole 2026', size: '94 KB', alt: 'Ghid GDPR ELSA România', caption: '', url: 'https://placehold.co/640x360/FF7400/FFFFFF?text=GDPR+Guide' },
    { id: 'm-4', name: 'join-banner.webp', folder: 'Campanii Naționale', size: '136 KB', alt: 'Banner recrutare ELSA România', caption: 'Foto: Marketing ELSA România', url: 'https://placehold.co/640x360/07215F/FFFFFF?text=Join+ELSA' }
  ],

  users: [
    { id: 'u-mkt', name: 'Marketing', email: 'marketing@ro.elsa.org', role: 'Admin', initials: 'MK' },
    { id: 'u-pres', name: 'President', email: 'president@ro.elsa.org', role: 'Admin', initials: 'PR' },
    { id: 'u-aa', name: 'Academic Activities', email: 'academicactivities@ro.elsa.org', role: 'Editor', initials: 'AA' },
    { id: 'u-pr', name: 'Public Relations', email: 'publicrelations@ro.elsa.org', role: 'Editor', initials: 'PR' },
    { id: 'u-sg', name: 'Secretary General', email: 'secgen@ro.elsa.org', role: 'Editor', initials: 'SG' },
    { id: 'u-c', name: 'Competitions', email: 'competitions@ro.elsa.org', role: 'Author', initials: 'C' },
    { id: 'u-hr', name: 'Human Resources', email: 'humanresources@ro.elsa.org', role: 'Author', initials: 'HR' },
    { id: 'u-pd', name: 'Professional Development', email: 'professionaldevelopment@ro.elsa.org', role: 'Author', initials: 'PD' },
    { id: 'u-sc', name: 'Seminars & Conferences', email: 'seminarsconferences@ro.elsa.org', role: 'Author', initials: 'SC' },
    { id: 'u-fr', name: 'Fundraising', email: 'fundraising@ro.elsa.org', role: 'Editor', initials: 'FR' },
    { id: 'u-fm', name: 'Treasurer', email: 'treasurer@ro.elsa.org', role: 'Editor', initials: 'FM' }
  ],

  backups: [
    { id: 'bk-1', target: 'National Documents', at: '2026-12-26 11:00', by: 'Robert (Admin)' },
    { id: 'bk-2', target: 'Home Banner', at: '2026-12-24 16:45', by: 'Ana-Maria Popescu' }
  ]
};
