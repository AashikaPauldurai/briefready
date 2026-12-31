import { useEffect, useState } from "react";

const SAMPLE = "Need a nice hotel website with booking.";
const CHANCE = { Ambiguous: 0.5, Missing: 0.6, Conflicting: 0.7 };
import { pack, unpack } from "./ClientView.jsx";

const EXAMPLE = {
  original: SAMPLE, deliverables: ["Hotel website", "Booking feature"],
  items: [
    { field: "website_type", value: "hotel website", status: "Confirmed", quote: SAMPLE, cost: 8000, options: [] },
    { field: "booking", value: "", status: "Ambiguous", quote: SAMPLE, cost: 12000, question: "What do you mean by booking?", options: ["Enquiry form", "WhatsApp", "Online payment"] },
    { field: "pages", value: "", status: "Missing", quote: null, cost: 4000, question: "Which pages do you need?", options: [] },
    { field: "design_style", value: "nice", status: "Ambiguous", quote: SAMPLE, cost: 1500, question: "Can you share a website whose style you like?", options: [] },
  ],
};
const KEY = "briefready-draft";
function loadDraft() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}
const TEMPLATES = {
  "Shop website": "I need a website for my shop. Customers should see the products and order on WhatsApp. I need it soon.",
  "Portfolio": "We want a portfolio website with 5 pages. Budget is Rs 15,000 and we need it by 20 January. We will give all photos and text.",
  "Landing page": "Can you make a nice landing page for our new course with a sign-up form?",
};
const STATUSES = ["Confirmed", "Ambiguous", "Conflicting", "Missing"];
const name = (f) => f.replaceAll("_", " ");

const LANGUAGES = ["English", "Tanglish", "Tamil", "Hindi", "Telugu", "Malayalam", "Kannada", "Bengali", "Marathi"];
const TANGLISH = {
  website_type: "Enna maadhiri website venum? Edhukku use pannuveenga?",
  booking: "Enquiry form, WhatsApp order, illa online payment, edhu venum?",
  pages: "Website-la enna enna pages venum?",
  deadline: "Endha date-kulla website venum?",
  budget: "Unga final budget evlo (rupees-la)?",
  content_provider: "Text and photos yaar tharuvaanga?",
  design_style: "Ungalukku pidicha design maadhiri oru website anuppa mudiyuma?",
};

