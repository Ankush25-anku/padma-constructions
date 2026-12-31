"use client";

import { useRef, useState } from "react";
import { calm } from "./petal";
import FileDrop from "./file-drop";
import TeamTower from "./team-tower";
import { careers, company } from "@/data/site";

const { roles } = careers;
const areas = [...careers.teams.map(([name]) => name), "Something else"];
const levels = ["Just starting", "1 to 3 years", "4 to 8 years", "More than 8"];

// Open roles, and a form that writes the application. With `uploads` it sends
// the application and its files to the office by email. Without, it opens
// WhatsApp or the visitor's own email, and reminds them to attach the files.
export default function CareersDesk({ uploads }) {
  const form = useRef(null);
  const list = useRef(null);
  const [me, setMe] = useState({ name: "", role: roles[0]?.title ?? areas[0], level: "", note: "", reach: "", website: "" });
  const [files, setFiles] = useState([]);
  const [state, setState] = useState({ at: "ready" }); // ready, sending, sent, failed or opened
  const put = (change) => { setMe((m) => ({ ...m, ...change })); if (state.at !== "sending") setState({ at: "ready" }); };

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
    !uploads && files.length ? `I am attaching: ${files.map((f) => f.name).join(", ")}.` : "",
  ].filter(Boolean).join("\n");

  const whatsapp = `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(text)}`;
  const busy = state.at === "sending";

  const send = async () => {
    if (busy) return;
    setState({ at: "sending" });
    const body = new FormData();
    Object.entries(me).forEach(([key, value]) => body.append(key, value));
    files.forEach((f) => body.append("files", f));
    try {
      const answer = await fetch("/api/apply", { method: "POST", body });
      const { error } = await answer.json().catch(() => ({ error: "Something went wrong. Please apply on WhatsApp." }));
      if (!answer.ok) return setState({ at: "failed", error });
      setFiles([]);
      setState({ at: "sent", count: files.length });
    } catch {
      setState({ at: "failed", error: "The connection dropped. Please try again, or apply on WhatsApp." });
    }
  };

  return (
    <>
      <TeamTower
        hiring={roles.length > 0}
        onChoose={apply}
        onOpen={() => (roles.length ? list.current.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" }) : apply(areas[0]))}
      />

      <section className="roles" ref={list}>
        <div className="wrap">
          <h2 data-hinge="words">{roles.length ? "Open now" : "No open roles today"}</h2>
          {roles.length === 0 && <p>Send us your details anyway. We will keep them in mind when something opens.</p>}
          {roles.map((r) => (
            <article key={r.title} className="role">
              <div className="role-main">
                <h3>{r.title}</h3>
                <p>{r.text}</p>
              </div>
              <div className="role-list"><h4>What you will handle</h4><ul>{r.work.map((x) => <li key={x}>{x}</li>)}</ul></div>
              <div className="role-list"><h4>What you need</h4><ul>{r.needs.map((x) => <li key={x}>{x}</li>)}</ul></div>
              <dl>
                <div><dt>Where</dt><dd>{r.place}</dd></div>
                <div><dt>Hours</dt><dd>{r.type}</dd></div>
                <div><dt>Experience</dt><dd>{r.experience}</dd></div>
                <button type="button" onClick={() => apply(r.title)}>Apply for this role</button>
              </dl>
            </article>
          ))}
        </div>
      </section>

      <section className="join">
        <div className="invite-grid wrap">
          <div className="join-side">
            <h2 data-hinge="words">Tell us what you have worked on</h2>
            <p>A few lines are enough. Say which sites or projects you know, and what you did there.</p>
            <div className="badge" aria-hidden="true">
              <i />
              {files.length > 0 && <span className="badge-paper" key={files.length}><b>{files.length}</b>{files.length === 1 ? "file" : "files"}</span>}
              <div>
                <img src="/img/logo-name.svg" alt="" width="136" height="40" />
                <svg viewBox="0 0 120 110"><path d="M18 110c0-26 18-38 42-38s42 12 42 38Z" fill="#246b63" /><circle cx="60" cy="50" r="22" fill="#e9c3a2" /><path d="M34 44a26 26 0 0 1 52 0Z" fill="#ffd27a" /><path d="M28 43h64v5H28z" fill="#e9b44f" /><path d="M56 17h8v26h-8z" fill="#e9b44f" /></svg>
                <small>Applying as</small>
                <b className={me.name.trim() ? undefined : "is-empty"}>{me.name.trim() || "Your name"}</b>
                <p key={me.role}>{me.role}</p>
                <p className="badge-level">{me.level || "Experience"}</p>
              </div>
            </div>
          </div>
          <form
            className="enquiry"
            ref={form}
            onSubmit={(e) => {
              e.preventDefault();
              if (uploads) send();
              else {
                window.open(whatsapp, "_blank", "noopener");
                setState({ at: "opened" });
              }
            }}
          >
            <label>Your name
              <input required autoComplete="name" value={me.name} onChange={(e) => put({ name: e.target.value })} />
            </label>
            {uploads && (
              <label>Phone number or email
                <input required minLength={6} value={me.reach} onChange={(e) => put({ reach: e.target.value })} />
              </label>
            )}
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
            <FileDrop files={files} disabled={busy} onChange={(next) => { setFiles(next); setState({ at: "ready" }); }} />
            <label>What have you worked on?
              <textarea rows={3} value={me.note} onChange={(e) => put({ note: e.target.value })} placeholder="Projects, sites, what you were responsible for" />
            </label>
            {uploads ? (
              <div className="sr-only" aria-hidden="true"><input tabIndex={-1} autoComplete="off" name="website" value={me.website} onChange={(e) => put({ website: e.target.value })} /></div>
            ) : (
              <div className="preview">
                <p>Your message</p>
                <blockquote>{text}</blockquote>
              </div>
            )}
            <div className="actions">
              <button className="button button-solid" type="submit" disabled={busy}>{!uploads ? "Apply on WhatsApp" : busy ? "Sending" : "Send application"}</button>
              {uploads && <a className="text-link" href={whatsapp} target="_blank" rel="noopener noreferrer">Use WhatsApp instead</a>}
              {!uploads && <a className="text-link" href={`mailto:${company.email}?subject=${encodeURIComponent(`Job application: ${me.role}`)}&body=${encodeURIComponent(text)}`}>Apply by email instead</a>}
            </div>
            {uploads ? (
              <p className="enquiry-note" role="status" data-state={state.at}>
                {state.at === "sent" ? `Your application is on its way to our office${state.count ? `, with ${state.count === 1 ? "your file" : `${state.count} files`}` : ""}. Thank you.`
                  : state.at === "failed" ? state.error
                  : "This goes to our office by email. We use it only to consider your application."}
              </p>
            ) : (
              // A website cannot hand files to WhatsApp, so say what is left to do.
              <p className="enquiry-note" role="status" data-state={state.at}>
                {state.at === "opened" && files.length
                  ? `One step left. In the WhatsApp chat, tap the paper clip, add ${files.map((f) => f.name).join(" and ")}, then press send.`
                  : files.length ? "WhatsApp opens next. You will add the same files there before you press send."
                  : "WhatsApp opens with this message, ready for you to send."}
              </p>
            )}
          </form>
        </div>
      </section>
    </>
  );
}
