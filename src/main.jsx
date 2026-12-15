import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@fontsource/fraunces/latin-400.css"
import "@fontsource/fraunces/latin-500.css"
import "@fontsource/hanken-grotesk/latin-400.css"
import "@fontsource/hanken-grotesk/latin-500.css"
import "@fontsource/hanken-grotesk/latin-600.css"
import "./styles/tokens.css"
import "./styles/base.css"
import "./styles/layout.css"
import "./styles/components.css"
import "./styles/pages.css"
import App from "./App.jsx"

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
