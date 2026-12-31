import { useState } from "react";

export const pack = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o))));
export const unpack = (s) => JSON.parse(decodeURIComponent(escape(atob(s.trim()))));
const name = (f) => f.replace(/_/g, " ");

export default function ClientView() {
  const [answers, setAnswers] = useState({});
  const [ok, setOk] = useState(false);
  const [reply, setReply] = useState("");
  let data;
  try { data = unpack(location.hash.slice(3)); } catch { return <p className="client">This link is incomplete. Please ask for it again.</p>; }
  if (data.expires && Date.now() > data.expires) return <p className="client">This link has expired. Please ask for a new one.</p>;
  const change = (field, v) => { setReply(""); setAnswers({ ...answers, [field]: v }); };

  async function send() {
    const text = pack({ id: data.id, answers, approved: ok });
    setReply(text);
    try { await navigator.clipboard.writeText(text); } catch { /* shown below */ }
  }

  return (
    <div className="client">
      <h1>Please check your project brief</h1>
      <p>This brief was prepared with the help of an AI service. Correct anything that is wrong.</p>
      <h2>Deliverables</h2>
      <ul>{data.deliverables.map((d, n) => <li key={n}>{d}</li>)}</ul>
      {data.items.map((i) => (
        <div className="clientrow" key={i.field}>
          <strong>{name(i.field)}</strong>: {i.value || "Not decided"} {i.status !== "Confirmed" && `(${i.status})`}
          {i.status !== "Confirmed" && <p>{i.question}</p>}
          {(i.options || []).map((o) => <button key={o} onClick={() => change(i.field, o)}>{o}</button>)}
          <input placeholder={i.status === "Confirmed" ? "Correction (only if wrong)" : "Your answer"}
            value={answers[i.field] || ""} onChange={(e) => change(i.field, e.target.value)} />
        </div>
      ))}
      <label><input type="checkbox" checked={ok} onChange={(e) => { setReply(""); setOk(e.target.checked); }} /> I approve this brief with my answers above</label>
      <p><button onClick={send}>Copy my reply</button></p>
      {reply && <><p>Send this reply code back to the person who sent you the link:</p><textarea readOnly rows="5" value={reply} onFocus={(e) => e.target.select()} /></>}
    </div>
  );
}
