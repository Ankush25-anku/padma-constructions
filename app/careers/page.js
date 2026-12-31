import CareersDesk from "@/components/careers-desk";

export const metadata = {
  title: "Careers",
  description: "Work with Padma Constructions and Developers in Whitefield, Bengaluru. Meet the teams, see open roles, or send us your details on WhatsApp or by email.",
  alternates: { canonical: "/careers" },
};

export default function Careers() {
  // The upload box shows only where it can deliver: once the email key is set,
  // and while developing. See app/api/apply/route.js.
  const uploads = Boolean(process.env.RESEND_API_KEY) || process.env.NODE_ENV === "development";
  return <CareersDesk uploads={uploads} />;
}
