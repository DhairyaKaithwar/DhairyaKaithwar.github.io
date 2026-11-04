import { Num } from "@/components/Num";

const parse = (body) => {
  const blocks = [];
  body.split("\n").forEach((line) => {
    if (line.startsWith("- ")) {
      const last = blocks[blocks.length - 1];
      if (last?.type === "ul") last.items.push(line.slice(2));
      else blocks.push({ type: "ul", items: [line.slice(2)] });
    } else if (line.startsWith("### ")) blocks.push({ type: "h3", text: line.slice(4) });
    else if (line.startsWith("## ")) blocks.push({ type: "h2", text: line.slice(3) });
    else if (line.startsWith("> ")) blocks.push({ type: "quote", text: line.slice(2) });
    else blocks.push({ type: "p", text: line });
  });
  return blocks;
};

// Heading colour follows what the section is: problem, decision, outcome or lesson (else neutral).
export const toneOf = (text) => {
  const t = text.toLowerCase();
  if (/\bproblem\b/.test(t)) return "fail";
  if (/\bdecision\b/.test(t)) return "act";
  if (/\boutcome\b/.test(t)) return "fix";
  if (/\blesson\b/.test(t)) return "signal";
  return "";
};

export const headingsOf = (body) =>
  parse(body).filter((b) => b.type === "h2").map((b, i) => ({ id: `part-${i + 1}`, text: b.text, tone: toneOf(b.text) }));

const Block = ({ b, id }) => {
  if (b.type === "h2") return <h2 id={id} className={`story-h2 tone-${toneOf(b.text) || "none"}`}>{b.text}</h2>;
  if (b.type === "h3") return <h3 className="story-h3">{b.text}</h3>;
  if (b.type === "quote") return <p className="story-quote">{b.text}</p>;
  if (b.type === "ul")
    return (
      <ul className="list-disc pl-5 flex flex-col gap-2">
        {b.items.map((i) => <li key={i}><Num text={i} /></li>)}
      </ul>
    );
  return <p><Num text={b.text} /></p>;
};

export const StoryBody = ({ body }) => {
  let h = 0;
  return (
    <div className="story-body" data-testid="story-body">
      {parse(body).map((b, i) => <Block key={i} b={b} id={b.type === "h2" ? `part-${++h}` : undefined} />)}
    </div>
  );
};
