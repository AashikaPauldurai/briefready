import { useState } from "react";

const SAMPLE = "Need a nice hotel website with booking.";
const CHANCE = { Ambiguous: 0.5, Missing: 0.6, Conflicting: 0.7 };
const STATUSES = ["Confirmed", "Ambiguous", "Conflicting", "Missing"];
const name = (f) => f.replaceAll("_", " ");
const score = (i) => Math.round((CHANCE[i.status] || 0) * i.cost - 200);

export default function App() {
  const [message, setMessage] = useState("");
  const [rate, setRate] = useState(500);
  const [brief, setBrief] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  async function analyse() {
    setLoading(true); setError(""); setBrief(null); setCopied("");
    try {
      const r = await fetch("/api/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, hourly_rate: Number(rate) }),
      });
      if (!r.ok) throw new Error();
      setBrief(await r.json());
    } catch {
      setError("Could not analyse. Use at least 5 characters and a rate above 0, then try again.");
    }
    setLoading(false);
  }

  const setItem = (field, change) => {
    setCopied("");
    setBrief((b) => ({ ...b, items: b.items.map((i) => (i.field === field ? { ...i, ...change } : i)) }));
  };
  const setList = (deliverables) => { setCopied(""); setBrief((b) => ({ ...b, deliverables })); };

  const open = brief ? brief.items.filter((i) => i.status !== "Confirmed").sort((a, b) => score(b) - score(a)) : [];
  const maxRisk = open.reduce((s, i) => s + i.cost, 0);
  const expected = open.reduce((s, i) => s + Math.round(CHANCE[i.status] * i.cost), 0);
  const question = (i) => i.question ?? `Can you clarify the ${name(i.field)}?`;

  async function copy() {
    const list = (st) => brief.items.filter((i) => st.includes(i.status))
      .map((i) => `- ${name(i.field)}: ${i.value || "not decided"}`).join("\n") || "- none";
    const text = `PROJECT BRIEF

Original request: "${brief.original}"

CONFIRMED
${list(["Confirmed"])}

UNCLEAR
${list(["Ambiguous", "Conflicting"])}

MISSING
${list(["Missing"])}

DELIVERABLES
${brief.deliverables.map((d) => `[ ] ${d}`).join("\n")}

QUESTIONS FOR THE CLIENT
${open.map((i, n) => `${n + 1}. ${question(i)}`).join("\n")}`;
    try { await navigator.clipboard.writeText(text); setCopied("Copied!"); }
    catch { setCopied("Copy failed. Please allow clipboard access."); }
  }

  const group = (title, statuses) => (
    <section>
      <h2>{title}</h2>
      {brief.items.filter((i) => statuses.includes(i.status)).map((i) => (
        <div className="card" key={i.field}>
          <b>{name(i.field)}</b>
          <select value={i.status} onChange={(e) => setItem(i.field, { status: e.target.value })}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <input value={i.value || ""} placeholder="Not decided"
            onChange={(e) => setItem(i.field, { value: e.target.value })} />
          <small>{i.quote ? `Source: "${i.quote}"` : "No source in the message"}</small>
        </div>
      ))}
    </section>
  );

  return (
    <main>
      <h1>BriefReady</h1>
      <p>Paste a website request to see what is confirmed and what to ask first.</p>
      <textarea rows="5" value={message} placeholder="Paste the client's message"
        onChange={(e) => setMessage(e.target.value)} />
      <label>Hourly rate (₹) <input type="number" value={rate} onChange={(e) => setRate(e.target.value)} /></label>
      <button onClick={() => setMessage(SAMPLE)}>Try sample</button>
      <button onClick={analyse} disabled={loading}>{loading ? "Analysing…" : "Analyse"}</button>
      {error && <p className="error">{error}</p>}

      {brief && (
        <>
          <blockquote>{brief.original}</blockquote>
          <p><b>Maximum at risk:</b> ₹{maxRisk} · <b>Expected loss:</b> ₹{expected} (estimates)</p>
          {group("Confirmed", ["Confirmed"])}
          {group("Unclear", ["Ambiguous", "Conflicting"])}
          {group("Missing", ["Missing"])}

          <h2>Deliverables checklist</h2>
          {brief.deliverables.map((d, n) => (
            <div className="row" key={n}>
              <input type="checkbox" />
              <input value={d} onChange={(e) => setList(brief.deliverables.map((x, k) => (k === n ? e.target.value : x)))} />
              <button onClick={() => setList(brief.deliverables.filter((_, k) => k !== n))}>Remove</button>
            </div>
          ))}
          <button onClick={() => setList([...brief.deliverables, ""])}>Add item</button>

          <h2>Questions to ask (costliest first)</h2>
          {open.map((i) => (
            <div className="card" key={i.field}>
              <textarea rows="2" value={question(i)} onChange={(e) => setItem(i.field, { question: e.target.value })} />
              <small>{name(i.field)} · score {score(i)}</small>
            </div>
          ))}
          <button onClick={copy}>Copy brief</button> <span>{copied}</span>
        </>
      )}
    </main>
  );
}