import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import { BudgetProvider } from "./store/budgetStore.jsx"
import { ToastProvider } from "./ui/Toast.jsx"
import App from "./App.jsx"

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BudgetProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </BudgetProvider>
  </StrictMode>,
)