export default function App() {
  const [message, setMessage] = useState(() => loadDraft().message ?? "");
  const [rate, setRate] = useState(() => loadDraft().rate ?? 500);
  const [brief, setBrief] = useState(() => loadDraft().brief ?? null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [answers, setAnswers] = useState({});
  const [followUp, setFollowUp] = useState("");
  const [approved, setApproved] = useState(() => loadDraft().approved ?? "");
  const [version, setVersion] = useState(() => loadDraft().version ?? 0);

  const [chance, setChance] = useState(CHANCE);
  const score = (i) => Math.round((chance[i.status] || 0) * i.cost - 200);

  const [history, setHistory] = useState(() => loadDraft().history ?? []);
  const log = (text) => setHistory((h) => [...h, `${new Date().toLocaleString("en-IN")}: ${text}`]);
  const setOut = (outOfScope) => { setCopied(""); setApproved(""); setBrief((b) => ({ ...b, outOfScope })); };
  const [sent, setSent] = useState(() => loadDraft().sent ?? null);
  const [reply, setReply] = useState("");
  const [notice, setNotice] = useState("");
  const snapshot = () => JSON.stringify([brief.items, brief.deliverables]);

  useEffect(() => {
    try {
      if (brief) localStorage.setItem(KEY, JSON.stringify({ message, rate, brief, approved, version, history, sent }));
      else localStorage.removeItem(KEY);
    } catch { /* storage is off: the brief lasts only while the tab is open */ }
  }, [message, rate, brief, approved, version, history, sent]);

  function deleteBrief() {
    if (!window.confirm("Delete this brief from this browser? This cannot be undone.")) return;
    setBrief(null); setMessage(""); setHistory([]); setApproved(""); setVersion(0); setSent(null);
    setAnswers({}); setFollowUp(""); setReply(""); setNotice(""); setCopied("");
  }

  async function readFile(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 20000) { setError("That file is too large. Use a short .txt or .md file."); return; }
    setError(""); setMessage(await file.text());
  }

  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  const [voiceLang, setVoiceLang] = useState("en-IN");
  const [mic, setMic] = useState(null);
  function talk() {
    if (mic) { mic.stop(); return; }
    const rec = new Speech();
    rec.lang = voiceLang;
    rec.continuous = true;
    rec.onresult = (e) => {
      const said = Array.from(e.results).slice(e.resultIndex).filter((r) => r.isFinal).map((r) => r[0].transcript.trim()).join(" ");
      if (said) setMessage((m) => `${m} ${said}`.trim().slice(0, 4000));
    };
    rec.onerror = () => setError("Voice input did not work. Allow the microphone, or type the message.");
    rec.onend = () => setMic(null);
    setError("");
    rec.start();
    setMic(rec);
  }

  const [proposed, setProposed] = useState("");
  async function copyProposal() {
    const value = (f) => brief.items.find((i) => i.field === f && i.status === "Confirmed")?.value || "to be agreed";
    const list = (l) => (l || []).filter(Boolean).map((d) => `- ${d}`).join("\n") || "- to be agreed";
    const ask = brief.items.filter((i) => i.status !== "Confirmed").map((i, n) => `${n + 1}. ${i.question}`).join("\n");
    const text = `Hello,

Thank you for your request. Here is my draft proposal.

What I will deliver:
${list(brief.deliverables)}

Not included:
${list(brief.outOfScope)}

Deadline: ${value("deadline")}
Budget: ${value("budget")}
${ask ? `\nBefore I start, please confirm:\n${ask}\n` : ""}
Regards`;
    try { await navigator.clipboard.writeText(text); setProposed("Proposal copied."); }
    catch { setProposed("Copying is blocked in this browser."); }
  }

  async function copyLink() {
    const id = Date.now().toString(36);
    const items = brief.items.map(({ field, value, status, question, options }) => ({ field, value, status, question, options }));
    const link = `${location.origin}/#c=${pack({ id, expires: Date.now() + 7 * 24 * 60 * 60 * 1000, items, deliverables: brief.deliverables })}`;
    setSent({ id, snap: snapshot(), link });
    try { await navigator.clipboard.writeText(link); setNotice("Link copied. The link works for 7 days."); }
    catch { setNotice("Copy the link from the box below."); }
  }

  function applyReply() {
    let r;
    try { r = unpack(reply); } catch { setNotice("That is not a valid reply code."); return; }
    if (!sent || r.id !== sent.id || sent.snap !== snapshot()) { setNotice("This reply is for an older brief. Send a new link."); return; }
    const items = brief.items.map((i) => {
      const a = String(r.answers?.[i.field] || "").trim();
      return a ? { ...i, value: a, status: "Confirmed", quote: a, fromClient: true } : i;
    });
    setBrief({ ...brief, items });
    const open = items.filter((i) => i.status !== "Confirmed").length;
    if (r.approved) {
      setVersion(version + 1);
      setApproved(`Version ${version + 1} approved by client on ${new Date().toLocaleString("en-IN")}${open ? ` (${open} points still open)` : ""}`);
    } else setApproved("");
    setSent(null); setReply(""); setNotice("Client reply added.");
    log(r.approved ? "Client reply added, with approval" : "Client reply added");
  }

  function showExample() {
    setError(""); setCopied(""); setAnswers({}); setApproved(""); setVersion(0); setFollowUp(""); setHistory([]);
    setMessage(SAMPLE);
    setBrief({ ...EXAMPLE, rate: 500, saved: true });
  }

  async function analyse() {
    setLoading(true); setError(""); setBrief(null); setCopied(""); setAnswers({}); setApproved(""); setVersion(0); setFollowUp(""); setHistory([]);
    try {
      const r = await fetch("/api/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, hourly_rate: Number(rate) }),
      });
      if (!r.ok) throw new Error();
      setBrief({ ...(await r.json()), rate: Number(rate) });
    } catch {
      setError("Could not analyse. Use at least 5 characters and a rate above 0, then try again.");
    }
    setLoading(false);
  }

  const setItem = (field, change) => {
    setCopied(""); setApproved("");
    setBrief((b) => ({ ...b, items: b.items.map((i) => (i.field === field ? { ...i, ...change } : i)) }));
  };
  const setList = (deliverables) => { setCopied(""); setApproved(""); setBrief((b) => ({ ...b, deliverables })); };

  function saveAnswer(field) {
    const a = (answers[field] || "").trim();
    if (!a) return;
    setItem(field, { value: a, status: "Confirmed", quote: null, answer: a });
    log(`Answer saved for ${field.replace(/_/g, " ")}: ${a}`);
    setAnswers({ ...answers, [field]: "" });
  }

  async function addFollowUp() {
    setLoading(true); setError("");
    try {
      const r = await fetch("/api/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: followUp, hourly_rate: Number(rate) }),
      });
      if (!r.ok) throw new Error();
      const next = await r.json();
      log("Follow-up message checked for budget and deadline changes");
      const plain = (v) => (v || "").toLowerCase().replace(/[^a-z0-9]/g, "");
      setBrief((b) => ({
        ...b,
        deliverables: [...b.deliverables, ...next.deliverables.filter((d) =>
          !b.deliverables.some((x) => x.toLowerCase().includes(d.toLowerCase())))],
        items: b.items.map((old) => {
          const now = next.items.find((i) => i.field === old.field);
          if (!now || now.status === "Missing" || !now.quote) return old;
          if (["budget", "deadline"].includes(old.field) && old.value && plain(old.value) !== plain(now.value)) {
            return { ...old, status: "Conflicting", value: `${old.value} or ${now.value}`,
              question: `You mentioned both ${old.value} and ${now.value} for the ${name(old.field)}. Which is correct?` };
          }
          return old.status === "Confirmed" ? old : { ...now, quote: null, later: now.quote };
        }),
      }));
      setFollowUp(""); setApproved(""); setCopied("");
    } catch {
      setError("Could not read the follow-up. Please try again.");
    }
    setLoading(false);
  }

  function approve() {
    log(`Version ${version + 1} marked approved`);
    setVersion(version + 1);
    setApproved(`Version ${version + 1} marked approved on ${new Date().toLocaleString("en-IN")}`);
    setCopied("");
  }

  const open = brief ? brief.items.filter((i) => i.status !== "Confirmed").sort((a, b) => score(b) - score(a)) : [];
  const maxRisk = open.reduce((s, i) => s + i.cost, 0);
  const expected = open.reduce((s, i) => s + Math.round(chance[i.status] * i.cost), 0);
  const question = (i) => i.question ?? `Can you clarify the ${name(i.field)}?`;

  const blockers = open.filter((i) => ["budget", "deadline"].includes(i.field));
  const verdict = blockers.length
    ? { tone: "stop", label: "Don’t start yet", why: `Confirm the ${blockers.map((i) => name(i.field)).join(" and ")} first.` }
    : open.length
      ? { tone: "care", label: "Start with care", why: `Still open: ${open.map((i) => name(i.field)).join(", ")}.` }
      : { tone: "go", label: "Ready to start", why: "All points are confirmed." };

  const [lang, setLang] = useState("English");
  const [wa, setWa] = useState({});
  const [translating, setTranslating] = useState(false);
  const [waError, setWaError] = useState("");
  const waKey = `${lang}|${open.map((i) => `${question(i)}${i.value}`).join("|")}`;

  async function prepareWhatsApp() {
    setWaError(""); setWa({});
    const key = waKey;
    let hello = "Hello, before I start, please confirm:";
    let list = open.map(question);
    if (lang === "Tanglish") {
      hello = "Vanakkam, work start panradhukku munnadi idha confirm pannunga:";
      list = open.map((i) => i.status === "Conflicting" ? `${name(i.field)}: ${i.value}. Edhu correct?` : TANGLISH[i.field] || question(i));
    } else if (lang !== "English") {
      setTranslating(true);
      try {
        const r = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ language: lang, texts: [hello, ...list] }),
        });
        if (!r.ok) throw new Error();
        [hello, ...list] = (await r.json()).texts;
      } catch {
        setWaError("Could not translate. Try again, or choose English.");
        setTranslating(false);
        return;
      }
      setTranslating(false);
    }
    const text = `${hello}\n${list.map((q, n) => `${n + 1}. ${q}`).join("\n")}`;
    setWa({ key, url: `https://wa.me/?text=${encodeURIComponent(text)}` });
  }

  function briefText() {
    const list = (st) => brief.items.filter((i) => st.includes(i.status))
      .map((i) => `- ${name(i.field)}: ${i.value || "not decided"}`).join("\n") || "- none";
    return `PROJECT BRIEF
${brief.saved ? "SAVED EXAMPLE, not a live AI result" : ""}
${approved || "Draft, not approved"}
START CHECK: ${verdict.label}. ${verdict.why}

Original request: "${brief.original}"

CONFIRMED
${list(["Confirmed"])}

UNCLEAR
${list(["Ambiguous", "Conflicting"])}

MISSING
${list(["Missing"])}

DELIVERABLES
${brief.deliverables.map((d) => `[ ] ${d}`).join("\n")}

OUT OF SCOPE
${(brief.outOfScope || []).filter(Boolean).map((d) => `- ${d}`).join("\n") || "- none listed"}

CHANGE HISTORY
${history.join("\n") || "- no changes yet"}

QUESTIONS FOR THE CLIENT
${open.map((i, n) => `${n + 1}. ${question(i)}`).join("\n")}`;
  }

  async function copy() {
    try { await navigator.clipboard.writeText(briefText()); setCopied("Copied!"); }
    catch { setCopied("Copy failed. Please allow clipboard access."); }
  }

  const tone = (s) => s.toLowerCase();

  // Highlights each source quote inside the client's message
  function marked() {
    const text = brief.original;
    const hits = brief.items.filter((i) => i.quote)
      .map((i) => ({ start: text.indexOf(i.quote), end: text.indexOf(i.quote) + i.quote.length, item: i }))
      .filter((h) => h.start >= 0);
    const cuts = [...new Set([0, text.length, ...hits.flatMap((h) => [h.start, h.end])])].sort((a, b) => a - b);
    return cuts.slice(0, -1).map((from, n) => {
      const over = hits.filter((h) => h.start <= from && h.end >= cuts[n + 1])
        .sort((a, b) => (a.end - a.start) - (b.end - b.start));
      const part = text.slice(from, cuts[n + 1]);
      return over.length
        ? <mark key={n} className={tone(over[0].item.status)} title={over.map((h) => `${name(h.item.field)}: ${h.item.status}`).join(", ")}>{part}</mark>
        : part;
    });
  }

  const group = (title, statuses) => {
    const rows = brief.items.filter((i) => statuses.includes(i.status));
    return (
      <section>
        <h2>{title} <span className="count">{rows.length}</span></h2>
        {rows.length === 0 && <p className="hint">Nothing here.</p>}
        {rows.map((i) => (
          <div className={`item ${tone(i.status)}`} key={i.field}>
            <b>{name(i.field)}</b>
            <input aria-label={name(i.field)} value={i.value || ""} placeholder="Not decided"
              onChange={(e) => setItem(i.field, { value: e.target.value })} />
            <select aria-label="Status" value={i.status} onChange={(e) => setItem(i.field, { status: e.target.value })}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <small>{i.answer ? `Client’s answer: “${i.answer}”` : i.later ? `From a follow-up: “${i.later}”` : i.quote ? `From the message: “${i.quote}”` : "Not found in the message"}</small>
          </div>
        ))}
      </section>
    );
  };

  return (
    <>
      <header><div className="wrap"><strong>BriefReady</strong><span>Ask before you build</span></div></header>
      <main className="wrap">
        <div className="intro">
          <h1>What did your client actually say?</h1>
          <p>Paste a website request. See what is settled, what is a guess, and which question to ask first.</p>
        </div>
        <div className="composer">
          <textarea rows="4" aria-label="Client message" value={message} placeholder="Paste the client’s message here"
            onChange={(e) => setMessage(e.target.value)} />
          <div className="bar">
            <label>Hourly rate ₹<input type="number" value={rate} onChange={(e) => setRate(e.target.value)} /></label>
            <button onClick={() => setMessage(SAMPLE)}>Try sample</button>
            <select aria-label="Template" value="" onChange={(e) => setMessage(TEMPLATES[e.target.value])}>
              <option value="" disabled>Templates</option>
              {Object.keys(TEMPLATES).map((t) => <option key={t}>{t}</option>)}
            </select>
            {Speech && <>
              <select aria-label="Voice language" value={voiceLang} onChange={(e) => setVoiceLang(e.target.value)} disabled={!!mic}>
                <option value="en-IN">English voice</option>
                <option value="ta-IN">Tamil voice</option>
                <option value="hi-IN">Hindi voice</option>
              </select>
              <button onClick={talk} aria-pressed={!!mic}>{mic ? "Stop listening" : "🎤 Speak"}</button>
            </>}
            <label className="upload">Upload .txt<input type="file" accept=".txt,.md" onChange={readFile} /></label>
            <button onClick={showExample} disabled={loading}>Saved example</button>
            <button className="primary" onClick={analyse} disabled={loading || message.trim().length < 5}>{loading ? "Reading the message…" : "Analyse message"}</button>
          </div>
        </div>
        <p className="hint">Your message is sent to an AI service (Google Gemini). Phone numbers and email IDs are masked first. Your brief is saved in this browser until you delete it. Voice input uses your browser’s speech service, which may send audio to its provider. Remove other private details, and paste only messages you are allowed to share.</p>
        {error && <p className="error" role="alert">{error}</p>}

        {brief && (
          <>
            {brief.saved && <p className="error">Saved example, not a live AI result.</p>}
            <div className={`verdict ${verdict.tone}`} role="status">
              <strong key={verdict.label}>{verdict.label}</strong>
              <span>{verdict.why}</span>
            </div>
            <div className="proof">
              <blockquote>{marked()}</blockquote>
              <p className="hint">Green is confirmed, amber is unclear. Hover a highlight to see what it supports.</p>
              <div className="risk">
                <p><b>₹{maxRisk.toLocaleString("en-IN")}</b>at risk if every guess is wrong</p>
                <p><b>₹{expected.toLocaleString("en-IN")}</b>expected loss (estimate)</p>
              </div>
              <div className="chances">
                <span className="hint">Chance of a wrong guess (0 to 1):</span>
                {Object.keys(CHANCE).map((s) => (
                  <label key={s}>{s} <input type="number" min="0" max="1" step="0.1" value={chance[s]}
                    onChange={(e) => { setApproved(""); setChance({ ...chance, [s]: Math.min(1, Math.max(0, Number(e.target.value))) }); }} /></label>
                ))}
              </div>
            </div>
            {brief.support_checked === false && <p className="error">The second AI check did not run. Please review confirmed items yourself.</p>}
            <h2>Client sent another message?</h2>
            <textarea rows="2" aria-label="Follow-up message" placeholder="Paste it to check for changes in budget or deadline" value={followUp} onChange={(e) => setFollowUp(e.target.value)} />
            <button onClick={addFollowUp} disabled={loading || followUp.trim().length < 5}>Check follow-up</button>
            <div className="columns">
              <div>
                {group("Confirmed", ["Confirmed"])}
                {group("Unclear", ["Ambiguous", "Conflicting"])}
                {group("Missing", ["Missing"])}
                <section>
                  <h2>Deliverables</h2>
                  {brief.deliverables.map((d, n) => (
                    <div className="row" key={n}>
                      <input type="checkbox" aria-label="Done" />
                      <input aria-label="Deliverable" value={d} onChange={(e) => setList(brief.deliverables.map((x, k) => (k === n ? e.target.value : x)))} />
                      <button onClick={() => setList(brief.deliverables.filter((_, k) => k !== n))}>Remove</button>
                    </div>
                  ))}
                  <button onClick={() => setList([...brief.deliverables, ""])}>Add item</button>
                </section>
                <section>
                  <h2>Out of scope</h2>
                  <p className="hint">Write what is not included, so it is agreed early.</p>
                  {(brief.outOfScope || []).map((d, n) => (
                    <div className="row" key={n}>
                      <input aria-label="Out of scope item" value={d} onChange={(e) => setOut(brief.outOfScope.map((x, k) => (k === n ? e.target.value : x)))} />
                      <button onClick={() => setOut(brief.outOfScope.filter((_, k) => k !== n))}>Remove</button>
                    </div>
                  ))}
                  <button onClick={() => setOut([...(brief.outOfScope || []), ""])}>Add item</button>
                </section>
                <section>
                  <h2>Change history</h2>
                  {history.length ? <ul>{history.map((h, n) => <li key={n}>{h}</li>)}</ul> : <p className="hint">No changes yet.</p>}
                </section>
              </div>
              <aside>
                <h2>Ask these first</h2>
                <ol>
                  {open.map((i) => (
                    <li key={i.field}>
                      <textarea rows="3" aria-label={`Question about ${name(i.field)}`} value={question(i)} onChange={(e) => setItem(i.field, { question: e.target.value })} />
                      {(i.options || []).map((o) => <button key={o} onClick={() => setAnswers({ ...answers, [i.field]: o })}>{o}</button>)}
                      <div className="row">
                        <input aria-label={`Answer for ${name(i.field)}`} placeholder="Client’s answer" value={answers[i.field] || ""} onChange={(e) => setAnswers({ ...answers, [i.field]: e.target.value })} />
                        <button onClick={() => saveAnswer(i.field)}>Save answer</button>
                      </div>
                      <small>{name(i.field)}, up to ₹{i.cost.toLocaleString("en-IN")} at risk<br />{chance[i.status]} × ₹{i.cost.toLocaleString("en-IN")} − ₹200 = ₹{score(i).toLocaleString("en-IN")} priority score</small>
                      <label className="hours">Rework hours <input type="number" min="0" value={i.hours ?? i.cost / brief.rate}
                        onChange={(e) => { const h = Math.max(0, Number(e.target.value)); setItem(i.field, { hours: h, cost: h * brief.rate }); }} /></label>
                    </li>
                  ))}
                </ol>
                <button className="primary" onClick={copy}>Copy brief</button> <span role="status">{copied}</span>
                <button onClick={approve}>Mark approved</button>
                <button onClick={() => window.print()}>Save as PDF</button>
                <button onClick={copyLink}>Copy client link</button>
                <button onClick={deleteBrief}>Delete brief</button>
                <button onClick={copyProposal}>Copy proposal draft</button>
                <div className="row">
                  <select aria-label="Question language" value={lang} onChange={(e) => setLang(e.target.value)}>
                    {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
                  </select>
                  <button disabled={!open.length || translating} onClick={prepareWhatsApp}>{translating ? "Translating…" : "Prepare WhatsApp"}</button>
                </div>
                {wa.key === waKey && <p><a href={wa.url} target="_blank" rel="noopener noreferrer" style={{ color: "#8fe3be", fontWeight: 600 }}>Open WhatsApp</a></p>}
                {waError && <p>{waError}</p>}
                {proposed && <span>{proposed}</span>}
              <div className="reply">
                {sent && <input readOnly value={sent.link} onFocus={(e) => e.target.select()} />}
                <textarea rows="3" placeholder="Paste the client’s reply code" value={reply} onChange={(e) => setReply(e.target.value)} />
                <button onClick={applyReply} disabled={!reply.trim()}>Apply client reply</button>
                {notice && <p>{notice}</p>}
                </div>
                {approved && <p role="status">{approved}</p>}
              </aside>
            </div>
          </>
        )}
      </main>
      {brief && <pre className="printonly">{briefText()}</pre>}
    </>
  );
}
