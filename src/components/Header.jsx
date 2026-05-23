function Header({ dark, setDark, onExport }) {
  return (
    <header className="header">
      <div className="header-left">
        <span className="header-icon">💰</span>
        <h1 className="header-title">Budget App</h1>
      </div>
      <div className="header-right">
        <button className="btn btn-ghost" onClick={onExport}>
          📁 Export CSV
        </button>
        <button className="btn btn-ghost" onClick={() => setDark((d) => !d)}>
          {dark ? "☀️ Clair" : "🌙 Sombre"}
        </button>
      </div>
    </header>
  )
}

export default Header