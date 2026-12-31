import { useState } from "react";
import App from "./App.jsx";
import Background from "./Background.jsx";

export default function Shell() {
  const [screen, setScreen] = useState("home");
  const [name, setName] = useState("");
  const [opened, setOpened] = useState(false);
  const [contact, setContact] = useState("");
  const [code, setCode] = useState("");
  const [otp, setOtp] = useState("");
  const [role, setRole] = useState("");
  const validContact = /^\S+@\S+\.\S+$/.test(contact.trim()) || /^\d{10}$/.test(contact.trim());
  const openTool = () => { setOpened(true); setScreen("app"); };

  return (
    <>
      <div className={screen === "app" ? "" : "stage"}>
      {screen !== "app" && <Background />}
      {screen !== "home" && (
        <div className="shellbar">
          <strong>BriefReady</strong>
          {screen === "app" && <button onClick={() => setScreen("dash")}>Dashboard</button>}
        </div>
      )}
      {screen === "home" && (
        <div className="land">
          <p className="tag">BriefReady by Team Pramana</p>
          <h1>Know what the client really said, before you start.</h1>
          <p>Paste a website request. See what is confirmed, unclear or missing, and ask the costly questions first.</p>
          <button className="primary" onClick={() => setScreen("login")}>Get started</button>
          <div className="cards">
            <div><h3>Source for each point</h3><p>Quotes from the message show where it came from.</p></div>
            <div><h3>Costly doubts first</h3><p>Questions are ranked by estimated rework cost.</p></div>
            <div><h3>Client link</h3><p>The client answers and approves without installing anything.</p></div>
          </div>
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
          <p>Briefs are not saved yet. Closing or refreshing this tab clears them.</p>
        </div>
      )}
      </div>
      {opened && <div style={{ display: screen === "app" ? "block" : "none" }}><App /></div>}
    </>
  );
}
