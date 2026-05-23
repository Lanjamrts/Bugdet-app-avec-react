export const CATEGORIES = [
  { id: "loyer",      label: "Loyer",      icon: "🏠", color: "#6366f1", budget: 1200 },
  { id: "food",       label: "Alimentation",icon: "🛒", color: "#f59e0b", budget: 400  },
  { id: "transport",  label: "Transport",  icon: "🚗", color: "#3b82f6", budget: 200  },
  { id: "sante",      label: "Santé",      icon: "💊", color: "#10b981", budget: 100  },
  { id: "loisirs",    label: "Loisirs",    icon: "🎮", color: "#ec4899", budget: 150  },
  { id: "shopping",   label: "Shopping",   icon: "🛍️", color: "#8b5cf6", budget: 200  },
  { id: "factures",   label: "Factures",   icon: "📄", color: "#64748b", budget: 300  },
  { id: "autre",      label: "Autre",      icon: "📦", color: "#94a3b8", budget: 100  },
]

export const SAMPLE_TRANSACTIONS = [
  { id: "t1", type: "income",  amount: 3000, category: "autre",     note: "Salaire",         date: "2026-05-01" },
  { id: "t2", type: "expense", amount: 1200, category: "loyer",     note: "Loyer mai",       date: "2026-05-02" },
  { id: "t3", type: "expense", amount: 85,   category: "food",      note: "Supermarché",     date: "2026-05-10" },
  { id: "t4", type: "expense", amount: 45,   category: "transport", note: "Essence",         date: "2026-05-12" },
  { id: "t5", type: "expense", amount: 60,   category: "loisirs",   note: "Netflix + Spotify",date: "2026-05-14" },
  { id: "t6", type: "income",  amount: 500,  category: "autre",     note: "Freelance",       date: "2026-05-18" },
  { id: "t7", type: "expense", amount: 120,  category: "shopping",  note: "Vêtements",       date: "2026-05-20" },
]