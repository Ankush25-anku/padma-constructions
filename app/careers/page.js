import CareersDesk from "@/components/careers-desk";

export const metadata = {
  title: "Careers",
  description: "Work with Padma Constructions and Developers in Whitefield, Bengaluru. Meet the teams, see open roles, or send us your details on WhatsApp or by email.",
  alternates: { canonical: "/careers" },
};

export default function Careers() {
  // With the email key set, files go straight to the office. Without it, the
  // form opens WhatsApp instead. See app/api/apply/route.js.
  const uploads = Boolean(process.env.RESEND_API_KEY);
  return <CareersDesk uploads={uploads} />;
}
