import Bloom from "./bloom";

// Words about the company beside the lights that gather into its logo.
export default function LightPanel({ children, ...rest }) {
  return (
    <section className="light" {...rest}>
      <Bloom className="light-scene" shapes={1} lift={0} start="top 95%" end="top 48%" />
      <div className="light-copy">{children}</div>
    </section>
  );
}
