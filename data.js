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
    collections: ['dashboard', 'articles', 'documents'],
    docAreas: ['AA'],
    articleAreas: ['AA'],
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
    collections: ['dashboard', 'articles', 'documents'],
    docAreas: ['C'],
    articleAreas: ['C'],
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
    collections: ['dashboard', 'articles', 'documents'],
    docAreas: ['HR'],
    articleAreas: ['HR'],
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
    collections: ['dashboard', 'articles', 'documents'],
    docAreas: ['PD'],
    articleAreas: ['PD'],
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
    collections: ['dashboard', 'articles', 'documents'],
    docAreas: ['S&C'],
    articleAreas: ['S&C'],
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
    collections: ['dashboard', 'documents'],
    docAreas: ['FM'],
    articleAreas: [],
    canWriteArticles: false,
    canPublish: false,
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

  headerFooter: {
    logoUrl: '',
    navLinks: [
      { label: 'About us', url: '/p/about-us.html' },
      { label: 'For Members', url: '/p/national-documents.html' },
      { label: 'Projects', url: '/p/project-cards.html' },
      { label: 'Blog', url: '/p/blog.html' },
      { label: 'Partners', url: '/p/parteneri.html' }
    ],
    ctaText: 'Contact Us',
    ctaUrl: '/p/contact.html',
    footerTitle: 'ELSA Romania',
    footerDesc: "The European Law Students' Association - România.",
    social: {
      instagram: 'https://www.instagram.com/elsaromania/',
      linkedin: 'https://www.linkedin.com/company/elsa-romania/',
      tiktok: 'https://www.tiktok.com/@elsaromania'
    },
    footerCols: [
      {
        heading: 'Arii de activitate',
        links: [
          { label: 'External Relations & Expansion', url: '/p/external-relations.html' },
          { label: 'Financial Management', url: '/p/financial-management.html' },
          { label: 'Internal Management', url: '/p/internal-management.html' },
          { label: 'Academic Activities', url: '/p/academic-activities.html' }
        ]
      },
      {
        heading: 'Projects',
        links: [
          { label: 'Competitions', url: '/p/competitions.html' },
          { label: 'Legal Research Group', url: '/p/legal-research-group.html' },
          { label: 'ELSA Law Review', url: '/p/elsa-law-review.html' },
          { label: 'Annual Human Rights Campaign', url: '/p/ahrc.html' }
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
    { id: 'm-1', name: 'hero-blog-law.webp', folder: 'Articole 2026', size: '112 KB', url: 'https://placehold.co/640x360/0A3087/FFFFFF?text=ELSA+Law' },
    { id: 'm-2', name: 'helga-pedersen-cover.webp', folder: 'Campanii Naționale', size: '148 KB', url: 'https://placehold.co/640x360/1B69EE/FFFFFF?text=MCC+Cover' },
    { id: 'm-3', name: 'gdpr-guide-thumb.webp', folder: 'Articole 2026', size: '94 KB', url: 'https://placehold.co/640x360/FF7400/FFFFFF?text=GDPR+Guide' },
    { id: 'm-4', name: 'join-banner.webp', folder: 'Campanii Naționale', size: '136 KB', url: 'https://placehold.co/640x360/07215F/FFFFFF?text=Join+ELSA' }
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
