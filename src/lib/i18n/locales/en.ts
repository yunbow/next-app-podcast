export const en = {
  common: {
    appName: "Podcast Player",
    login: "Login",
    or: "Or",
    logout: "Logout",
    register: "Sign Up",
    email: "Email",
    password: "Password",
    getStarted: "Get Started for Free",
    learnMore: "Learn More",
    cancel: "Cancel",
    nameNotSet: "Name not set",
    search: "Search",
    allCategories: "All Categories",
    sortBy: "Sort By",
    latest: "Latest",
    oldest: "Oldest",
    popular: "Popular",
  },
  nav: {
    dashboard: "Dashboard",
    podcasts: "Podcasts",
    subscriptions: "Subscriptions",
    library: "Library",
    profile: "Profile",
    settings: "Settings",
  },
  accessibility: {
    skipToContent: "Skip to main content",
    userMenu: "User menu",
    selectLanguage: "Select language",
    selectTheme: "Select theme",
    selectFontSize: "Select font size",
    selectColorVision: "Select color vision support",
    required: "Required",
    showPassword: "Show password",
    hidePassword: "Hide password",
  },
  settings: {
    title: "Settings",
    appearance: "Appearance",
    appearanceDescription:
      "Display settings such as language, theme, and font size",
    language: "Display Language",
    languageDescription: "Select the application display language",
    theme: "Theme",
    themeDescription: "Light, dark, or follow system settings",
    fontSize: "Font Size",
    fontSizeDescription: "Adjust text size",
    fontSizeSmall: "Small",
    fontSizeMedium: "Medium",
    fontSizeLarge: "Large",
    colorVision: "Color Vision Support",
    colorVisionDescription:
      "Display adjustments for color vision characteristics",
    colorVisionNormal: "Normal",
    colorVisionProtanopia: "Protanopia (Red)",
    colorVisionDeuteranopia: "Deuteranopia (Green)",
    colorVisionTritanopia: "Tritanopia (Blue)",
    account: "Account Information",
    accountDescription: "Profile, password, account deletion, etc.",
  },
  language: {
    ja: "日本語",
    en: "English",
  },
  theme: {
    light: "Light",
    dark: "Dark",
    system: "System",
  },
  sidebar: {
    collapse: "Collapse sidebar",
    expand: "Expand sidebar",
    logout: "Logout",
    logoutConfirm: "Logout?",
    logoutDescription: "You will need to log in again after logging out.",
  },
  landing: {
    hero: {
      badge: "From RSS feeds straight into your library",
      title: "Your Favorite Podcasts, More Freedom",
      subtitle:
        "Podcast Player lets you subscribe directly from RSS feeds and keep playback, playlists, notes, and history in one focused place. No ad-heavy distractions, just a listening library you control.",
      metrics: [
        "RSS feed support",
        "Ad-free listening flow",
        "Synced history and library",
      ],
    },
    workflow: {
      eyebrow: "Listening workflow",
      title: "Find, listen, and save without losing context",
      description:
        "Adding a show is only the start. Podcast Player helps you keep episodes moving, save what matters, and return to the right moment later.",
      steps: [
        {
          title: "Add an RSS feed",
          description:
            "Register a show URL and pull in the title, description, and episode list into your subscriptions.",
        },
        {
          title: "Listen your way",
          description:
            "Tune playback speed, sleep timer, and chapters so episodes fit work sessions, commutes, and downtime.",
        },
        {
          title: "Keep a real library",
          description:
            "Use bookmarks, playlists, notes, and listening history to get back to the episodes you care about.",
        },
      ],
    },
    features: {
      eyebrow: "Core features",
      title: "Everything a daily podcast library needs",
      description:
        "Subscriptions, playback, saving, and sync sit together so the player feels useful every day, not just during setup.",
      rss: {
        title: "RSS Feed Support",
        description: "Add and subscribe to your favorite podcast RSS feeds.",
      },
      player: {
        title: "Advanced Player",
        description:
          "Playback speed control, sleep timer, chapter support, and more.",
      },
      sync: {
        title: "Cross-Device Sync",
        description:
          "Automatically sync playback position and subscriptions across devices.",
      },
      offline: {
        title: "Offline Playback",
        description: "Download episodes and listen anytime, anywhere.",
      },
    },
    trust: {
      eyebrow: "Built for listeners",
      title: "Designed to stay out of the way",
      description:
        "The app covers discovery, saving, and community sharing while keeping the player quiet, focused, and easy to scan.",
      items: [
        {
          title: "Privacy-minded",
          description:
            "Use your own subscription list without steering the product around ads or excessive tracking.",
        },
        {
          title: "Easy to organize",
          description:
            "History, playlists, and bookmarks keep important episodes within reach.",
        },
        {
          title: "Natural sharing",
          description:
            "Follow, post, and comment when a show or episode is worth discussing.",
        },
      ],
    },
    cta: {
      title: "Bring the next episode into your library today",
      description:
        "Add the RSS feeds you already trust and keep your podcast listening in one clean workspace.",
      notes: [
        "Start for free",
        "Add RSS feeds directly",
        "Adjust settings anytime",
      ],
    },
  },
  profile: {
    editProfile: "Edit Profile",
    editTitle: "Edit Profile",
    registeredAt: "Registered: ",
    email: "Email",
    userId: "User ID",
    nameLabel: "Display Name",
    namePlaceholder: "Enter display name",
    userIdLabel: "User ID",
    userIdPlaceholder: "Alphanumeric, hyphens, underscores",
    userIdHelp: "3-30 characters, alphanumeric, hyphens, and underscores",
    imageHelp: "Click to change image (JPEG, PNG, GIF, WebP / 5MB max)",
    imageUpdated: "Profile image updated",
    updated: "Profile updated",
    saving: "Saving...",
    save: "Save",
  },
  auth: {
    loginTitle: "Login",
    registerTitle: "Sign Up",
    loginWithGoogle: "Login with Google",
    loginWithGitHub: "Login with GitHub",
    registerWithGoogle: "Sign up with Google",
    registerWithGitHub: "Sign up with GitHub",
    sendVerificationEmail: "Send Verification Email",
    noAccount: "Don't have an account?",
    hasAccount: "Already have an account?",
    verificationEmailSent: "Verification email sent",
    verificationEmailDescription:
      "Please click the link in the email to complete your registration.",
    devVerificationUrl: "Dev Environment: Verification URL",
  },
  footer: {
    terms: "Terms of Service",
    privacy: "Privacy Policy",
    cookie: "Cookie Policy",
    creator: "Creator",
  },
  cookie: {
    message: "We use cookies to improve our service.",
    accept: "Accept",
  },
} as const;
