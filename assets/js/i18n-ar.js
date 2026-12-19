/* Arabic translations.
   Keys are the English text exactly as it appears on the page (whitespace collapsed).
   - rich: whole elements whose content has inline markup (value is HTML)
   - text: single text fragments (value is plain text)
   Text not listed here (tech names, emails, etc.) stays in English. */
window.I18N_AR = {
  meta: {
    title: 'عبدالرحمن خطاب | مطوّر Full-Stack ‎.NET و Angular',
    description: 'عبدالرحمن خطاب، مطوّر Full-Stack متخصص في الباك إند باستخدام ASP.NET Core و Angular و SQL Server، مع Clean Architecture و DDD و CQRS. يبني أيضاً مزايا الذكاء الاصطناعي، وحصل على المركز الثاني في هاكاثون الذكاء الاصطناعي 2026.'
  },
  name: 'عبدالرحمن خطاب',
  roles: [
    'مطوّر Full-Stack ‎.NET و Angular',
    'متخصص باك إند ‎.NET',
    'Clean Architecture · DDD · CQRS',
    'مطوّر واجهات Angular',
    'تطبيقات مدعومة بالذكاء الاصطناعي · RAG'
  ],
  ui: {
    copied: 'تم نسخ البريد الإلكتروني ✓',
    copiedBtn: 'تم النسخ!',
    shotSample: 'شاشة توضيحية ببيانات تجريبية',
    shotApi: 'شاشة تخيلية، المشروع نفسه API',
    copy: 'نسخ',
    langBtnLabel: 'View the site in English',
    openMenu: 'فتح القائمة',
    closeMenu: 'إغلاق القائمة',
    quickMenu: 'فتح القائمة السريعة',
    search: 'اكتب اسم قسم أو أمر…',
    noResults: 'لا توجد نتائج',
    toggleTheme: 'تبديل المظهر الفاتح والداكن',
    copyEmail: 'نسخ البريد الإلكتروني',
    pause: 'إيقاف الحركة',
    resume: 'تشغيل الحركة',
    arch: [
      'تضغط «إتمام الطلب»، فيرسل التطبيق عنوان التوصيل إلى الـ API.',
      'من هنا حصل التطبيق على رمز الدخول، بعد تسجيل الدخول بـ authorization code + PKCE.',
      'يتحقق الـ Customer API من صلاحية العميل، ثم يسلّم الطلب إلى handler واحد.',
      'يجلب CheckoutHandler السلة والعميل والمطعم.',
      'يتحقق CheckoutDomainService من السلة مقابل المطعم والعنوان والوقت المحلي.',
      'يُحفظ الطلب وتغيير السلة وسجل التنفيذ معاً في معاملة واحدة.'
    ],
    showMore: 'عرض المزيد',
    showLess: 'عرض أقل',
    approved: 'تمت الموافقة',
    demo: {
      brain: ['هنفتح بالليل من يوم الأحد.', 'دي معلومة جديدة عليّ، فضفتها كاقتراح. هستخدمها أول ما توافق عليها.'],
      roadmap: ['نملا مواعيد بالليل إزاي؟', 'دي خطة من أربع خطوات. معرفش عدد حجوزات بالليل حالياً، فهيفضل «غير معروف» لحد ما تضيفه.'],
      canvas: ['اكتب بوست عن مواعيدنا المسائية الجديدة.', 'راجعت المعلومات اللي وافقت عليها، وبصّيت على السوق، وكتبت بوست واحد. مش هينزل غير لما توافق.']
    },
    archHint: 'اختر طبقة، أو تتبّع طلباً واحداً من التطبيق إلى قاعدة البيانات.'
  },

  rich: {
    '2nd Place · AI Hackathon 2026': '<strong>المركز الثاني</strong> · هاكاثون الذكاء الاصطناعي 2026',
    'Full-stack developer specialized in the back end. I build production-style C# / ASP.NET Core APIs with Angular front ends using Clean Architecture, DDD, CQRS, OAuth 2.0 / OIDC and hundreds of automated tests. I add AI where it helps: my medical RAG assistant took 2nd place at the AI Hackathon 2026.':
      'مطوّر Full-Stack <em>متخصص في الباك إند</em>. أبني APIs بمستوى إنتاجي باستخدام <strong><bdi>C# / ASP.NET Core</bdi></strong> مع واجهات <strong>Angular</strong> بتطبيق Clean Architecture و DDD و CQRS و OAuth 2.0 / OIDC ومئات الاختبارات الآلية، وأضيف <strong>الذكاء الاصطناعي</strong> حيث يفيد: مساعدي الطبي القائم على RAG حصل على المركز الثاني في هاكاثون الذكاء الاصطناعي 2026.',
    '1,500+ testspassing · Clean Architecture': '<strong>+1,500 اختبار</strong><small>ناجحة · Clean Architecture</small>',
    '2nd / 15,000+AI Hackathon applicants': '<strong>الثاني من +15,000</strong><small>متقدم لهاكاثون الذكاء الاصطناعي</small>',
    'Automated tests across my .NET & Angular projects': 'اختبار آلي في مشاريعي بـ ‎.NET و Angular',
    'Back-end systems built, 2 with Angular front ends': 'أنظمة باك إند بنيتها، منها 2 بواجهات Angular',
    'Place, AI Hackathon 2026 (15,000+ applicants)': 'المركز الثاني، هاكاثون الذكاء الاصطناعي 2026 (+15,000 متقدم)',
    'Training tracks & certifications': 'مسارات تدريبية وشهادات',

    'Featured project': 'مشروع مميز',
    'Talabat-like Food-Delivery Platform': 'منصة <span class="grad">توصيل طعام</span> على غرار طلبات',
    'A full-stack .NET + Angular system I started during my Link Development internship and kept building afterwards: an enterprise-grade back end with separate Customer, Delivery and Admin APIs, a central identity server, a DDD domain model with CQRS handlers, an Angular customer app, and 1,500+ automated tests keeping it all honest.':
      'نظام Full-Stack بـ ‎.NET و Angular بدأته خلال تدريبي في <strong>Link Development</strong> وواصلت تطويره بعده: باك إند بمستوى المؤسسات مع <strong>APIs منفصلة للعملاء والتوصيل والإدارة</strong>، وخادم هوية مركزي، ونموذج Domain بأسلوب DDD مع CQRS، وتطبيق Angular للعملاء، و<strong>أكثر من 1,500 اختبار آلي</strong> تضمن سلامة كل ذلك.',
    'Zero infrastructure leakage into the domain, enforced by architecture tests. Separate command and query handlers keep reads and writes apart, and optimistic concurrency (RowVersion) stops two couriers from taking the same order.':
      'لا تسرّب لطبقة البنية التحتية إلى الـ Domain، وتفرض ذلك اختبارات المعمارية. تفصل معالجات مستقلة بين القراءة والكتابة، ويمنع التزامن المتفائل (RowVersion) مندوبَين من استلام الطلب نفسه.',
    'A centralized OAuth 2.0 / OpenID Connect authority (Duende IdentityServer) with PKCE, role-based authorization and custom JWT claims, isolated from the Customer, Delivery and Admin APIs.':
      'جهة مصادقة مركزية بـ OAuth 2.0 / OpenID Connect (Duende IdentityServer) مع PKCE وصلاحيات حسب الأدوار و JWT claims مخصصة، ومعزولة عن APIs العملاء والتوصيل والإدارة.',
    "The customer app is built against the APIs' OpenAPI contracts: browse, menu, cart, checkout and order history.":
      'تطبيق العملاء مبني وفق عقود OpenAPI الخاصة بالـ APIs: تصفح المطاعم، والقائمة، والسلة، وإتمام الطلب، وسجل الطلبات.',

    'Experience': 'الخبرة',
    "Where I've worked": 'أين <span class="grad">عملت</span>',
    'Lead the front-end, back-end, C++ and AI committees of a leading volunteer team at Al-Azhar University’s Faculty of Engineering.':
      'أقود لجان <b>الفرونت إند والباك إند و ‎C++‎ والذكاء الاصطناعي</b> في فريق تطوعي رائد بكلية الهندسة، جامعة الأزهر.',
    'Act as project manager: plan each committee’s work, follow its progress and solve problems as they come up.':
      'أعمل <b>مديراً للمشروع</b>: أضع خطة كل لجنة، وأتابع تقدمها، وأحل المشكلات أولاً بأول.',
    'Guide the team, its instructors and its students from plan to delivery.':
      'أقود الفريق والمدرّبين والطلاب من الخطة إلى التنفيذ.',
    'Built a Talabat-like platform with separate Customer, Delivery and Admin APIs, and kept developing it after the internship.':
      'بنيت منصة على غرار طلبات مع <b>APIs منفصلة للعملاء والتوصيل والإدارة</b>، وواصلت تطويرها بعد التدريب.',
    'Applied Clean Architecture, DDD and CQRS, with OAuth 2.0 / OIDC sign-in and role-based access.':
      'طبّقت Clean Architecture و DDD و CQRS، مع تسجيل دخول OAuth 2.0 / OIDC وصلاحيات حسب الأدوار.',
    'Used optimistic concurrency (RowVersion) so two couriers can never take the same order.':
      'استخدمت التزامن المتفائل (RowVersion) حتى لا يستلم مندوبان الطلب نفسه.',
    'Built the Angular customer app, with 1,500+ automated tests across the platform.':
      'بنيت تطبيق العملاء بـ Angular، مع <b>أكثر من 1,500 اختبار آلي</b> للمنصة كلها.',
    'Solved daily sales and invoicing issues for businesses using ERP and POS software.':
      'حللت مشكلات البيع والفوترة اليومية لشركات تستخدم أنظمة ERP ونقاط البيع.',
    'Guided clients through automated e-invoicing to the Egyptian Tax Authority (ETA).':
      'أرشدت العملاء في إرسال الفواتير الإلكترونية تلقائياً إلى مصلحة الضرائب المصرية (ETA).',
    'Taught back-end development with .NET in talks and training sessions.':
      'درّبت على تطوير الباك إند بـ ‎.NET في عروض وجلسات تدريبية.',
    'Mentored members on coding and problem-solving.':
      'وجّهت الأعضاء في البرمجة وحل المشكلات.',

    'Projects': 'المشاريع',
    "Things I've built": 'أشياء <span class="grad">بنيتها</span>',
    'Full-stack .NET & Angular systems first, taken from business requirements to tested, demo-ready products.':
      'أنظمة Full-Stack بـ ‎.NET و Angular أولاً، من متطلبات العمل إلى منتجات مختبرة وجاهزة للعرض.',
    'Enterprise-grade back end: Customer, Delivery & Admin APIs on Clean Architecture + DDD + CQRS, an OAuth 2.0 / OIDC identity server and an Angular customer app.':
      'باك إند بمستوى المؤسسات: APIs للعملاء والتوصيل والإدارة مبنية على Clean Architecture و DDD و CQRS، مع خادم هوية OAuth 2.0 / OIDC وتطبيق Angular للعملاء.',
    'Employees, departments, leave & transport requests, attendance, compensation and audit logs. HR policy turned into enforced rules, with scoped role-based access for Admin, HR, Manager and Employee.':
      'الموظفون والأقسام وطلبات الإجازات والمواصلات والحضور والرواتب وسجلات التدقيق. سياسات الموارد البشرية تحولت إلى قواعد مُلزِمة، مع صلاحيات محددة النطاق لمدير النظام والموارد البشرية والمدير والموظف.',
    'Web API that finds the country behind an IP address and reports whether it is blocked, permanently or for a set time, with a background cleanup worker, attempt logging and unit tests.':
      'Web API يعرف الدولة من عنوان IP ويخبرك هل هي محظورة، بشكل دائم أو لمدة محددة، مع عامل تنظيف في الخلفية وتسجيل للمحاولات واختبارات وحدات.',
    'A course platform with tracks, instructors, sign-in with roles, course enrolment and a page for each trainee’s own courses.':
      'منصة دورات تضم مسارات ومدرّبين، وتسجيل دخول بالأدوار، والاشتراك في الدورات، وصفحة بدورات كل متدرب.',
    'A minimal, framework-free PHP 8 API exposing sales and reporting data through secure endpoints, with API-key authentication, request logging, validation and daily reporting.':
      'API خفيف بـ PHP 8 بدون أي framework يعرض بيانات المبيعات والتقارير عبر endpoints آمنة، مع مصادقة بمفتاح API، وتسجيل للطلبات، وتحقق من المدخلات، وتقارير يومية.',
    'AI marketing SaaS for Arabic-first businesses: it prepares posts, publishes them to Facebook once the owner approves, and never guesses when Facebook does not answer.':
      'منصة تسويق بالذكاء الاصطناعي للأعمال العربية: تجهّز المنشورات، وتنشرها على فيسبوك بعد موافقة صاحب النشاط، ولا تخمّن حين لا يردّ فيسبوك.',
    'Medical RAG assistant with hybrid retrieval, cross-encoder reranking, streaming LLM answers, citation validation and personalized memory in Arabic & English.':
      'مساعد طبي قائم على RAG مع بحث هجين، وإعادة ترتيب بـ cross-encoder، وإجابات LLM متدفقة، والتحقق من المصادر، وذاكرة شخصية بالعربية والإنجليزية.',

    'Bringing AI into real products': 'إدخال <span class="grad">الذكاء الاصطناعي</span> في منتجات حقيقية',
    'AI work': 'الذكاء الاصطناعي',
    'BusMora is an AI marketing director for Arabic-first businesses. The owner chats, a director agent plans the work and hands research and writing to specialist agents, and nothing goes out without approval.':
      '<strong>BusMora</strong> مدير تسويق بالذكاء الاصطناعي للأعمال العربية. يكتب صاحب النشاط ما يريده في محادثة، فيخطط وكيل مدير للعمل ويوزع البحث والكتابة على وكلاء متخصصين، <strong>ولا يُنشر شيء دون موافقة</strong>.',
    'Facts read from the company’s website keep their source page and quote. Weak ones wait for review.':
      'المعلومات المقروءة من موقع الشركة تحتفظ بصفحة المصدر والاقتباس. والضعيفة منها تنتظر المراجعة.',
    'Every step has an owner and a success measure. A missing number stays “unknown” instead of being invented.':
      'لكل خطوة مسؤول ومقياس نجاح. والرقم الناقص يبقى «غير معروف» بدل اختراعه.',
    'The canvas shows each agent and tool as it runs, so the owner sees how an answer was made.':
      'تعرض اللوحة كل وكيل وأداة أثناء العمل، فيرى صاحب النشاط كيف خرجت الإجابة.',

    'Skills': 'المهارات',
    'My toolbox': '<span class="grad">أدواتي</span>',
    'Back-end first, full-stack by default, with AI as a growing edge.':
      'الباك إند أولاً، و Full-Stack دائماً، مع الذكاء الاصطناعي كميزة متنامية.',
    'Education & training': 'التعليم والتدريب',
    'Always learning': 'أتعلّم <span class="grad">باستمرار</span>',
    'Contact': 'تواصل',
    "Let's build something intelligent.": 'لنبنِ شيئاً <span class="grad">ذكياً</span> معاً.',
    'Open to full-stack .NET & Angular roles, back-end positions and internships. AI features are welcome. The fastest way to reach me is email.':
      'متاح لوظائف Full-Stack بـ ‎.NET و Angular، ووظائف الباك إند، والتدريب، ومرحّب بمزايا الذكاء الاصطناعي. أسرع طريقة للتواصل معي هي البريد الإلكتروني.',
    '© 2026 AbdElrahman Khattab · Built by hand with HTML, CSS & JS':
      '© <span id="year">2026</span> عبدالرحمن خطاب · صُمّم يدوياً بـ HTML و CSS و JS'
  },

  text: {
    'Skip to content': 'تخطَّ إلى المحتوى',
    'Featured': 'مميز',
    'Experience': 'الخبرة',
    'Projects': 'المشاريع',
    'AI': 'الذكاء الاصطناعي',
    'Skills': 'المهارات',
    'Education': 'التعليم',
    'Contact': 'تواصل',
    "Let's talk": 'لنتحدث',
    "Hi, I'm": 'مرحباً، أنا',
    'View my work': 'شاهد أعمالي',
    'Download CV': 'تحميل السيرة الذاتية',
    'Cairo, Egypt': 'القاهرة، مصر',
    'Open to opportunities': 'متاح لفرص العمل',
    'nd': '',

    'Angular customer app': 'تطبيق العملاء بـ Angular',
    'Browse · menu · cart · checkout · order history': 'التصفح · القائمة · السلة · الدفع · سجل الطلبات',
    'client': 'العميل',
    'OAuth 2.0 / OIDC · PKCE · roles · custom JWT claims': 'OAuth 2.0 / OIDC · PKCE · أدوار · JWT claims مخصصة',
    'auth': 'مصادقة',
    'api': 'api',
    'One plain handler per use case': 'معالج واحد لكل حالة استخدام',
    'app': 'تطبيق',
    'Aggregates for cart expiry, checkout, delivery assignment': 'Aggregates لانتهاء السلة والدفع وإسناد التوصيل',
    'domain': 'نطاق',
    'Infrastructure': 'البنية التحتية',
    'EF Core · SQL Server · RowVersion': 'EF Core · SQL Server · RowVersion',
    'infra': 'بنية',
    'illustrative': 'توضيحي',
    'Trace a request': 'تتبّع طلباً',
    'Previews are illustrations with sample data.': 'المعاينات رسوم توضيحية ببيانات تجريبية.',
    'Placed': 'تم الطلب',
    'Accepted': 'تم القبول',
    'On the way': 'في الطريق',
    'Delivered': 'تم التوصيل',
    'Courier A': 'مندوب أ',
    'Courier B': 'مندوب ب',
    'Leave request': 'طلب إجازة',
    'Approved': 'مقبول',
    'Pending': 'قيد المراجعة',
    'Blocked countries': 'الدول المحظورة',
    'Permanent': 'دائم',
    'Temporary': 'مؤقت',
    'Sources checked': 'تم التحقق من المصادر',
    'Full-Stack · AI': 'Full-Stack · ذكاء اصطناعي',
    'Invite-only beta': 'نسخة تجريبية بدعوة',
    'Needs review': 'محتاج مراجعة',
    'Approved by owner': 'وافق صاحب النشاط',
    'Live site': 'الموقع',
    'See the live walkthrough': 'شاهد رحلة الطلب',
    'Try the evidence score': 'جرّب درجة الأدلة',
    'Write me an email': 'راسلني بالبريد',
    'Clean Architecture, DDD & CQRS': 'Clean Architecture و DDD و CQRS',
    "Security that's built in": 'أمان مدمج من الأساس',
    'Angular, end to end': 'Angular من البداية للنهاية',
    'API repo': 'مستودع الـ API',
    'Frontend repo': 'مستودع الواجهة',

    'Software Head': 'رئيس قسم السوفتوير',
    'AZEX · Volunteer': 'AZEX · تطوعي',
    'Current': 'حالياً',
    'Show more': 'عرض المزيد',
    'Back-End .NET Intern': 'متدرب باك إند ‎.NET',
    'Jul 2026 to Aug 2026': 'يوليو 2026 إلى أغسطس 2026',
    'Technical Support Specialist': 'أخصائي دعم فني',
    'Arkan for Digital Technology': 'أركان للتكنولوجيا الرقمية',
    'May 2025 to May 2026': 'مايو 2025 إلى مايو 2026',
    'Back-End Instructor (.NET), Volunteer': 'مدرّب باك إند (‎.NET)، تطوعي',
    'Oct 2024 to May 2025': 'أكتوبر 2024 إلى مايو 2025',
    'SAP Basis Intern': 'متدرب SAP Basis',
    'IT Department, Amer Group': 'قسم تكنولوجيا المعلومات، مجموعة عامر',
    'Jul 2022 to Aug 2022': 'يوليو 2022 إلى أغسطس 2022',

    'All': 'الكل',
    'Full-Stack': 'Full-Stack',
    'Back-End': 'باك إند',
    '1,500+ tests': '+1,500 اختبار',
    'Back-End · Full-Stack': 'باك إند · Full-Stack',
    'Talabat-like Food Delivery': 'منصة توصيل طعام على غرار طلبات',
    'API': 'API',
    'Frontend': 'الواجهة',
    '390+ tests': '+390 اختبار',
    'Full-Stack · Angular': 'Full-Stack · Angular',
    'HR Management System': 'نظام إدارة الموارد البشرية',
    'Code': 'الكود',
    'Geo-blocking': 'حظر جغرافي',
    'Back-End · API': 'باك إند · API',
    'IP Blocker API': 'IP Blocker API',
    'Course platform': 'منصة دورات',
    'Full-Stack · ASP.NET Core': 'Full-Stack · ASP.NET Core',
    'Learning Management System': 'نظام إدارة التعلّم (LMS)',
    'API-key auth': 'مصادقة بمفتاح API',
    'Sales Reporting API': 'API تقارير المبيعات',
    '2nd Place': 'المركز الثاني',
    'AI · RAG': 'ذكاء اصطناعي · RAG',
    'How it works': 'كيف يعمل',
    'More on GitHub': 'المزيد على GitHub',

    'Brain': 'الذاكرة',
    'Roadmap': 'خطة الطريق',
    'Chat canvas': 'لوحة المحادثة',
    'Offering': 'الخدمات',
    'Audience': 'الجمهور',
    'Brand rule': 'قاعدة للعلامة',
    'Goal': 'الهدف',
    'Channel': 'القناة',
    'Company fact': 'معلومة',
    'Cleaning, whitening, braces': 'تنظيف وتبييض وتقويم',
    'Families nearby': 'عائلات المنطقة',
    'Friendly Egyptian Arabic': 'عامية مصرية ودودة',
    'Fill the evening hours': 'ملء المواعيد المسائية',
    'Facebook Page': 'صفحة فيسبوك',
    'Open evenings from Sunday': 'مواعيد مسائية من الأحد',
    'Message BusMora': 'اكتب رسالة إلى BusMora',
    'Sample clinic': 'عيادة تجريبية',
    'Approve': 'وافق',
    '1 of 4 done': 'تمت 1 من 4',
    'Confirm the evening schedule': 'تأكيد المواعيد المسائية',
    'Write three posts about it': 'كتابة ثلاثة منشورات عنها',
    'Reply to messages within an hour': 'الرد على الرسائل خلال ساعة',
    'Compare bookings after two weeks': 'مقارنة الحجوزات بعد أسبوعين',
    'Owner': 'صاحب النشاط',
    'Director': 'المدير',
    'Together': 'معاً',
    'Evening bookings today:': 'الحجوزات المسائية اليوم:',
    'unknown': 'غير معروف',
    'Your message': 'رسالتك',
    'One post, please': 'أريد منشوراً',
    'Plans and decides': 'يخطط ويقرر',
    'Approved facts': 'معلومات معتمدة',
    'Research': 'البحث',
    'Looks outside': 'يبحث في الخارج',
    'Content': 'المحتوى',
    'Writes the draft': 'يكتب المسودة',
    'Post draft': 'مسودة المنشور',
    'Waiting for your approval': 'في انتظار موافقتك',
    'A brain with sources': 'ذاكرة بمصادرها',
    'A roadmap that admits gaps': 'خطة تعترف بما ينقصها',
    'Work you can watch': 'عمل تراه بعينك',
    'See how it publishes safely': 'شاهد كيف ينشر بأمان',

    'core': 'أساسي',
    'Back-End · .NET': 'الباك إند · ‎.NET',
    'Front-End · Angular': 'الواجهات · Angular',
    'Architecture & Testing': 'المعمارية والاختبارات',
    'Databases': 'قواعد البيانات',
    'AI & GenAI': 'الذكاء الاصطناعي التوليدي',
    'Cloud, DevOps & Languages': 'السحابة و DevOps ولغات البرمجة',

    'Aug 2022 to May 2027 (expected)': 'أغسطس 2022 إلى مايو 2027 (متوقع)',
    'B.Sc. in Software Engineering': 'بكالوريوس هندسة البرمجيات',
    'Al-Azhar University, Cairo': 'جامعة الأزهر، القاهرة',
    'Degree progress': 'التقدم في الدراسة',
    'Languages': 'اللغات',
    'Arabic': 'العربية',
    'Native': 'اللغة الأم',
    'English': 'الإنجليزية',
    'B2': 'B2',
    'Front-End Development with Angular': 'تطوير الواجهات باستخدام Angular',
    'Digital Egypt Pioneers Initiative': 'مبادرة رواد مصر الرقمية (DEPI)',
    'Jun to Dec 2025': 'يونيو إلى ديسمبر 2025',
    'Full-Stack .NET Web Development': 'تطوير الويب Full-Stack بـ ‎.NET',
    'Apr to Nov 2024': 'أبريل إلى نوفمبر 2024',
    'Information Technology Institute': 'معهد تكنولوجيا المعلومات (ITI)',
    'Jul to Sep 2024': 'يوليو إلى سبتمبر 2024',
    'Software Engineering, Back-End (Python, C)': 'هندسة البرمجيات، باك إند (Python و C)',
    'Nov 2023 to Nov 2024': 'نوفمبر 2023 إلى نوفمبر 2024',
    '45-Hour Startup Course & Final Project': 'دورة ريادة أعمال 45 ساعة ومشروع نهائي',
    'Jan 2024': 'يناير 2024',
    'Web Development Challenger Track': 'مسار تحدي تطوير الويب',
    'Ministry of Communications & IT': 'وزارة الاتصالات وتكنولوجيا المعلومات',
    'Sep 2022': 'سبتمبر 2022',
    'Full Stack Development (1 Million Arab Coders)': 'تطوير Full-Stack (مبادرة مليون مبرمج عربي)',
    'Jul 2020': 'يوليو 2020',
    'Copy': 'نسخ',
    'Back to top': 'العودة للأعلى'
  }
};
