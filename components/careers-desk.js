"use client";

import { useRef, useState } from "react";
import { calm } from "./petal";
import { careers, company } from "@/data/site";

const { roles, areas } = careers;
const levels = ["Just starting", "1 to 3 years", "4 to 8 years", "More than 8"];

// Open roles, and a form that writes the application. Like the visit form it
// has no server: it opens WhatsApp or email, where a CV can be attached.
export default function CareersDesk() {
  const form = useRef(null);
  const [me, setMe] = useState({ name: "", role: roles[0]?.title ?? areas[0], level: "", note: "" });
  const put = (change) => setMe((m) => ({ ...m, ...change }));

  const apply = (role) => {
    put({ role });
    form.current.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });
    form.current.querySelector("input").focus({ preventScroll: true });
  };

  const open = roles.some((r) => r.title === me.role);
  const text = [
    `Hello Padma Constructions, ${me.name.trim() ? `I am ${me.name.trim()}` : "I would like to work with you"}.`,
    open ? `I am applying for the role of ${me.role.toLowerCase()}.` : me.role === "Something else" ? "I would like to ask about working with you." : `I would like to ask about work in ${me.role.toLowerCase()}.`,
    me.level ? `Experience: ${me.level.toLowerCase()}.` : "",
    me.note,
  ].filter(Boolean).join("\n");

  return (
    <>
      <section className="roles wrap">
        <h2 data-hinge="words">{roles.length ? "Open now" : "No open roles today"}</h2>
        {roles.length > 0 ? (
          <div>
            {roles.map((r, i) => (
              <details key={r.title} open={i === 0}>
                <summary><h3>{r.title}</h3><span>{r.place}</span><span>{r.type}, {r.experience}</span></summary>
                <div className="role-more">
                  <p>{r.text}</p>
                  <div><h4>What you will handle</h4><ul>{r.work.map((x) => <li key={x}>{x}</li>)}</ul></div>
                  <div><h4>What you need</h4><ul>{r.needs.map((x) => <li key={x}>{x}</li>)}</ul></div>
                  <button type="button" className="button" onClick={() => apply(r.title)}>Apply for this role</button>
                </div>
              </details>
            ))}
          </div>
        ) : <p>Send us your details anyway. We will keep them in mind when something opens.</p>}
      </section>

      <section className="join">
        <div className="invite-grid wrap">
          <div>
            <h2 data-hinge="words">Tell us what you have worked on</h2>
            <p>A few lines are enough. Say which sites or projects you know, and what you did there.</p>
            <p>{roles.length ? "Nothing above fits? Choose the kind of work you do and write to us all the same." : "Choose the kind of work you do and write to us."}</p>
          </div>
          <form
            className="enquiry"
            ref={form}
            onSubmit={(e) => {
              e.preventDefault();
              window.open(`https://wa.me/${company.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
            }}
          >
            <label>Your name
              <input required autoComplete="name" value={me.name} onChange={(e) => put({ name: e.target.value })} />
            </label>
            <label>Role or kind of work
              <select value={me.role} onChange={(e) => put({ role: e.target.value })}>
                {roles.length > 0 && <optgroup label="Open roles">{roles.map((r) => <option key={r.title}>{r.title}</option>)}</optgroup>}
                <optgroup label="Other work">{areas.map((a) => <option key={a}>{a}</option>)}</optgroup>
              </select>
            </label>
            <fieldset className="pick">
              <legend>Experience</legend>
              {levels.map((l) => <button key={l} type="button" aria-pressed={me.level === l} onClick={() => put({ level: me.level === l ? "" : l })}>{l}</button>)}
            </fieldset>
            <label>What have you worked on?
              <textarea rows={3} value={me.note} onChange={(e) => put({ note: e.target.value })} placeholder="Projects, sites, what you were responsible for" />
            </label>
            <div className="preview">
              <p>Your message</p>
              <blockquote>{text}</blockquote>
            </div>
            <div className="actions">
              <button className="button button-solid" type="submit">Apply on WhatsApp</button>
              <a className="text-link" href={`mailto:${company.email}?subject=${encodeURIComponent(`Job application: ${me.role}`)}&body=${encodeURIComponent(text)}`}>Apply by email instead</a>
            </div>
            <p className="enquiry-note">Attach your CV in WhatsApp or in the email before you send it.</p>
          </form>
        </div>
      </section>
    </>
  );
}
