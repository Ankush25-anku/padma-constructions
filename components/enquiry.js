"use client";

import { useEffect, useState } from "react";
import { company, projects } from "@/data/site";

const times = ["Morning", "Afternoon", "Evening"];

// There is no server behind this form: it writes the message and opens
// WhatsApp or the visitor's email app with it filled in.
export default function Enquiry({ project = "" }) {
  const [form, setForm] = useState({ name: "", project, message: "", day: "", time: "Morning", people: 2, visit: true });
  const [days, setDays] = useState([]);
  const put = (change) => setForm((f) => ({ ...f, ...change }));

  // Filled in after loading, so the dates are always the visitor's own.
  useEffect(() => {
    setDays(Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i + 1);
      const part = (options) => d.toLocaleDateString("en-IN", options);
      return { long: part({ weekday: "long", day: "numeric", month: "long" }), week: part({ weekday: "short" }), date: part({ day: "numeric" }) };
    }));
  }, []);

  // A project that is still being planned has nothing to visit yet.
  const upcoming = projects.find((p) => p.name === form.project)?.status === "upcoming";
  const visit = form.visit && !upcoming;
  const text = [
    `Hello Padma Constructions, ${form.name ? `I am ${form.name}` : "I am interested in your projects"}.`,
    visit
      ? `I would like to visit ${form.project || "one of your projects"}${form.day ? ` on ${form.day}, in the ${form.time.toLowerCase()}` : ""}. ${form.people === 1 ? "I will come alone." : `There will be ${form.people} of us.`}`
      : form.project ? `I would like to know more about ${form.project}.` : "",
    form.message,
  ].filter(Boolean).join("\n");

  return (
    <form
      className="enquiry"
      onSubmit={(e) => {
        e.preventDefault();
        window.open(`https://wa.me/${company.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
      }}
    >
      <label>Your name
        <input required autoComplete="name" value={form.name} onChange={(e) => put({ name: e.target.value })} />
      </label>
      <label>Project
        <select value={form.project} onChange={(e) => put({ project: e.target.value })}>
          <option value="">Not sure yet</option>
          {projects.map((p) => <option key={p.slug}>{p.name}</option>)}
        </select>
      </label>
      {!upcoming && (
        <fieldset className="pick">
          <legend>What would you like to do?</legend>
          <button type="button" aria-pressed={form.visit} onClick={() => put({ visit: true })}>Visit the site</button>
          <button type="button" aria-pressed={!form.visit} onClick={() => put({ visit: false })}>Ask a question</button>
        </fieldset>
      )}
      {visit && (
        <div className="plan">
          <fieldset className="plan-days">
            <legend>Which day suits you?</legend>
            {days.map((d) => (
              <button key={d.long} type="button" aria-label={d.long} aria-pressed={form.day === d.long} onClick={() => put({ day: form.day === d.long ? "" : d.long })}>
                <span>{d.week}</span><b>{d.date}</b>
              </button>
            ))}
          </fieldset>
          <fieldset className="pick">
            <legend>Time</legend>
            {times.map((t) => <button key={t} type="button" aria-pressed={form.time === t} onClick={() => put({ time: t })}>{t}</button>)}
          </fieldset>
          <div className="plan-people" role="group" aria-label="Number of people">
            <span>People coming</span>
            <button type="button" aria-label="One fewer" disabled={form.people < 2} onClick={() => put({ people: form.people - 1 })}>&minus;</button>
            <output aria-live="polite">{form.people}</output>
            <button type="button" aria-label="One more" disabled={form.people > 9} onClick={() => put({ people: form.people + 1 })}>+</button>
          </div>
        </div>
      )}
      <label>{visit ? "Anything we should know?" : "What would you like to know?"}
        <textarea rows={visit ? 2 : 4} value={form.message} onChange={(e) => put({ message: e.target.value })} placeholder={upcoming ? "Leave your question here" : "Plot sizes, prices, paperwork"} />
      </label>
      <div className="preview">
        <p>Your message</p>
        <blockquote>{text}</blockquote>
      </div>
      <div className="actions">
        <button className="button button-solid" type="submit">Send on WhatsApp</button>
        <a className="text-link" href={`mailto:${company.email}?subject=${encodeURIComponent(form.project || "Project enquiry")}&body=${encodeURIComponent(text)}`}>Send by email instead</a>
      </div>
      {visit && <p className="enquiry-note">We will reply to confirm the day and the meeting point.</p>}
    </form>
  );
}
