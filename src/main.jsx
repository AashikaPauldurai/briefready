import ClientView from "./ClientView.jsx";
window.addEventListener("hashchange", () => location.reload());
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Shell from './Shell.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {location.hash.startsWith("#c=") ? <ClientView /> : <Shell />}
  </StrictMode>,
)
;addEventListener("pointermove", (e) => { const s = document.documentElement.style; s.setProperty("--mx", `${(e.clientX / innerWidth - 0.5) * 18}deg`); s.setProperty("--my", `${(0.5 - e.clientY / innerHeight) * 12}deg`); });
