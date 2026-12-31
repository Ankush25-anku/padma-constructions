import { company } from "@/data/site";
import { ending, LIMIT, trouble } from "@/lib/files";

// Takes a job application with its files and emails it to the office.
// Nothing is stored here. It needs these settings, kept out of the code:
//   RESEND_API_KEY  the key from resend.com
//   CAREERS_TO      where applications go (the company's email if left out)
//   CAREERS_FROM    the sender, on a domain verified with Resend
export const runtime = "nodejs";

const say = (error, status) => Response.json({ error }, { status });

// The first bytes of a file show what it really is, whatever its name says.
const starts = { pdf: ["25504446"], doc: ["d0cf11e0"], docx: ["504b0304"], jpg: ["ffd8ff"], jpeg: ["ffd8ff"], png: ["89504e47"] };

// A few tries per visitor. Each server keeps its own count, so this slows
// down casual abuse and no more.
const seen = new Map();
function tooMany(who) {
  const now = Date.now();
  if (seen.size > 5000) seen.clear();
  const tries = (seen.get(who) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  tries.push(now);
  seen.set(who, tries);
  return tries.length > 5;
}

export async function POST(request) {
  const origin = request.headers.get("origin");
  if (origin && URL.canParse(origin) && new URL(origin).host !== request.headers.get("host")) return say("This form only works on our own site.", 403);
  const key = process.env.RESEND_API_KEY;
  if (!key) return say("Uploads are not switched on yet. Please apply on WhatsApp.", 503);
  if (Number(request.headers.get("content-length")) > LIMIT + 200 * 1024) return say("Those files are too large. The limit is 4 MB in all.", 413);
  if (tooMany(request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown")) return say("Too many tries. Please wait ten minutes, or apply on WhatsApp.", 429);

  let form;
  try { form = await request.formData(); } catch { return say("We could not read that. Please try again.", 400); }
  // People cannot see this field, so only a robot fills it in.
  if (form.get("website")) return Response.json({ ok: true });

  const field = (name, most) => String(form.get(name) ?? "").trim().slice(0, most);
  const line = (name, most) => field(name, most).replace(/\s+/g, " ");
  const name = line("name", 100);
  const reach = line("reach", 120);
  const role = line("role", 100);
  if (!name || !reach) return say("Please add your name and a phone number or email.", 400);

  const files = form.getAll("files").filter((f) => typeof f !== "string");
  const wrong = trouble(files);
  if (wrong) return say(wrong, 400);
  const attachments = [];
  for (const file of files) {
    const bytes = Buffer.from(await file.arrayBuffer());
    const kind = ending(file.name);
    if (!starts[kind].some((s) => bytes.subarray(0, 4).toString("hex").startsWith(s))) return say(`${file.name} does not look like a real ${kind.toUpperCase()} file.`, 400);
    attachments.push({ filename: file.name.replace(/[^\p{L}\p{N}._ -]/gu, "_").slice(-100), content: bytes.toString("base64") });
  }

  const text = [
    `Name: ${name}`, `Contact: ${reach}`, `Role: ${role || "Not given"}`, `Experience: ${line("level", 40) || "Not given"}`,
    "", field("note", 3000) || "No note.", "", `Files: ${files.length ? files.map((f) => f.name).join(", ") : "none"}`,
    "Sent from the careers page. Open files only if you trust the sender.",
  ].join("\n");

  try {
    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CAREERS_FROM || "Padma careers <onboarding@resend.dev>",
        to: [process.env.CAREERS_TO || company.email],
        subject: `Job application: ${role || "general"}, ${name}`,
        text,
        ...(attachments.length ? { attachments } : {}),
        ...(/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(reach) ? { reply_to: reach } : {}),
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!sent.ok) throw new Error(`Resend answered ${sent.status}: ${(await sent.text()).slice(0, 300)}`);
  } catch (error) {
    // For the server log. It holds nothing about the applicant.
    console.error("Careers email failed.", error.message);
    return say("We could not send that just now. Please apply on WhatsApp.", 502);
  }
  return Response.json({ ok: true });
}
