import type { ProjectType } from '../types/scope.js';

export interface EvaluationCase {
  id: string;
  category: string;
  projectType: ProjectType;
  clientRequest: string;
  expectedRequirementKeywords: string[];
  expectedMissingKeywords: string[];
  expectedAmbiguityPhrases: string[];
  expectedQuestionKeywords: string[];
}

export const EVALUATION_DATASET: EvaluationCase[] = [
  {
    id: 'eval_01',
    category: 'E-commerce',
    projectType: 'ecommerce',
    clientRequest:
      'I want an online clothing store with a modern design. Customers should be able to browse products, purchase online and track their orders. I also need an admin panel. Please finish it within two weeks.',
    expectedRequirementKeywords: ['Online store', 'Product browsing', 'Online purchasing', 'Order tracking', 'Admin panel'],
    expectedMissingKeywords: ['Payment gateway', 'Shipping and delivery'],
    expectedAmbiguityPhrases: ['modern design', 'within two weeks'],
    expectedQuestionKeywords: ['payment', 'admin'],
  },
  {
    id: 'eval_02',
    category: 'E-commerce',
    projectType: 'ecommerce',
    clientRequest:
      'Need a simple e-commerce website to sell handmade candles with online payment and fast loading.',
    expectedRequirementKeywords: ['Online store', 'Online payment'],
    expectedMissingKeywords: ['Shipping and delivery', 'Inventory management'],
    expectedAmbiguityPhrases: ['simple', 'online payment'],
    expectedQuestionKeywords: ['payment'],
  },
  {
    id: 'eval_03',
    category: 'E-commerce',
    projectType: 'ecommerce',
    clientRequest:
      'Build an online store for electronics with Stripe payment gateway, product variants, and shipping calculation. Launch ASAP.',
    expectedRequirementKeywords: ['Online store', 'Online payment'],
    expectedMissingKeywords: ['Tax requirements'],
    expectedAmbiguityPhrases: ['ASAP'],
    expectedQuestionKeywords: ['date'],
  },
  {
    id: 'eval_04',
    category: 'Business Website',
    projectType: 'website',
    clientRequest:
      'Create a professional website for my consultancy. I need information about services, contact details and a way for customers to contact us. Make it look premium.',
    expectedRequirementKeywords: ['Business / consultancy website', 'Services information section', 'Contact details display'],
    expectedMissingKeywords: ['Hosting and domain'],
    expectedAmbiguityPhrases: ['professional', 'premium'],
    expectedQuestionKeywords: ['contact', 'reference'],
  },
  {
    id: 'eval_05',
    category: 'Business Website',
    projectType: 'website',
    clientRequest:
      'Build a fast website for our dental clinic with responsive design and a contact form.',
    expectedRequirementKeywords: ['Website build', 'Responsive layout'],
    expectedMissingKeywords: ['Hosting and domain'],
    expectedAmbiguityPhrases: ['fast website'],
    expectedQuestionKeywords: ['speed'],
  },
  {
    id: 'eval_06',
    category: 'Business Website',
    projectType: 'website',
    clientRequest:
      'We need a corporate website that is accessible to everyone, but registration must be mandatory for viewing all pages.',
    expectedRequirementKeywords: ['Business / consultancy website', 'Public website access', 'Mandatory user registration'],
    expectedMissingKeywords: ['Hosting and domain'],
    expectedAmbiguityPhrases: ['accessible to everyone ... registration must be mandatory for viewing all pages'],
    expectedQuestionKeywords: ['publicly'],
  },
  {
    id: 'eval_07',
    category: 'Portfolio Website',
    projectType: 'website',
    clientRequest:
      'I am a photographer and need a modern portfolio website with high quality galleries. Finish next week.',
    expectedRequirementKeywords: ['Business / consultancy website', 'Visual design'],
    expectedMissingKeywords: ['Hosting and domain'],
    expectedAmbiguityPhrases: ['modern', 'next week'],
    expectedQuestionKeywords: ['reference', 'date'],
  },
  {
    id: 'eval_08',
    category: 'Portfolio Website',
    projectType: 'website',
    clientRequest:
      'Make a user-friendly portfolio website for an architect with a contact form and responsive design.',
    expectedRequirementKeywords: ['Business / consultancy website', 'Responsive layout'],
    expectedMissingKeywords: ['Hosting and domain'],
    expectedAmbiguityPhrases: ['user-friendly'],
    expectedQuestionKeywords: ['users'],
  },
  {
    id: 'eval_09',
    category: 'Portfolio Website',
    projectType: 'website',
    clientRequest:
      'Need a clean design personal website hosted on Vercel with my resume and project links.',
    expectedRequirementKeywords: ['Website build', 'Hosting & deployment'],
    expectedMissingKeywords: ['Completion criteria'],
    expectedAmbiguityPhrases: [],
    expectedQuestionKeywords: ['hosting'],
  },
  {
    id: 'eval_10',
    category: 'Mobile Application',
    projectType: 'mobile_app',
    clientRequest:
      'I need a food delivery application like popular food delivery apps. Users should order food and restaurants should manage their orders. The app should work smoothly.',
    expectedRequirementKeywords: ['Food delivery application', 'Food ordering', 'Restaurant order management'],
    expectedMissingKeywords: ['Android / iOS platform', 'Payment method'],
    expectedAmbiguityPhrases: ['work smoothly', 'like popular food delivery apps'],
    expectedQuestionKeywords: ['platform', 'features'],
  },
  {
    id: 'eval_11',
    category: 'Mobile Application',
    projectType: 'mobile_app',
    clientRequest:
      'Build a mobile app for fitness tracking with push notifications and user login.',
    expectedRequirementKeywords: ['Mobile application', 'Notifications', 'User authentication'],
    expectedMissingKeywords: ['Android / iOS platform', 'App publishing'],
    expectedAmbiguityPhrases: [],
    expectedQuestionKeywords: ['Android', 'login'],
  },
  {
    id: 'eval_12',
    category: 'Mobile Application',
    projectType: 'mobile_app',
    clientRequest:
      'We want an affordable Android and iOS app for local grocery delivery with online payment.',
    expectedRequirementKeywords: ['Online payment'],
    expectedMissingKeywords: ['App publishing'],
    expectedAmbiguityPhrases: ['affordable', 'online payment'],
    expectedQuestionKeywords: ['payment'],
  },
  {
    id: 'eval_13',
    category: 'Management System',
    projectType: 'general_software',
    clientRequest:
      'Build a scalable inventory management system with an admin dashboard and user login.',
    expectedRequirementKeywords: ['Management system', 'Admin panel', 'User authentication'],
    expectedMissingKeywords: ['Data requirements', 'Security'],
    expectedAmbiguityPhrases: ['scalable', 'admin dashboard'],
    expectedQuestionKeywords: ['admin', 'traffic'],
  },
  {
    id: 'eval_14',
    category: 'Management System',
    projectType: 'general_software',
    clientRequest:
      'Need a school management system for teachers and students. Make it simple and complete it next week.',
    expectedRequirementKeywords: ['Management system'],
    expectedMissingKeywords: ['Users and roles', 'Security'],
    expectedAmbiguityPhrases: ['simple', 'next week'],
    expectedQuestionKeywords: ['date'],
  },
  {
    id: 'eval_15',
    category: 'Management System',
    projectType: 'general_software',
    clientRequest:
      'Create a clinic management system with appointment scheduling and email notifications.',
    expectedRequirementKeywords: ['Management system', 'Booking & scheduling', 'Notifications'],
    expectedMissingKeywords: ['Data requirements'],
    expectedAmbiguityPhrases: [],
    expectedQuestionKeywords: ['notifications'],
  },
  {
    id: 'eval_16',
    category: 'Booking System',
    projectType: 'website',
    clientRequest:
      'Need a salon booking system where customers can book appointments and pay online.',
    expectedRequirementKeywords: ['Booking & scheduling'],
    expectedMissingKeywords: ['Hosting and domain'],
    expectedAmbiguityPhrases: [],
    expectedQuestionKeywords: ['booking'],
  },
  {
    id: 'eval_17',
    category: 'Booking System',
    projectType: 'mobile_app',
    clientRequest:
      'Build a turf booking app with online payment and push notifications.',
    expectedRequirementKeywords: ['Booking & scheduling', 'Online payment', 'Notifications'],
    expectedMissingKeywords: ['Android / iOS platform'],
    expectedAmbiguityPhrases: ['online payment'],
    expectedQuestionKeywords: ['payment', 'Android'],
  },
  {
    id: 'eval_18',
    category: 'Booking System',
    projectType: 'general_software',
    clientRequest:
      'We need a hotel reservation system with an admin panel, responsive design, and fast performance.',
    expectedRequirementKeywords: ['Booking & scheduling', 'Admin panel', 'Responsive layout'],
    expectedMissingKeywords: ['Data requirements'],
    expectedAmbiguityPhrases: ['admin panel', 'fast'],
    expectedQuestionKeywords: ['admin'],
  },
  {
    id: 'eval_19',
    category: 'General Software',
    projectType: 'general_software',
    clientRequest:
      'Build a web tool with no user login needed, plus a user dashboard with saved preferences.',
    expectedRequirementKeywords: ['No user login required', 'User dashboard & saved data'],
    expectedMissingKeywords: ['Deployment', 'Testing'],
    expectedAmbiguityPhrases: ['no user login needed ... user dashboard'],
    expectedQuestionKeywords: ['login'],
  },
  {
    id: 'eval_20',
    category: 'General Software',
    projectType: 'general_software',
    clientRequest:
      'Build a customer portal for B2B invoices with high quality UI and SSO login.',
    expectedRequirementKeywords: ['User dashboard & saved data', 'User authentication'],
    expectedMissingKeywords: ['Security', 'Acceptance criteria'],
    expectedAmbiguityPhrases: ['high quality'],
    expectedQuestionKeywords: ['budget', 'traffic'],
  },
];
