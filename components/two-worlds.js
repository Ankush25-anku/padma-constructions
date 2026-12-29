import Seam from "./seam";
import Moments from "./moments";
import ScrollWords from "./scroll-words";
import HingeTitle from "./hinge-title";
import HubMap from "./hub-map";
import { kiadb } from "@/data/hubs";

// The page for the villa project between the forest and the KIADB hub.
// All of its words and pictures live in data/site.js under `world`.
export default function TwoWorlds({ project }) {
  const { world } = project;
  return (
    <>
      <section className="world-hero">
        <Seam day={world.day} night={world.night} alt={world.alt} eager>
          <div className="world-title">
            <HingeTitle>{world.caption}</HingeTitle>
            <p>{project.short}</p>
          </div>
          <p className="world-tag world-tag-day"><b>The forest side</b>at first light</p>
          <p className="world-tag world-tag-night"><b>The hub side</b>as the lights come on</p>
          <p className="world-note">Artist&rsquo;s impression</p>
        </Seam>
      </section>

      <section className="world-intro wrap">
        <ScrollWords className="brief-intro">{project.intro}</ScrollWords>
        <dl className="facts" data-hinge>
          {world.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      </section>

      <Moments items={world.moments} />

      <section className="world-asks wrap">
        <h2 data-hinge="words">What we are designing toward</h2>
        <div className="world-pair" data-hinge>
          <div>
            <h3>The forest asks</h3>
            <ul>{world.nature.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
          <div>
            <h3>The hub answers</h3>
            <ul>{world.innovation.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="world-hub">
        <div className="wrap">
          <div className="world-hub-top" data-hinge>
            <h2>What a KIADB hub is</h2>
            <p>{kiadb.intro} <a href={kiadb.source[1]} target="_blank" rel="noopener noreferrer">{kiadb.source[0]}</a></p>
          </div>
          <h2 className="hubs-heading" data-hinge="words">Kambalipura, and five other hubs</h2>
          <HubMap near={world.nearHub} />
          <p className="hubs-foot">{world.nearHub ? "" : "These are the main hubs around the city. We will name the one beside this project when its registration is complete. "}Positions are approximate. Company facts come from the linked public reports as of December 2026, and none of these companies is connected with this project.</p>
        </div>
      </section>

      <section className="world-checks wrap">
        <h2 data-hinge="words">Before you buy near any hub</h2>
        <p>Work nearby is worth a lot, as long as the neighbour is a good one. Check these five things, with us or with any other builder.</p>
        <dl data-hinge>
          {kiadb.checks.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <p className="world-status">{world.status}</p>
      </section>
    </>
  );
}
