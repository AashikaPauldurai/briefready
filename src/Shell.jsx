import { useState } from "react";
import App from "./App.jsx";

export default function Shell() {
  const [screen, setScreen] = useState("home");
  const [name, setName] = useState("");
  const [opened, setOpened] = useState(false);
  const [contact, setContact] = useState("");
  const [code, setCode] = useState("");
  const [otp, setOtp] = useState("");
  const [role, setRole] = useState("");
  const validContact = /^\S+@\S+\.\S+$/.test(contact.trim()) || /^\d{10}$/.test(contact.trim());
  const tilt = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 28}deg`);
    e.currentTarget.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 20}deg`);
  };
  const openTool = () => { setOpened(true); setScreen("app"); };

  return (
    <>
      <div className={screen === "app" ? "stage tool" : "stage"}>
      {screen !== "home" && (
        <div className="shellbar">
          <strong>BriefReady</strong>
          {screen === "app" && <button onClick={() => setScreen("dash")}>Dashboard</button>}
        </div>
      )}
      {screen === "home" && (
        <div className="home">
          <div className="floor" aria-hidden="true" />
          <div className="split">
            <div>
              <strong>BriefReady</strong>
              <h1>Check a client’s request before you start building.</h1>
              <p>Paste the message. See what is confirmed, unclear or missing, and what to ask first.</p>
              <button className="primary" onClick={() => setScreen("login")}>Get started</button>
            </div>
            <div className="scene" onPointerMove={tilt} onPointerLeave={(e) => e.currentTarget.removeAttribute("style")}>
              <div className="stack">
                <div className="layer msg">
                  <small>Example message</small>
                  <blockquote>“I need a <mark className="confirmed">shop website</mark>, <mark>as soon as possible</mark>.”</blockquote>
                </div>
                <div className="tags">
                <div className="layer tag ok"><b>Confirmed</b>Shop website</div>
                <div className="layer tag unclear"><b>Unclear</b>No exact date</div>
                <div className="layer tag missing"><b>Missing</b>Pages and budget</div>
                </div>
                <div className="layer ask"><b>Ask first</b>Which date do you need it by?</div>
              </div>
            </div>
          </div>
          <ol className="steps">
            <li><b>Paste</b> the client’s message.</li>
            <li><b>Check</b> the brief and ask the costly questions.</li>
            <li><b>Client approves</b> through a link.</li>
          </ol>
        </div>
      )}
      {screen === "login" && (
        <div className="box">
          <h2>Demo sign-in</h2>
          <p>This is not real verification. No OTP is sent and nothing is stored. You may use a made-up email or number.</p>
          <input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
          <input placeholder="Email or 10-digit phone number" value={contact} onChange={(e) => { setContact(e.target.value); setCode(""); setOtp(""); }} />
          <button disabled={!name.trim() || !validContact} onClick={() => setCode(String(Math.floor(1000 + Math.random() * 9000)))}>Get demo OTP</button>
          {code && <>
            <p>Your demo OTP is <strong>{code}</strong></p>
            <input placeholder="Enter OTP" inputMode="numeric" value={otp} onChange={(e) => setOtp(e.target.value)} />
            <button className="primary" disabled={otp.trim() !== code} onClick={() => setScreen("role")}>Verify</button>
          </>}
        </div>
      )}
      {screen === "role" && (
        <div className="box">
          <h2>What is your role?</h2>
          {["Freelancer", "Small team member", "Student"].map((r) => (
            <button key={r} onClick={() => { setRole(r); setScreen("dash"); }}>{r}</button>
          ))}
        </div>
      )}
      {screen === "dash" && (
        <div className="land">
          <h2>Welcome, {name}</h2>
          <p>{role}</p>
          <div className="cards">
            <div><h3>{opened ? "Current brief" : "New brief"}</h3><p>Paste a client message and check it.</p><button className="primary" onClick={openTool}>Open</button></div>
            <div><h3>How the client link works</h3><p>Copy the link, send it, then paste the client’s reply code back into your brief.</p></div>
          </div>
          <p>Your brief is saved in this browser only. Use Delete brief to remove it.</p>
        </div>
      )}
      {opened && <div style={{ display: screen === "app" ? "block" : "none" }}><App /></div>}
      </div>
    </>
  );
}
