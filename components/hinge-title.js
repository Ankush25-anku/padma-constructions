// A page heading whose words swing down into place on load. CSS only.
export default function HingeTitle({ children }) {
  return (
    <h1 className="hinge-title">
      {children.split(" ").map((w, i) => [<span key={i} style={{ "--n": i }}>{w}</span>, " "])}
    </h1>
  );
}
