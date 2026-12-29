import { Marcellus, Hanken_Grotesk } from "next/font/google";
import "./globals.css";
import "./motion.css";
import "./tools.css";
import "./devices.css";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import SmoothScroll from "@/components/smooth-scroll";
import QuickBar from "@/components/quick-bar";
import { company, site } from "@/data/site";
import { PetalProvider } from "@/components/petal-transition";

const display = Marcellus({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const text = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-text" });

export const metadata = {
  metadataBase: new URL(site),
  title: {
    default: "Padma Constructions and Developers | Villa plots and homes in Bengaluru",
    template: "%s | Padma Constructions and Developers",
  },
  description:
    "Villa plots and homes across east Bengaluru. See completed, ongoing and upcoming projects in Whitefield, Varthur, Brookefield and Malur.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: company.name,
    images: [{ url: "/share/home.jpg", width: 1200, height: 630, alt: company.name }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport = { themeColor: "#10302f" };

// Tells search engines who the business is. Same details as the contact page.
const business = {
  "@context": "https://schema.org",
  "@type": "HomeAndConstructionBusiness",
  name: company.name,
  url: site,
  logo: `${site}/img/logo-full.svg`,
  image: `${site}/share/home.jpg`,
  email: company.email,
  telephone: company.phones[0],
  address: {
    "@type": "PostalAddress",
    streetAddress: "B 402, Advaitha, 4th floor, Sri Vaari Sannidhi, 3rd Main Road, Maithri Layout, Whitefield",
    addressLocality: "Bengaluru",
    addressRegion: "Karnataka",
    postalCode: "560066",
    addressCountry: "IN",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${text.variable}`}>
      <head>
        <link rel="modulepreload" href="https://cdn.jsdelivr.net/npm/gsap@3.12.5/index.js" />
        <link rel="modulepreload" href="https://cdn.jsdelivr.net/npm/gsap@3.12.5/ScrollTrigger.js" />
        <link rel="modulepreload" href="https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js" />
      </head>
      <body suppressHydrationWarning>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(business) }} />
        <a className="skip" href="#main">Skip to content</a>
        <PetalProvider>
          <SmoothScroll />
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
          <QuickBar />
        </PetalProvider>
      </body>
    </html>
  );
}
