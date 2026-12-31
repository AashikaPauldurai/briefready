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
