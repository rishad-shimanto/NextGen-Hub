export type Lang = 'en' | 'bn';

export interface CourseItem {
  id: string;
  category: 'marketing' | 'design' | 'development' | 'automation';
  image: string;
  priceBdt: number;
  regularPriceBdt: number;
  rating: string;
  students: string;
  titleKey: TranslationKey;
  summaryKey: TranslationKey;
  durationKey: TranslationKey;
  levelKey: TranslationKey;
  instructorKey: TranslationKey;
}

export const HERO_WORKSPACE_IMAGE = '/src/assets/images/nextgen_hero_workspace_1797755874376.jpg';
export const LAB_PHOTO_IMAGE = '/src/assets/images/practical_marketing_lab_1797750765170.jpg';

export const translations = {
  en: {
    'meta.title': 'NextGen Freelance Hub — Practical Freelancing Training',
    'brand.name': 'NextGen Freelance Hub',
    'brand.short': 'NextGen Hub',

    // Navigation
    'nav.programs': 'Programs',
    'nav.mentorship': 'Mentorship',
    'nav.outcomes': 'Outcomes',
    'nav.faq': 'FAQ',
    'nav.wishlistAria': 'Open saved courses',
    'nav.accountAria': 'Open account menu',
    'nav.langSwitchAria': 'Switch language between English and Bengali',
    'nav.menuOpen': 'Open menu',
    'nav.menuClose': 'Close menu',

    // Hero
    'hero.kicker': 'New Cohort Open · Live Practical Labs',
    'hero.title': 'Build a Global Freelancing Career With Real Client Skills',
    'hero.subtitle':
      'Master performance marketing, UI/UX design, web development, and marketplace client acquisition through live mentor-led cohorts designed for Fiverr, Upwork, and direct agencies.',
    'hero.ctaPrimary': 'Explore Programs',
    'hero.ctaSecondary': 'Book Free Counseling',
    'hero.stat1Value': '12,000+',
    'hero.stat1Label': 'Active Learners',
    'hero.stat2Value': '94%',
    'hero.stat2Label': 'Project Completion',
    'hero.stat3Value': '6 Tracks',
    'hero.stat3Label': 'Live Cohorts',
    'hero.captionTitle': 'Next Cohort Starts Soon',
    'hero.captionMeta': 'Live interactive classes · Lifetime recordings · 24/7 mentor support',

    // Programs section
    'programs.kicker': 'Career Tracks',
    'programs.title': 'Practical Programs Built for Marketplace Income',
    'programs.subtitle':
      'Every program ends with a real client-ready portfolio project, profile optimization, and direct bidding feedback.',
    'filter.all': 'All Programs',
    'filter.marketing': 'Marketing',
    'filter.design': 'Design',
    'filter.development': 'Development',
    'filter.automation': 'Automation & Data',
    'course.enroll': 'Enroll Now',
    'course.save': 'Save course',
    'course.saved': 'Saved',
    'course.mentorPrefix': 'Mentor:',
    'course.learnersSuffix': 'learners',

    // Course 1
    'c1.title': 'Digital Marketing & Performance Ads Pro',
    'c1.summary':
      'Hands-on Meta Ads, Pixel & Conversion API, Google Ads, SEO, and client acquisition workflows for local and global brands.',
    'c1.duration': '12 Weeks · 36 Live Classes',
    'c1.level': 'Beginner to Pro',
    'c1.instructor': 'Ariful Rahman',

    // Course 2
    'c2.title': 'UI/UX Design & Responsive Web Systems',
    'c2.summary':
      'Design high-converting SaaS dashboards, mobile interfaces, and Figma design systems ready for international freelance clients.',
    'c2.duration': '14 Weeks · 42 Live Classes',
    'c2.level': 'All Levels',
    'c2.instructor': 'Farhana Yasmin',

    // Course 3
    'c3.title': 'Full-Stack Web Development (React & Node)',
    'c3.summary':
      'Build fast production websites, custom admin panels, and client web applications with clean TypeScript and cloud deployment.',
    'c3.duration': '16 Weeks · 48 Live Classes',
    'c3.level': 'Beginner Friendly',
    'c3.instructor': 'Mahmudul Hasan',

    // Course 4
    'c4.title': 'Search Engine Optimization (SEO) & Growth',
    'c4.summary':
      'Master keyword research, technical site audits, local SEO, content architecture, and monthly retainer reporting for agencies.',
    'c4.duration': '8 Weeks · 24 Live Classes',
    'c4.level': 'All Levels',
    'c4.instructor': 'Sadia Islam',

    // Course 5
    'c5.title': 'Brand Identity & Commercial Social Media Design',
    'c5.summary':
      'Create cohesive visual brands, ad creatives, and presentation decks that raise conversion rates and stand out on marketplaces.',
    'c5.duration': '10 Weeks · 30 Live Classes',
    'c5.level': 'Beginner Friendly',
    'c5.instructor': 'Tahmid Karim',

    // Course 6
    'c6.title': 'Analytics, Tracking & No-Code Client Automation',
    'c6.summary':
      'Configure GA4, Google Tag Manager, CRM funnels, and automated lead pipelines that businesses pay monthly retainers to maintain.',
    'c6.duration': '8 Weeks · 24 Live Classes',
    'c6.level': 'Intermediate',
    'c6.instructor': 'Nabil Chowdhury',

    // Mentorship
    'mentor.kicker': 'How It Works',
    'mentor.title': 'From Zero Experience to Confident Freelance Delivery',
    'mentor.subtitle':
      'Skip endless recorded playlists. Work side-by-side with senior practitioners who review every assignment and client proposal.',
    'mentor.step1Num': '01',
    'mentor.step1Title': 'Live Hands-On Labs',
    'mentor.step1Desc':
      'Learn inside real ad accounts, Figma canvases, and code editors during interactive weekly sessions with instant Q&A.',
    'mentor.step2Num': '02',
    'mentor.step2Title': 'Portfolio-Grade Projects',
    'mentor.step2Desc':
      'Deliver 3 to 5 realistic client briefs with detailed mentor feedback so you graduate with verifiable case studies.',
    'mentor.step3Num': '03',
    'mentor.step3Title': 'Marketplace & Client Launch',
    'mentor.step3Desc':
      'Optimize Fiverr gigs, write winning Upwork proposals, handle pricing calls, and set up secure international payouts.',
    'mentor.labCaption': 'Mentor-led collaborative studio sessions · Online & Offline support',

    // Outcomes / Testimonials
    'outcomes.kicker': 'Graduate Outcomes',
    'outcomes.title': 'Built by Practitioners, Proven by Learners',
    'outcomes.subtitle':
      'Real stories from freelancers, agency specialists, and business owners trained at NextGen Freelance Hub.',
    't1.name': 'Tanvir Ahmed',
    't1.role': 'Freelance Meta Ads Specialist',
    't1.result': '6 client retainers within 3 months',
    't1.quote':
      'Before joining, I only knew basic boosting. Now I run full Pixel, CAPI, and retargeting funnels for both international e-commerce brands and local stores.',
    't2.name': 'Nusrat Jahan',
    't2.role': 'UI/UX & Marketing Freelancer',
    't2.result': 'First $350 Fiverr order during the cohort',
    't2.quote':
      'The live feedback on my portfolio and proposal writing changed everything. I landed my first overseas client before the final module even ended.',
    't3.name': 'Rafiqul Islam',
    't3.role': 'Founder, Urban Fashion BD',
    't3.result': '2.4x monthly online revenue growth',
    't3.quote':
      'I enrolled to stop relying on outside agencies. Today my in-house team tracks every campaign properly and generates over double the monthly orders.',

    // FAQ
    'faq.kicker': 'Common Questions',
    'faq.title': 'Frequently Asked Questions',
    'f1.q': 'I am completely new. Can I join a cohort?',
    'f1.a':
      'Yes. Every track starts from fundamentals and guides you step by step toward real client delivery, with no prior experience required.',
    'f2.q': 'Do I need a laptop or computer to enroll?',
    'f2.a':
      'A laptop or desktop is strongly recommended for practical labs such as Ads Manager, Figma, SEO audits, and coding. You can also attend lectures from a phone at first.',
    'f3.q': 'What if I miss a live class?',
    'f3.a':
      'Every live session is recorded in HD and uploaded to your learning portal immediately after class with lifetime access and downloadable resources.',
    'f4.q': 'Can I pay the program fee in installments?',
    'f4.a':
      'Yes. All flagship cohorts support a 2-step installment plan so you can reserve your seat with a small booking fee and pay the remainder during the cohort.',

    // Wishlist Drawer
    'wishlist.title': 'Saved Programs',
    'wishlist.emptyTitle': 'No saved programs yet',
    'wishlist.emptyDesc': 'Tap the heart icon on any course card to bookmark it for later.',
    'wishlist.remove': 'Remove',
    'wishlist.enroll': 'Enroll',

    // Enrollment Modal
    'enroll.title': 'Reserve Your Seat',
    'enroll.subtitle': 'Complete the form below and our admissions team will contact you shortly.',
    'enroll.programLabel': 'Selected Program',
    'enroll.nameLabel': 'Full Name',
    'enroll.namePlaceholder': 'e.g. Tanvir Ahmed',
    'enroll.phoneLabel': 'Mobile Number (+880)',
    'enroll.phonePlaceholder': '+8801712345678',
    'enroll.emailLabel': 'Email Address (Optional)',
    'enroll.emailPlaceholder': 'you@example.com',
    'enroll.occLabel': 'Current Status',
    'enroll.modeLabel': 'Preferred Class Mode',
    'enroll.goalLabel': 'Primary Goal',
    'enroll.noteLabel': 'Questions or Notes (Optional)',
    'enroll.notePlaceholder': 'Batch schedule, payment plan, or career goals...',
    'enroll.submit': 'Submit Application',
    'enroll.submitting': 'Submitting...',
    'enroll.successTitle': 'Application Received!',
    'enroll.successBody':
      'Thank you for applying to NextGen Freelance Hub. Our team will reach out shortly to confirm your cohort seat.',
    'enroll.refLabel': 'Reference ID',
    'enroll.done': 'Done',
    'enroll.errName': 'Please enter your full name.',
    'enroll.errPhone': 'Enter a valid Bangladesh mobile number (e.g. +8801712345678 or 01712345678).',
    'enroll.errGeneric': 'Could not submit application. Please try again.',
    'enroll.counselingLabel': 'Free Career Counseling Session',

    // Checkout Payment Section
    'pay.sectionTitle': 'Payment Option',
    'pay.payLater': 'Pay Later (Reserve)',
    'pay.payNow': 'Pay Now',
    'pay.selectMethod': 'Select Payment Method',
    'pay.noMethods': 'No payment methods are currently enabled. Please reserve your seat and pay later.',
    'pay.accountLabel': 'Account / Wallet No.',
    'pay.holderLabel': 'Account Holder',
    'pay.bankLabel': 'Bank',
    'pay.branchLabel': 'Branch',
    'pay.routingLabel': 'Routing / IBAN',
    'pay.gatewayLabel': 'Gateway',
    'pay.copy': 'Copy',
    'pay.copied': 'Copied!',
    'pay.instructionsLabel': 'Payment Instructions',
    'pay.baseFee': 'Program Fee',
    'pay.extraFee': 'Processing Fee',
    'pay.totalPayable': 'Total Payable',
    'pay.limitsLabel': 'Allowed range:',
    'pay.outOfRangeMin': 'This method requires a minimum payment of',
    'pay.outOfRangeMax': 'This method allows a maximum payment of',
    'pay.senderLabel': 'Sender Number (Optional)',
    'pay.senderPlaceholder': '017XXXXXXXX',
    'pay.trxLabel': 'Transaction ID (TrxID) / Slip Ref',
    'pay.trxPlaceholder': 'e.g. BL9K3M7X2Q',
    'pay.errTrx': 'Please enter a valid Transaction ID (at least 3 characters).',
    'pay.errRange': 'Selected payment method does not support this fee amount.',
    'pay.securityNote': 'Never enter your card CVV, full card number, or wallet PIN here.',
    'pay.submittedMethod': 'Payment Method',
    'pay.submittedTrx': 'Submitted TrxID',
    'pay.submittedAmount': 'Amount Submitted',

    // Account Modal
    'account.title': 'Your Account',
    'account.subtitle': 'Sign in with Google to sync your profile or manage cohorts as an administrator.',
    'account.signIn': 'Continue with Google',
    'account.signOut': 'Sign Out',
    'account.savedCount': 'Saved Courses',
    'account.roleLabel': 'Account Role',
    'account.adminCta': 'Open Admin CMS Panel',
    'account.roleAdmin': 'Administrator',
    'account.roleStaff': 'Staff',
    'account.roleStudent': 'Learner',
    'account.signedInAs': 'Signed in as',

    // Footer
    'footer.tagline':
      'Practical, mentor-led freelancing education built to help learners launch sustainable careers and grow digital businesses worldwide.',
    'footer.colLinks': 'Explore',
    'footer.colContact': 'Contact',
    'footer.address': 'Mirpur-10, Dhaka 1216, Bangladesh (Online & Studio)',
    'footer.adminLink': 'Admin Console',
    'footer.copyright': '© 2026 NextGen Freelance Hub. All rights reserved.',
  },

  bn: {
    'meta.title': 'নেক্সটজেন ফ্রিল্যান্স হাব — প্র্যাকটিক্যাল ফ্রিল্যান্সিং ট্রেনিং',
    'brand.name': 'NextGen Freelance Hub',
    'brand.short': 'NextGen Hub',

    // Navigation
    'nav.programs': 'কোর্সসমূহ',
    'nav.mentorship': 'মেন্টরশিপ',
    'nav.outcomes': 'সফলতা',
    'nav.faq': 'জিজ্ঞাসা',
    'nav.wishlistAria': 'সংরক্ষিত কোর্স দেখুন',
    'nav.accountAria': 'অ্যাকাউন্ট মেনু খুলুন',
    'nav.langSwitchAria': 'ইংরেজি ও বাংলার মধ্যে ভাষা পরিবর্তন করুন',
    'nav.menuOpen': 'মেনু খুলুন',
    'nav.menuClose': 'মেনু বন্ধ করুন',

    // Hero
    'hero.kicker': 'নতুন ব্যাচে ভর্তি চলছে · লাইভ প্র্যাকটিক্যাল ল্যাব',
    'hero.title': 'বাস্তব ক্লায়েন্ট স্কিল শিখে গড়ে তুলুন আন্তর্জাতিক ফ্রিল্যান্সিং ক্যারিয়ার',
    'hero.subtitle':
      'Fiverr, Upwork ও গ্লোবাল এজেন্সিতে কাজের উপযোগী করে সাজানো প্র্যাকটিক্যাল মেন্টর-লেড কোর্স—ডিজিটাল মার্কেটিং, UI/UX ডিজাইন, ওয়েব ডেভেলপমেন্ট ও ক্লায়েন্ট হান্টিং।',
    'hero.ctaPrimary': 'কোর্সগুলো দেখুন',
    'hero.ctaSecondary': 'ফ্রি কাউন্সেলিং নিন',
    'hero.stat1Value': '১২,০০০+',
    'hero.stat1Label': 'সক্রিয় শিক্ষার্থী',
    'hero.stat2Value': '৯৪%',
    'hero.stat2Label': 'প্রজেক্ট সম্পন্ন হার',
    'hero.stat3Value': '৬টি ট্র্যাক',
    'hero.stat3Label': 'লাইভ ব্যাচ',
    'hero.captionTitle': 'আগামী ব্যাচ খুব শীঘ্রই শুরু হচ্ছে',
    'hero.captionMeta': 'লাইভ ইন্টারঅ্যাক্টিভ ক্লাস · লাইফটাইম রেকর্ড ভিডিও · ২৪/৭ মেন্টর সাপোর্ট',

    // Programs section
    'programs.kicker': 'ক্যারিয়ার ট্র্যাক',
    'programs.title': 'মার্কেটপ্লেস আয়ের জন্য বাস্তবভিত্তিক প্রোগ্রামসমূহ',
    'programs.subtitle':
      'প্রতিটি কোর্স শেষে থাকছে ক্লায়েন্ট-রেডি পোর্টফোলিও প্রজেক্ট, প্রোফাইল অপটিমাইজেশন ও সরাসরি বিডিং ফিডব্যাক।',
    'filter.all': 'সব কোর্স',
    'filter.marketing': 'মার্কেটিং',
    'filter.design': 'ডিজাইন',
    'filter.development': 'ডেভেলপমেন্ট',
    'filter.automation': 'অটোমেশন ও ডাটা',
    'course.enroll': 'ভর্তি হন',
    'course.save': 'সংরক্ষণ করুন',
    'course.saved': 'সংরক্ষিত',
    'course.mentorPrefix': 'মেন্টর:',
    'course.learnersSuffix': 'শিক্ষার্থী',

    // Course 1
    'c1.title': 'ডিজিটাল মার্কেটিং ও পারফরম্যান্স অ্যাডস প্রো',
    'c1.summary':
      'দেশি ও বিদেশি ব্র্যান্ডের জন্য প্র্যাকটিক্যাল Meta Ads, Pixel ও Conversion API, Google Ads, SEO এবং ক্লায়েন্ট হান্টিং।',
    'c1.duration': '১২ সপ্তাহ · ৩৬টি লাইভ ক্লাস',
    'c1.level': 'বিগিনার থেকে প্রো',
    'c1.instructor': 'আরিফুল রহমান',

    // Course 2
    'c2.title': 'UI/UX ডিজাইন ও রেসপনসিভ ওয়েব সিস্টেম',
    'c2.summary':
      'আন্তর্জাতিক ক্লায়েন্টের জন্য হাই-কনভার্টিং SaaS ড্যাশবোর্ড, মোবাইল ইন্টারফেস এবং আধুনিক Figma ডিজাইন সিস্টেম তৈরি।',
    'c2.duration': '১৪ সপ্তাহ · ৪২টি লাইভ ক্লাস',
    'c2.level': 'সবার জন্য উপযোগী',
    'c2.instructor': 'ফারহানা ইয়াসমিন',

    // Course 3
    'c3.title': 'ফুল-স্ট্যাক ওয়েব ডেভেলপমেন্ট (React ও Node)',
    'c3.summary':
      'দ্রুতগতির প্রোডাকশন ওয়েবসাইট, কাস্টম অ্যাডমিন প্যানেল এবং ক্লায়েন্ট ওয়েব অ্যাপ তৈরি ও ক্লাউড ডিপ্লয়মেন্ট।',
    'c3.duration': '১৬ সপ্তাহ · ৪৮টি লাইভ ক্লাস',
    'c3.level': 'নতুনদের উপযোগী',
    'c3.instructor': 'মাহমুদুল হাসান',

    // Course 4
    'c4.title': 'সার্চ ইঞ্জিন অপটিমাইজেশন (SEO) ও গ্রোথ',
    'c4.summary':
      'কিওয়ার্ড রিসার্চ, টেকনিক্যাল সাইট অডিট, লোকাল SEO, কন্টেন্ট স্ট্র্যাটেজি এবং এজেন্সির মাসিক রিটেইনার রিপোর্টিং।',
    'c4.duration': '৮ সপ্তাহ · ২৪টি লাইভ ক্লাস',
    'c4.level': 'সবার জন্য উপযোগী',
    'c4.instructor': 'সাদিয়া ইসলাম',

    // Course 5
    'c5.title': 'ব্র্যান্ড আইডেন্টিটি ও কমার্শিয়াল সোশ্যাল মিডিয়া ডিজাইন',
    'c5.summary':
      'ভিজ্যুয়াল ব্র্যান্ডিং, অ্যাড ক্রিয়েটিভ এবং প্রফেশনাল প্রেজেন্টেশন ডেক ডিজাইন যা মার্কেটপ্লেসে আলাদা করে তোলে।',
    'c5.duration': '১০ সপ্তাহ · ৩০টি লাইভ ক্লাস',
    'c5.level': 'নতুনদের উপযোগী',
    'c5.instructor': 'তাহমিদ করিম',

    // Course 6
    'c6.title': 'অ্যানালিটিক্স, ট্র্যাকিং ও নো-কোড অটোমেশন',
    'c6.summary':
      'GA4, Google Tag Manager, CRM ফানেল এবং স্বয়ংক্রিয় লিড পাইপলাইন সেটআপ করে নিয়মিত মাসিক আয় নিশ্চিত করুন।',
    'c6.duration': '৮ সপ্তাহ · ২৪টি লাইভ ক্লাস',
    'c6.level': 'ইন্টারমিডিয়েট',
    'c6.instructor': 'নাবিল চৌধুরী',

    // Mentorship
    'mentor.kicker': 'শেখার পদ্ধতি',
    'mentor.title': 'একদম নতুন থেকে আত্মবিশ্বাসী ফ্রিল্যান্সিং ডেলিভারি',
    'mentor.subtitle':
      'অগোছালো ভিডিও দেখে সময় নষ্ট নয়। অভিজ্ঞ মেন্টরদের সরাসরি তত্ত্বাবধানে প্রতিটি অ্যাসাইনমেন্ট ও ক্লায়েন্ট প্রপোজাল শিখুন।',
    'mentor.step1Num': '০১',
    'mentor.step1Title': 'লাইভ প্র্যাকটিক্যাল ল্যাব',
    'mentor.step1Desc':
      'সাপ্তাহিক লাইভ সেশনে সরাসরি অ্যাড অ্যাকাউন্ট, Figma ও কোড এডিটরে কাজ করুন এবং তাৎক্ষণিক প্রশ্নোত্তর পান।',
    'mentor.step2Num': '০২',
    'mentor.step2Title': 'পোর্টফোলিও উপযোগী প্রজেক্ট',
    'mentor.step2Desc':
      'মেন্টর ফিডব্যাকসহ ৩ থেকে ৫টি বাস্তব ক্লায়েন্ট প্রজেক্ট শেষ করে শক্তিশালী কেস স্টাডি নিয়ে বের হন।',
    'mentor.step3Num': '০৩',
    'mentor.step3Title': 'মার্কেটপ্লেস ও ক্লায়েন্ট লঞ্চ',
    'mentor.step3Desc':
      'Fiverr গিগ অপটিমাইজেশন, Upwork প্রপোজাল রাইটিং, প্রাইসিং কল এবং আন্তর্জাতিক পেমেন্ট সেটআপ শিখুন।',
    'mentor.labCaption': 'মেন্টর-লেড কোলাবোরেটিভ স্টুডিও সেশন · অনলাইন ও অফলাইন সাপোর্ট',

    // Outcomes / Testimonials
    'outcomes.kicker': 'শিক্ষার্থীদের সফলতা',
    'outcomes.title': 'অভিজ্ঞদের নির্দেশনায় গড়া, শিক্ষার্থীদের ফলাফলে প্রমাণিত',
    'outcomes.subtitle':
      'নেক্সটজেন ফ্রিল্যান্স হাব থেকে প্রশিক্ষিত ফ্রিল্যান্সার, এজেন্সি বিশেষজ্ঞ ও উদ্যোক্তাদের বাস্তব অভিজ্ঞতা।',
    't1.name': 'তানভীর আহমেদ',
    't1.role': 'ফ্রিল্যান্স Meta Ads স্পেশালিস্ট',
    't1.result': 'প্রথম ৩ মাসে ৬টি ক্লায়েন্ট প্রজেক্ট',
    't1.quote':
      'ভর্তির আগে সাধারণ বুস্ট ছাড়া কিছুই জানতাম না। এখন দেশি-বিদেশি ই-কমার্স ব্র্যান্ডের জন্য Pixel, CAPI ও Retargeting ফানেল পরিচালনা করছি।',
    't2.name': 'নুসরাত জাহান',
    't2.role': 'UI/UX ও মার্কেটিং ফ্রিল্যান্সার',
    't2.result': 'কোর্স চলাকালীনই ৩৫০ ডলারের প্রথম অর্ডার',
    't2.quote':
      'পোর্টফোলিও ও প্রপোজাল লেখার ওপর মেন্টরদের লাইভ ফিডব্যাক আমার পুরো দৃষ্টিভঙ্গি বদলে দিয়েছে। ফাইনাল মডিউলের আগেই প্রথম অর্ডার পেয়েছি।',
    't3.name': 'রফিকুল ইসলাম',
    't3.role': 'প্রতিষ্ঠাতা, আরবান ফ্যাশন বিডি',
    't3.result': 'মাসিক অনলাইন আয় ২.৪ গুণ বৃদ্ধি',
    't3.quote':
      'বাইরের এজেন্সির ওপর নির্ভরশীলতা কমাতে ভর্তি হয়েছিলাম। এখন নিজের টিম দিয়ে প্রতিটি ক্যাম্পেইন সঠিকভাবে ট্র্যাক করে দ্বিগুণের বেশি অর্ডার পাচ্ছি।',

    // FAQ
    'faq.kicker': 'সাধারণ প্রশ্নোত্তর',
    'faq.title': 'আপনার মনে থাকা সাধারণ জিজ্ঞাসা',
    'f1.q': 'আমি একদম নতুন, আমি কি কোর্সটিতে ভর্তি হতে পারব?',
    'f1.a':
      'হ্যাঁ, অবশ্যই। আমাদের প্রতিটি ট্র্যাক একদম বেসিক থেকে শুরু করে বাস্তব ক্লায়েন্ট প্রজেক্ট পর্যন্ত ধাপে ধাপে শেখানো হয়।',
    'f2.q': 'কোর্সটি করতে কি ল্যাপটপ বা কম্পিউটার থাকা জরুরি?',
    'f2.a':
      'অ্যাড ম্যানেজার, Figma, SEO অডিট ও কোডিং প্র্যাকটিসের জন্য ল্যাপটপ বা ডেস্কটপ থাকা অত্যন্ত সহায়ক। তবে শুরুতে ক্লাস দেখার জন্য স্মার্টফোন ব্যবহার করা যাবে।',
    'f3.q': 'কোনো লাইভ ক্লাস মিস করলে কী হবে?',
    'f3.a':
      'প্রতিটি লাইভ ক্লাস শেষ হওয়ার পরপরই HD রেকর্ড ভিডিও ও প্রয়োজনীয় রিসোর্স পোর্টালে দেওয়া হয়, যা আপনি আজীবন দেখতে পারবেন।',
    'f4.q': 'কোর্স ফি কি কিস্তিতে পরিশোধ করা যায়?',
    'f4.a':
      'হ্যাঁ, সবগুলো প্রোগ্রামে ২ কিস্তিতে ফি পরিশোধের সুবিধা রয়েছে। অল্প বুকিং ফি দিয়ে আসন নিশ্চিত করে বাকিটা ক্লাস চলাকালীন দিতে পারবেন।',

    // Wishlist Drawer
    'wishlist.title': 'সংরক্ষিত কোর্সসমূহ',
    'wishlist.emptyTitle': 'কোনো কোর্স সংরক্ষিত নেই',
    'wishlist.emptyDesc': 'পরে দেখার জন্য যেকোনো কোর্স কার্ডের হার্ট আইকনে ক্লিক করুন।',
    'wishlist.remove': 'সরিয়ে ফেলুন',
    'wishlist.enroll': 'ভর্তি হন',

    // Enrollment Modal
    'enroll.title': 'আপনার আসন বুক করুন',
    'enroll.subtitle': 'নিচের তথ্যগুলো পূরণ করুন। আমাদের অ্যাডমিশন টিম শীঘ্রই আপনার সাথে যোগাযোগ করবে।',
    'enroll.programLabel': 'নির্বাচিত প্রোগ্রাম',
    'enroll.nameLabel': 'পূর্ণ নাম',
    'enroll.namePlaceholder': 'যেমন: তানভীর আহমেদ',
    'enroll.phoneLabel': 'মোবাইল নম্বর (+880)',
    'enroll.phonePlaceholder': '+8801712345678',
    'enroll.emailLabel': 'ইমেইল ঠিকানা (ঐচ্ছিক)',
    'enroll.emailPlaceholder': 'you@example.com',
    'enroll.occLabel': 'বর্তমান পেশা',
    'enroll.modeLabel': 'পছন্দের ক্লাস মাধ্যম',
    'enroll.goalLabel': 'মূল উদ্দেশ্য',
    'enroll.noteLabel': 'প্রশ্ন বা নোট (ঐচ্ছিক)',
    'enroll.notePlaceholder': 'ব্যাচের সময়সূচি, কিস্তি বা ক্যারিয়ার লক্ষ্য লিখুন...',
    'enroll.submit': 'আবেদন জমা দিন',
    'enroll.submitting': 'জমা হচ্ছে...',
    'enroll.successTitle': 'আপনার আবেদন সফলভাবে গৃহীত হয়েছে!',
    'enroll.successBody':
      'NextGen Freelance Hub-এ আবেদন করার জন্য ধন্যবাদ। খুব শীঘ্রই আমাদের টিম আপনার সাথে যোগাযোগ করে আসন নিশ্চিত করবে।',
    'enroll.refLabel': 'রেফারেন্স ID',
    'enroll.done': 'ঠিক আছে',
    'enroll.errName': 'অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।',
    'enroll.errPhone': 'সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন: +8801712345678 বা 01712345678)।',
    'enroll.errGeneric': 'আবেদন জমা দেওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
    'enroll.counselingLabel': 'ফ্রি ক্যারিয়ার কাউন্সেলিং সেশন',

    // Checkout Payment Section
    'pay.sectionTitle': 'পেমেন্ট অপশন',
    'pay.payLater': 'পরে পরিশোধ (সিট বুক)',
    'pay.payNow': 'এখনই পেমেন্ট করুন',
    'pay.selectMethod': 'পেমেন্ট মাধ্যম নির্বাচন করুন',
    'pay.noMethods': 'এই মুহূর্তে কোনো পেমেন্ট মাধ্যম চালু নেই। অনুগ্রহ করে সিট বুক করে পরে পেমেন্ট করুন।',
    'pay.accountLabel': 'অ্যাকাউন্ট / ওয়ালেট নম্বর',
    'pay.holderLabel': 'প্রাপকের নাম',
    'pay.bankLabel': 'ব্যাংক',
    'pay.branchLabel': 'শাখা',
    'pay.routingLabel': 'Routing / IBAN',
    'pay.gatewayLabel': 'গেটওয়ে',
    'pay.copy': 'কপি',
    'pay.copied': 'কপি হয়েছে!',
    'pay.instructionsLabel': 'পেমেন্ট নির্দেশনা',
    'pay.baseFee': 'কোর্স ফি',
    'pay.extraFee': 'অতিরিক্ত চার্জ',
    'pay.totalPayable': 'মোট পরিশোধযোগ্য',
    'pay.limitsLabel': 'সীমা:',
    'pay.outOfRangeMin': 'এই মাধ্যমে সর্বনিম্ন পেমেন্ট সীমা',
    'pay.outOfRangeMax': 'এই মাধ্যমে সর্বোচ্চ পেমেন্ট সীমা',
    'pay.senderLabel': 'প্রেরকের নম্বর (ঐচ্ছিক)',
    'pay.senderPlaceholder': '017XXXXXXXX',
    'pay.trxLabel': 'Transaction ID (TrxID) / স্লিপ নং',
    'pay.trxPlaceholder': 'যেমন: BL9K3M7X2Q',
    'pay.errTrx': 'অনুগ্রহ করে সঠিক Transaction ID দিন (কমপক্ষে ৩ অক্ষর)।',
    'pay.errRange': 'নির্বাচিত পেমেন্ট মাধ্যমটি এই পরিমাণ ফির জন্য প্রযোজ্য নয়।',
    'pay.securityNote': 'কখনোই আপনার কার্ডের CVV, সম্পূর্ণ কার্ড নম্বর বা ওয়ালেট PIN এখানে দেবেন না।',
    'pay.submittedMethod': 'পেমেন্ট মাধ্যম',
    'pay.submittedTrx': 'জমাকৃত TrxID',
    'pay.submittedAmount': 'জমাকৃত পরিমাণ',

    // Account Modal
    'account.title': 'আপনার অ্যাকাউন্ট',
    'account.subtitle': 'আপনার প্রোফাইল সংরক্ষণ বা অ্যাডমিন হিসেবে ব্যাচ পরিচালনা করতে Google দিয়ে লগইন করুন।',
    'account.signIn': 'Google দিয়ে লগইন করুন',
    'account.signOut': 'লগআউট করুন',
    'account.savedCount': 'সংরক্ষিত কোর্স',
    'account.roleLabel': 'অ্যাকাউন্ট রোল',
    'account.adminCta': 'অ্যাডমিন প্যানেল খুলুন',
    'account.roleAdmin': 'সুপার অ্যাডমিন',
    'account.roleStaff': 'স্টাফ',
    'account.roleStudent': 'শিক্ষার্থী',
    'account.signedInAs': 'লগইন করা অ্যাকাউন্ট',

    // Footer
    'footer.tagline':
      'বাস্তবমুখী ও মেন্টর-লেড ফ্রিল্যান্সিং প্রশিক্ষণ প্ল্যাটফর্ম—যা শিক্ষার্থীদের আন্তর্জাতিক ক্যারিয়ার ও ডিজিটাল ব্যবসা গড়তে সাহায্য করে।',
    'footer.colLinks': 'দ্রুত লিংক',
    'footer.colContact': 'যোগাযোগ',
    'footer.address': 'মিরপুর-১০, ঢাকা-১২১৬, বাংলাদেশ (অনলাইন ও স্টুডিও)',
    'footer.adminLink': 'অ্যাডমিন প্যানেল',
    'footer.copyright': '© 2026 NextGen Freelance Hub. সর্বস্বত্ব সংরক্ষিত।',
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

export const COURSES: CourseItem[] = [
  {
    id: 'dm-pro',
    category: 'marketing',
    image: '/src/assets/images/course_digital_marketing_1797755875862.jpg',
    priceBdt: 6500,
    regularPriceBdt: 12000,
    rating: '4.9',
    students: '3,400+',
    titleKey: 'c1.title',
    summaryKey: 'c1.summary',
    durationKey: 'c1.duration',
    levelKey: 'c1.level',
    instructorKey: 'c1.instructor',
  },
  {
    id: 'uiux-web',
    category: 'design',
    image: '/src/assets/images/course_web_design_1797755877018.jpg',
    priceBdt: 7500,
    regularPriceBdt: 14000,
    rating: '4.9',
    students: '2,650+',
    titleKey: 'c2.title',
    summaryKey: 'c2.summary',
    durationKey: 'c2.duration',
    levelKey: 'c2.level',
    instructorKey: 'c2.instructor',
  },
  {
    id: 'fullstack-web',
    category: 'development',
    image: '/src/assets/images/nextgen_hero_workspace_1797755874376.jpg',
    priceBdt: 8500,
    regularPriceBdt: 16000,
    rating: '4.8',
    students: '2,120+',
    titleKey: 'c3.title',
    summaryKey: 'c3.summary',
    durationKey: 'c3.duration',
    levelKey: 'c3.level',
    instructorKey: 'c3.instructor',
  },
  {
    id: 'seo-growth',
    category: 'marketing',
    image: '/src/assets/images/practical_marketing_lab_1797750765170.jpg',
    priceBdt: 4800,
    regularPriceBdt: 9000,
    rating: '4.8',
    students: '1,890+',
    titleKey: 'c4.title',
    summaryKey: 'c4.summary',
    durationKey: 'c4.duration',
    levelKey: 'c4.level',
    instructorKey: 'c4.instructor',
  },
  {
    id: 'brand-design',
    category: 'design',
    image: '/src/assets/images/course_web_design_1797755877018.jpg',
    priceBdt: 5200,
    regularPriceBdt: 10000,
    rating: '4.9',
    students: '1,540+',
    titleKey: 'c5.title',
    summaryKey: 'c5.summary',
    durationKey: 'c5.duration',
    levelKey: 'c5.level',
    instructorKey: 'c5.instructor',
  },
  {
    id: 'analytics-auto',
    category: 'automation',
    image: '/src/assets/images/course_digital_marketing_1797755875862.jpg',
    priceBdt: 5800,
    regularPriceBdt: 11000,
    rating: '4.9',
    students: '1,180+',
    titleKey: 'c6.title',
    summaryKey: 'c6.summary',
    durationKey: 'c6.duration',
    levelKey: 'c6.level',
    instructorKey: 'c6.instructor',
  },
];

export const TESTIMONIALS_DATA = [
  {
    id: 't1',
    avatar: '/src/assets/images/student_tanvir_1797750763779.jpg',
    nameKey: 't1.name' as TranslationKey,
    roleKey: 't1.role' as TranslationKey,
    resultKey: 't1.result' as TranslationKey,
    quoteKey: 't1.quote' as TranslationKey,
  },
  {
    id: 't2',
    avatar: '/src/assets/images/student_nusrat_1797750763331.jpg',
    nameKey: 't2.name' as TranslationKey,
    roleKey: 't2.role' as TranslationKey,
    resultKey: 't2.result' as TranslationKey,
    quoteKey: 't2.quote' as TranslationKey,
  },
  {
    id: 't3',
    avatar: '/src/assets/images/student_rafiq_1797750765378.jpg',
    nameKey: 't3.name' as TranslationKey,
    roleKey: 't3.role' as TranslationKey,
    resultKey: 't3.result' as TranslationKey,
    quoteKey: 't3.quote' as TranslationKey,
  },
];

export function formatCurrency(amountBdt: number, lang: Lang): string {
  const formatted = Number(amountBdt).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US');
  return `৳${formatted}`;
}
