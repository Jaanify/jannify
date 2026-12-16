import { legalDefaults } from "./legal-content-defaults";

export const defaultSiteContent = {
  terms: legalDefaults.terms,
  privacy_policy: legalDefaults.privacy_policy,
  hero: {
    badge: "Launching soon on Android and iOS",
    prefix: "Bringing",
    rotatingWords: ["Hearts", "Couple", "Soul", "People"],
    suffix: "Closer.",
    lead: "Jaanify is a private, trusted space to chat with friends, connect with your Partner and keep the moments that matter, all in one place.",
    primaryCta: "Download App",
    secondaryCta: "Explore Features",
    trustItems: ["Verified profiles", "Privacy first", "Android and iOS"],
    previewLabel: "App preview coming soon",
    floatTop: "Partner connected",
    floatBottom: "Moments, saved together",
  },
  about: {
    eyebrow: "About Jaanify",
    heading: "A closer way to stay connected.",
    lead: "Jaanify began as an idea for couples and grew into a home for every close relationship. Chat with friends every day. When you are ready, connect with your Partner in a dedicated space for dates, memories, goals and love notes.",
    points: [
      {
        title: "Friends and everyday chat",
        description: "Simple, private messaging for the people in your life.",
      },
      {
        title: "A space just for two",
        description: "A mutual Partner connection, separate from everything else.",
      },
      {
        title: "Built on trust",
        description: "Identity verification, privacy and consent come first.",
      },
    ],
  },
  features: {
    eyebrow: "Features",
    heading: "Everything for the people you love",
    lead: "Thoughtful tools for friends and for your Partner, designed to feel warm, simple and private.",
    items: [
      {
        icon: "link",
        title: "Partner Connection",
        description: "Link with your Partner through a mutual connection, so your shared space stays between the two of you.",
        badge: "",
      },
      {
        icon: "chat",
        title: "Private Chat",
        description: "Message in real time with voice notes, photos, videos and documents, plus replies and reactions.",
        badge: "",
      },
      {
        icon: "memories",
        title: "Shared Memories",
        description: "Keep the photos and moments you love together in one place you can both revisit.",
        badge: "",
      },
      {
        icon: "birthday",
        title: "Birthday Reminders",
        description: "Gentle reminders so you never miss a birthday that matters to you.",
        badge: "",
      },
      {
        icon: "anniversary",
        title: "Anniversary Reminders",
        description: "Track anniversaries and important dates, and look forward to each one.",
        badge: "",
      },
      {
        icon: "gift",
        title: "Digital Gifts",
        description: "Send a thoughtful digital surprise to someone you care about, any day of the year.",
        badge: "Planned",
      },
      {
        icon: "rewards",
        title: "Rewards & Referrals",
        description: "Invite friends and earn points when they join, verify and subscribe.",
        badge: "",
      },
      {
        icon: "moments",
        title: "Special Moments",
        description: "Love notes, wishlists and shared goals to celebrate the big and small moments.",
        badge: "",
      },
    ],
  },
  screens: {
    eyebrow: "App preview",
    heading: "See Jaanify in your hands",
    lead: "Designed for calm, private conversations and meaningful shared moments.",
    tabs: ["Chats", "Calls", "Partner"],
  },
  premium: {
    eyebrow: "Jaanify Plus",
    heading: "Simple plans for your Partner space",
    lead: "Chatting with friends is free. Choose a plan when you are ready to connect with your Partner.",
    note: "Launch pricing. Final plan details are confirmed when the app goes live.",
    plans: [
      {
        name: "Plus",
        price: "$1.99",
        period: "/month",
        badge: "",
        cta: "Choose Plus",
        highlighted: false,
        features: [
          "Connect with your Partner",
          "Private Partner space",
          "Important dates and reminders",
          "Love notes, wishlist and goals",
          "Plus badge",
        ],
      },
      {
        name: "Premium",
        price: "$2.99",
        period: "/month",
        badge: "Most complete",
        cta: "Choose Premium",
        highlighted: true,
        features: [
          "Everything in Plus",
          "Enhanced Partner experiences",
          "Expanded memories and storage",
          "Extra premium customisation",
          "Premium badge",
        ],
      },
    ],
  },
  how: {
    eyebrow: "How it works",
    heading: "Four steps to feeling closer",
    lead: "From sign-up to your first shared memory in a few minutes.",
    steps: [
      {
        icon: "phone",
        label: "Step 01",
        title: "Sign up",
        description: "Join with your phone number or email and confirm it with a one-time code.",
      },
      {
        icon: "shield",
        label: "Step 02",
        title: "Get verified",
        description: "Verify your identity to earn a trust badge and keep the community genuine.",
      },
      {
        icon: "chat",
        label: "Step 03",
        title: "Chat with friends",
        description: "Message, share photos and voice notes, and keep every conversation private.",
      },
      {
        icon: "heart",
        label: "Step 04",
        title: "Connect your Partner",
        description: "Link up with a mutual connection and start building your shared space.",
      },
    ],
  },
  rewards: {
    eyebrow: "Rewards and referrals",
    heading: "Invite friends. Earn rewards.",
    lead: "Share Jaanify with people you care about. When a friend you invited verifies their profile and subscribes, you earn points toward gifts.",
    tiers: ["PKR 5,000", "PKR 25,000", "PKR 75,000", "and up to PKR 500,000"],
    footnote: "Points values and gift tiers shown are planned. Eligibility and final rules are announced at launch.",
    cardTitle: "Your rewards",
    coinLabel: "1 point = PKR 1",
    points: 50,
    pointsUnit: "points per invite",
    verifyPart: "Friend verifies: 10",
    subscribePart: "Friend subscribes: 40",
    progressCaption: "Example progress toward your next gift",
  },
  blogPreview: {
    eyebrow: "From the Jaanify blog",
    heading: "Ideas for feeling closer",
    lead: "Thoughtful reads on connection, communication and the moments that matter.",
    cta: "Explore all stories",
  },
  faqs: {
    eyebrow: "FAQ",
    heading: "Questions, answered",
    items: [
      {
        question: "What is Jaanify?",
        answer: "Jaanify is a social and relationship-focused app. You can chat with friends and, when you choose, connect with a Partner in a dedicated shared space.",
      },
      {
        question: "Is Jaanify only for couples?",
        answer: "No. Friends and everyday chat are part of Jaanify. The Partner space is a separate, optional experience for people who want to connect with someone special.",
      },
      {
        question: "Do I need to pay to use Jaanify?",
        answer: "Chatting with friends is free. Connecting with a Partner needs a Plus or Premium membership. Final plan details are confirmed at launch.",
      },
      {
        question: "How does the Partner connection work?",
        answer: "Partner connections are mutual. Both people must agree to link before any shared space is created, and either person can disconnect independently.",
      },
      {
        question: "Why is identity verification part of Jaanify?",
        answer: "Verification helps keep the community genuine. Verified members receive a badge that is separate from a paid membership badge. Availability depends on the verification services in each country.",
      },
      {
        question: "How is my privacy protected?",
        answer: "Privacy and consent are built into Jaanify. Plans include encrypted storage, end-to-end encrypted messaging, privacy settings, blocking and reporting, and account deletion.",
      },
      {
        question: "When can I download the app?",
        answer: "Jaanify is coming soon to Android and iOS. Download links will appear on this page as soon as the app is live.",
      },
    ],
  },
  contactSettings: {
    homeEyebrow: "Get in touch",
    homeHeading: "We’d love to hear from you.",
    homeLead: "Questions, feedback, or just want to say hello? Send us a message and our team will be in touch.",
    pageEyebrow: "Contact Jaanify",
    pageTitlePrefix: "We’d love to",
    pageTitleAccent: "hear from you.",
    pageLead: "Have a question, an idea, or feedback to share? Send us a note and the Jaanify team will reply with care.",
    pagePromise: "Your message matters. We’ll read it with care.",
    emails: ["linksay01@yahoo.com", "Info@jaanify.com"],
  },
  finalCta: {
    line1: "Make Every Moment",
    line2: "More Meaningful.",
    lead: "Stay connected, celebrate special moments, and create memories together with Jaanify.",
    buttonText: "Download App",
  },
};

export const siteContentKeys = Object.keys(defaultSiteContent);
