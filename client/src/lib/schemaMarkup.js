// JSON-LD schema markup from the digital marketing team's "Schema Markup Code" document.
// The Organization (Corporation) schema is global and lives in client/index.html (every page).
// PAGE_SCHEMA holds only each page's own blocks, keyed by URL path; the Seo component loads the
// blocks for the current URL only. Do not add the Corporation schema here (one copy per page).

export const SITE_URL = 'https://vetriitsystems.com';
const SITE = SITE_URL;

const breadcrumb = (homeName, name, path) => ({
  '@context': 'https://schema.org/',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: homeName, item: `${SITE}/` },
    { '@type': 'ListItem', position: 2, name, item: `${SITE}${path}` },
  ],
});

const faqPage = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map(([name, text]) => ({
    '@type': 'Question',
    name,
    acceptedAnswer: { '@type': 'Answer', text },
  })),
});

const video = (name, description, duration) => ({
  '@context': 'https://schema.org',
  '@type': 'VideoObject',
  name,
  description,
  uploadDate: '2026-11-03',
  duration,
});

export const PAGE_SCHEMA = {
  // 01 Explore VIS (Home)
  '/': [
    {
      '@context': 'https://schema.org/',
      '@type': 'WebSite',
      name: 'Vetri IT Systems Private Limited',
      url: `${SITE}/`,
    },
  ],

  // 02 Website Development
  '/website-development': [
    breadcrumb('Home', 'Website Development', '/website-development'),
    faqPage([
      ['How much does website development cost?', 'Our packages start at ₹3,000 + GST. Custom website pricing depends on your requirements.'],
      ['How long does website development take?', "The timeline depends on the website's size, features and content readiness."],
      ['Is domain and hosting included?', 'One year of domain and server services is included in eligible packages, subject to terms.'],
      ['Do you develop e-commerce websites?', 'Yes. We develop online stores with product catalogues and suitable payment integrations.'],
      ['Will my website be mobile-friendly and SEO-friendly?', 'Yes. We build responsive websites with fundamental on-page SEO practices.'],
      ['Do you provide website maintenance?', 'Yes. Maintenance and support are available based on the selected service plan.'],
    ]),
  ],

  // 03 Mobile App Development
  '/app-development': [
    breadcrumb('Home page', 'Mobile App Development Service page', '/app-development'),
    faqPage([
      ['Which mobile app development company should I choose for my business?', 'Choose one that designs around your business and includes testing and deployment. Vetri IT Systems builds custom Android apps with clear pricing and no generic templates, so you know what you get.'],
      ['How much does mobile app development cost?', 'Our Custom Business Mobile App package is ₹9,999 + GST, and our E-Commerce Mobile App starts at ₹19,999 + GST. Advanced features are quoted separately.'],
      ['How fast will my app be ready?', 'The Custom Business Mobile App is ready in 2 weeks. The E-Commerce Mobile App takes 30–45 working days from design approval and receipt of content.'],
      ['Do I need to provide content?', 'Yes. You share your business content, images and details, and we design and build the app around them.'],
      ['Is this a template-based app?', 'No. Your app is custom designed around your business. We never simply drop your content into a recycled template.'],
      ['Is GST included in the price?', 'No. The package prices are exclusive of GST.'],
      ['Can I publish the app on Google Play Store?', 'Yes. We provide Google Play Store listing setup and deployment support for your Android app. Google Play publishing fees, if applicable, are separate.'],
      ['How many products can I add in the e-commerce app?', 'The package supports up to 25 products. Additional products are quoted separately.'],
      ['Is an admin panel included?', 'Yes. A basic web admin panel is included to manage products, categories, images, prices, banners and enquiries. A separate admin mobile app can be added as an extra.'],
    ]),
  ],

  // 04 Software Development
  '/software-development': [
    breadcrumb('Home', 'Software Development', '/software-development'),
    faqPage([
      ['How much does custom software development cost?', 'The cost depends on the features, number of users and integrations you need. Share your requirement and we will send a quote.'],
      ['How long does software development take?', 'The timeline depends on the size of the software, the features and how quickly content and feedback are shared.'],
      ['What is a bespoke software development service?', 'It means software built specifically for your business and your workflow, instead of using a ready-made tool that only partly fits.'],
      ['Do you build GST billing software?', 'Yes. We build GST billing software with invoicing and GST reporting, and can customise it for your business.'],
      ['Can you add AI solutions to my software?', 'Yes. We can add AI solutions and automation where they save time, such as smart reports and workflow automation.'],
      ['Do you provide hosting and maintenance?', 'Yes. Cloud hosting, security support and annual maintenance are available based on the selected plan.'],
      ['Do you provide SEO and content support?', 'Yes. SEO and content writing are available as add-on services.'],
    ]),
  ],

  // 05 Digital Marketing
  '/digital-marketing': [
    breadcrumb('Home', 'Digital Marketing', '/digital-marketing'),
    faqPage([
      ['What are digital marketing services?', 'Digital marketing services help businesses promote themselves online through SEO, social media, Google Ads, content marketing and branding.'],
      ['How much do digital marketing packages cost?', 'Cost depends on the services you choose and your goals. Our SEO + GSC Growth Package starts at ₹3,000 + GST. Contact us for a quote based on your requirements.'],
      ['How long does digital marketing take to show results?', 'Paid ads can bring enquiries quickly, while SEO and content marketing usually take a few months to build lasting results.'],
      ['Do you provide both website development and digital marketing?', 'Yes. We build business websites and also promote them through SEO, social media and online advertising.'],
      ['What makes the best digital marketing agency?', 'The best digital marketing agency understands your business, sets clear goals, reports openly and focuses on enquiries and sales rather than vanity numbers.'],
      ['What do digital marketing agency services include?', 'Our digital marketing agency services include SEO, social media marketing, Google Ads, content marketing and digital branding.'],
      ['Do online advertising agencies handle ad spend?', 'Ad spend is paid separately to the platform (such as Google or Meta). Our fee covers campaign setup, management and reporting.'],
      ['Do you work with small businesses?', 'Yes. Our flexible packages suit small and growing businesses as well as established companies.'],
    ]),
  ],

  // 06 Graphic Design
  '/graphic-design-services': [
    breadcrumb('Home', 'Graphic Design', '/graphic-design-services'),
    faqPage([
      ['What design services does Vetri IT Systems offer?', 'Our current package includes custom logo design, front-and-back visiting card design and a four-page A5 brochure design.'],
      ['How much does the design package cost?', 'The complete package costs ₹2,000. It includes one customized logo, one front-and-back business visiting card design, and one four-page A5 brochure design.'],
      ['What is included in the logo design service?', 'One customized logo design tailored to your business identity, with final files provided in PDF and JPG formats.'],
      ['Do you provide professional visiting card design?', 'Yes. The package includes one business visiting card design with front and back layouts, your business details and styling coordinated with your logo and brand colours.'],
      ['What brochure format do you design?', 'The package includes one customized A5 brochure design with four pages, business information and service highlights. Extra pages are ₹250 per page.'],
      ['What file formats will I receive?', 'Final files for the logo, visiting card and brochure are provided in PDF and JPG formats.'],
      ['What information do I need to provide?', 'Your business name, contact details, brochure content, any images you want to use and your preferred brand colours. Delivery starts once everything is received.'],
      ['How much does brochure design cost?', 'The complete package costs ₹2,000. It includes one customized logo, one front-and-back business visiting card design and one four-page A5 brochure design.'],
      ['Do you offer brochure design and printing?', 'We provide the design. Printing charges are not included in the package.'],
      ['Can I add more brochure pages?', 'Yes. Additional brochure pages cost ₹250 per page.'],
      ['How long does delivery take?', 'Delivery is within seven working days after all required business details, content and images are received.'],
      ['What if I need changes after final approval?', 'Changes after final approval are charged separately.'],
    ]),
  ],

  // 07 Vetri Products
  '/solutions': [
    breadcrumb('Home', 'Vetri Products', '/solutions'),
    video('Vetri Bills', 'Billing software to create GST invoices, manage invoices and keep your business organised.', 'PT0M56S'),
    video('VTMS', 'Training management system to manage training batches, attendance and trainee progress.', 'PT1M0S'),
    video('Vetri Files', 'Online PDF tools to compress, merge, split, sign, lock and convert your documents.', 'PT0M51S'),
    faqPage([
      ['What is Vetri Bills?', 'Vetri Bills is billing software from Vetri IT Systems. It helps you simplify billing, manage invoices and keep your business organised.'],
      ['Can I create GST invoices with Vetri Bills?', 'Yes. GST invoices are one of the key features shown for Vetri Billing. Contact our team to discuss your billing requirements.'],
      ['What can I manage with VTMS?', 'VTMS is a training management system. It helps you manage training batches, attendance and trainee progress.'],
      ['Which PDF tools does Vetri Files offer?', 'Vetri Files includes tools to compress PDF, add signature, lock PDF, unlock PDF, merge PDFs, split PDF, convert Word to PDF, convert Word to HTML and extract text from scanned documents. It also has image tools.'],
      ['How do I choose the right Vetri product?', 'Choose Vetri Billing for billing and invoices, VTMS for training management, and Vetri Files for document tools. If you are not sure, talk to our team and we will help you decide.'],
      ['Can Vetri IT Systems develop a custom product for my business?', 'Yes. Along with Vetri Billing, VTMS and Vetri Files, we develop custom software products around your business requirements. Use the enquiry form or call us on +91-8438781327 to discuss your idea.'],
      ['How can I discuss a product with Vetri IT Systems?', 'Click Discuss This Product on any product card, or use the enquiry form below. You can also call us on +91-8438781327.'],
    ]),
  ],

  // 08 Our Projects
  '/projects': [
    breadcrumb('Home', 'Our Projects', '/projects'),
    faqPage([
      ['What services does Vetri IT Systems offer?', 'Vetri IT Systems offers website development, mobile app development, custom software development, digital marketing and graphic design services.'],
      ['What projects has Vetri IT Systems worked on?', 'Our portfolio includes business websites, booking platforms, mobile applications, custom software solutions, digital marketing work and graphic design projects across different industries.'],
      ['Do you develop mobile apps?', 'Yes. We develop Android applications, including solutions for retail point-of-sale and telehealth use cases.'],
      ['Do you build websites with online booking?', 'Yes. We develop booking-focused websites for businesses that need customers to explore services and submit bookings or enquiries online.'],
      ['Do you build custom software for businesses?', 'Yes. We develop custom software based on business requirements, including solutions designed to help organise business workflows.'],
      ['Do you offer digital marketing?', "Yes. Our digital marketing services include SEO and social media marketing, depending on the client's requirements."],
      ['How can I discuss a project with Vetri IT Systems?', 'Click “Talk to Our Team” to discuss your requirements with Vetri IT Systems.'],
    ]),
  ],

  // 09 About (Corporation block is global, not repeated here)
  '/about': [
    breadcrumb('Home', 'About', '/about'),
    faqPage([
      ['What does Vetri IT Systems do?', 'Vetri IT Systems is an IT solutions company based in Surandai, Tamil Nadu, providing website, mobile app, Custom software development, and Digital Marketing services for businesses.'],
      ['Where is Vetri IT Systems located?', 'Vetri IT Systems is located in Surandai, Tamil Nadu, India.'],
      ['What services does Vetri IT Systems offer?', 'We offer website development, mobile app development, software development, UI/UX design, digital marketing and AI solutions.'],
      ['Does Vetri IT Systems provide customized software solutions?', 'Yes, we develop software solutions tailored to your business needs, workflows and specific requirements.'],
      ['What software products does Vetri IT Systems offer?', 'Our products include Vetri Bills and Vetri Files, designed to support business operations and improve workflow efficiency.'],
      ['How can I start a project with Vetri IT Systems?', 'Contact our team through our website to discuss your requirements and find the right technology solution for your business.'],
    ]),
  ],

  // 10 Contact (Corporation block is global, not repeated here)
  '/contact': [
    breadcrumb('Home', 'Contact', '/contact'),
    faqPage([
      ['How can I contact Vetri IT Systems Surandai?', 'Call or WhatsApp +91-8438781327 or +91-7397654827, visit our office near Surandai Bus Stand, or submit the project consultation form on this page.'],
      ['What are your working hours?', 'We are available Monday to Saturday, 10:00 AM to 6:00 PM IST.'],
      ['Which services can I enquire about?', 'You can enquire about website development, mobile app development, software development and digital marketing. Choose the service in the form and describe your goals.'],
      ['What happens after I submit the form?', 'Our senior engineering team reviews your requirements and responds with a free technical estimation and timeline, followed by an architectural roadmap and proposal.'],
      ['Can I enquire if I only have an idea?', 'Yes. Describe your project, target audience and goals in the form, and our team will help shape the requirements with you.'],
      ['Do you work with businesses outside Tamil Nadu?', 'Yes. We work with businesses across India and beyond, and you can reach us by call, WhatsApp or the enquiry form.'],
    ]),
  ],
};

// "/about/" and "/about" load the same page
export const schemaForPath = (pathname = '/') => PAGE_SCHEMA[pathname.replace(/\/+$/, '') || '/'] || [];
