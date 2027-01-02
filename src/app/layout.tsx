import type { Metadata, Viewport } from "next";
import {
  Instrument_Serif,
  JetBrains_Mono,
  Space_Grotesk,
} from "next/font/google";
import Script from "next/script";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif-display",
});

import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeEffects } from "@/components/themes/theme-effects";
import { THEME_IDS, THEME_STORAGE_KEY } from "@/lib/themes";
import Footer from "./components/layout/footer";

const siteUrl = "https://www.mrtuxcoder.dev";
const openGraphImageUrl = `${siteUrl}/images/favicon/OG.png`;
const profileImageUrl = `${siteUrl}/images/guganraj-rengaraju.jpeg`;

const personStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ImageObject",
      "@id": `${siteUrl}/#profile-image`,
      url: profileImageUrl,
      contentUrl: profileImageUrl,
      width: 1254,
      height: 1254,
      encodingFormat: "image/jpeg",
      name: "Guganraj Rengaraju",
      caption: "Guganraj Rengaraju — Junior DevOps Engineer",
      representativeOfPage: true,
      creator: {
        "@id": `${siteUrl}/#person`,
      },
    },

    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,

      name: "Guganraj Rengaraju",
      givenName: "Guganraj",
      familyName: "Rengaraju",
      alternateName: ["Guganraj", "mrtuxcoder"],

      url: siteUrl,
      email: "mailto:guganrajrengaraju@gmail.com",
      image: {
        "@id": `${siteUrl}/#profile-image`,
      },

      description:
        "Junior DevOps Engineer focused on Linux, self-hosted infrastructure, Docker, Terraform, AWS, CI/CD, networking, and backend systems.",

      jobTitle: "Junior DevOps Engineer",

      knowsAbout: [
        "Linux",
        "Linux System Administration",
        "DevOps",
        "System Administration",
        "Infrastructure",
        "Terraform",
        "Infrastructure as Code",
        "AWS",
        "Docker",
        "Docker Compose",
        "Containerization",
        "Container Networking",
        "Nginx",
        "CI/CD",
        "GitHub Actions",
        "GitHub Container Registry",
        "Linux Networking",
        "Firewall Configuration",
        "SSH",
        "Tailscale",
        "Self-Hosting",
        "Homelab",
        "SSL/TLS",
        "Bash Scripting",
        "Go (Golang)",
        "Python",
        "Node.js",
        "React",
        "MySQL",
        "MongoDB",
        "RESTful APIs",
      ],

      alumniOf: [
        {
          "@type": "CollegeOrUniversity",
          name: "Tamilavel Umamaheswaranar Karanthai Arts College",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Thanjavur",
            addressRegion: "Tamil Nadu",
            addressCountry: "IN",
          },
        },
        {
          "@type": "CollegeOrUniversity",
          name: "Annai Vailankanni Arts & Science College",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Thanjavur",
            addressRegion: "Tamil Nadu",
            addressCountry: "IN",
          },
        },
      ],

      address: {
        "@type": "PostalAddress",
        addressRegion: "Tamil Nadu",
        addressCountry: "IN",
      },

      homeLocation: {
        "@type": "Country",
        name: "India",
      },

      sameAs: [
        "https://www.linkedin.com/in/guganraj-rengaraju",
        "https://github.com/mrtuxcoder",
        "https://x.com/mrtuxcoder",
        "https://notes.mrtuxcoder.dev",
      ],

      mainEntityOfPage: {
        "@id": `${siteUrl}/#profilepage`,
      },
    },

    {
      "@type": "ProfilePage",
      "@id": `${siteUrl}/#profilepage`,
      url: siteUrl,
      name: "Guganraj Rengaraju | Linux, DevOps & Systems",
      description:
        "Portfolio of Guganraj Rengaraju, a Junior DevOps Engineer focused on Linux, infrastructure, Docker, Terraform, AWS, CI/CD, and backend systems.",
      mainEntity: {
        "@id": `${siteUrl}/#person`,
      },
      primaryImageOfPage: {
        "@id": `${siteUrl}/#profile-image`,
      },
      inLanguage: "en",
    },

    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,

      url: siteUrl,
      name: "Guganraj Rengaraju",

      description:
        "Portfolio of Guganraj Rengaraju, a Junior DevOps Engineer focused on Linux, infrastructure, Docker, CI/CD, and backend systems.",

      publisher: {
        "@id": `${siteUrl}/#person`,
      },

      inLanguage: "en",
    },

    {
      "@type": "SoftwareSourceCode",
      name: "Guidra",
      description:
        "Modular Terraform IaC across 2 AZs (2 private EC2s behind AWS ALB), zero-SSH SSM deployments via GitHub Actions, immutable Git-SHA ECR rollbacks, and CloudWatch alarms.",
      url: "https://www.guidra.tech",
      programmingLanguage: ["HCL", "Terraform", "Docker"],
      author: { "@id": `${siteUrl}/#person` },
    },
    {
      "@type": "SoftwareSourceCode",
      name: "Chronicle",
      description:
        "Self-hosted publishing platform containerized with Docker Compose, automated multi-arch image builds via GitHub Actions & GHCR, and reverse-proxied with Nginx.",
      codeRepository: "https://github.com/mrtuxcoder/chronicle",
      programmingLanguage: ["JavaScript", "Node.js", "Docker"],
      author: { "@id": `${siteUrl}/#person` },
    },
    {
      "@type": "SoftwareSourceCode",
      name: "LANBox",
      description:
        "Self-hosted private LAN file-sharing infrastructure with automated Bash installer, containerized frontend & backend, and pre-built GHCR image distribution.",
      codeRepository: "https://github.com/mrtuxcoder/LANBox",
      programmingLanguage: ["Bash", "Docker"],
      author: { "@id": `${siteUrl}/#person` },
    },
    {
      "@type": "SoftwareSourceCode",
      name: "OpsRoom",
      description:
        "Telegram SRE war-room powered by Switch AI & Gemini — monitors AWS ALB health, diagnoses CloudWatch logs, and gates SSM container restarts behind explicit human approval.",
      codeRepository: "https://github.com/mrtuxcoder/OpsRoom",
      author: { "@id": `${siteUrl}/#person` },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "Guganraj Rengaraju | Linux, DevOps & Systems",
    template: "%s | Guganraj Rengaraju",
  },

  description:
    "Junior DevOps Engineer focused on Linux, Docker, CI/CD, self-hosted infrastructure, and backend systems.",

  keywords: [
    "Guganraj Rengaraju",
    "Guganraj",
    "mrtuxcoder",
    "Linux",
    "DevOps",
    "Junior DevOps Engineer",
    "Systems",
    "Infrastructure",
    "Linux System Administration",
    "Terraform",
    "AWS",
    "Docker",
    "Docker Compose",
    "Nginx",
    "CI/CD",
    "GitHub Actions",
    "Containerization",
    "Self Hosting",
    "Homelab",
    "Networking",
    "Tailscale",
    "Bash Scripting",
    "Go",
    "Python",
    "Backend Development",
    "Node.js",
    "React",
    "MySQL",
    "MongoDB",
    "MCA Student",
    "Tamil Nadu",
  ],

  authors: [
    {
      name: "Guganraj Rengaraju",
      url: siteUrl,
    },
  ],

  creator: "Guganraj Rengaraju",
  publisher: "Guganraj Rengaraju",

  category: "Technology",

  alternates: {
    canonical: "/",
  },

  openGraph: {
    type: "profile",
    firstName: "Guganraj",
    lastName: "Rengaraju",
    username: "mrtuxcoder",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Guganraj Rengaraju",

    title: "Guganraj Rengaraju | Linux, DevOps & Systems",

    description:
      "Junior DevOps Engineer focused on Linux, Terraform, AWS, Docker, CI/CD, self-hosted infrastructure, and backend systems.",

    images: [
      {
        url: openGraphImageUrl,
        width: 1200,
        height: 630,
        alt: "Guganraj Rengaraju | Linux, DevOps & Systems",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title: "Guganraj Rengaraju | Linux, DevOps & Systems",

    description:
      "Junior DevOps Engineer focused on Linux, Docker, CI/CD, self-hosted infrastructure, and backend systems.",

    images: [openGraphImageUrl],
  },

  robots: {
    index: true,
    follow: true,

    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  icons: {
    icon: [
      {
        url: "/images/favicon/favicon.ico",
      },
      {
        url: "/images/favicon/favicon-96x96.png",
        sizes: "96x96",
        type: "image/png",
      },
      {
        url: "/images/favicon/favicon-32x32.png",
        sizes: "32x32",
        type: "image/png",
      },
      {
        url: "/images/favicon/favicon-16x16.png",
        sizes: "16x16",
        type: "image/png",
      },
    ],

    apple: [
      {
        url: "/images/favicon/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],

    shortcut: "/images/favicon/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: "#1C212B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${jetbrainsMono.variable} ${spaceGrotesk.variable} ${instrumentSerif.variable}`}
    >
      <head>
        <script
          id="theme-initializer"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var themes = ${JSON.stringify(THEME_IDS)};
                  var t = localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
                  var resolved = themes.indexOf(t) !== -1
                    ? t
                    : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
                  var root = document.documentElement;
                  for (var i = 0; i < themes.length; i++) {
                    root.classList.remove(themes[i]);
                  }
                  root.classList.add(resolved);
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased selection:bg-primary/10">
        <ThemeProvider>
          <ThemeEffects />
          <Script
            id="person-structured-data"
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(personStructuredData),
            }}
          />

          {children}

          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}