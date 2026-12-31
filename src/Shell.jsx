import { useState } from "react";
import App from "./App.jsx";

export default function Shell() {
  const [screen, setScreen] = useState("home");
  const [name, setName] = useState("");
  const [opened, setOpened] = useState(false);
  const openTool = () => { setOpened(true); setScreen("app"); };

  return (
    <>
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
          <p>This is not a real account. No password is needed and nothing is stored.</p>
          <input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
          <button className="primary" disabled={!name.trim()} onClick={() => setScreen("dash")}>Continue</button>
        </div>
      )}
      {screen === "dash" && (
        <div className="land">
          <h2>Welcome, {name}</h2>
          <div className="cards">
            <div><h3>{opened ? "Current brief" : "New brief"}</h3><p>Paste a client message and check it.</p><button className="primary" onClick={openTool}>Open</button></div>
            <div><h3>How the client link works</h3><p>Copy the link, send it, then paste the client’s reply code back into your brief.</p></div>
          </div>
          <p>Briefs are not saved yet. Closing or refreshing this tab clears them.</p>
        </div>
      )}
      {opened && <div style={{ display: screen === "app" ? "block" : "none" }}><App /></div>}
    </>
  );
}
