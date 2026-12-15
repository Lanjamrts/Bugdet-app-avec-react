/** Segmented control for a small set of mutually exclusive options. */
/** @param {{options: Array<{value: string, label: string}>, value: string, onChange: (value: string) => void, label?: string}} props */
export function SegmentedControl({ options, value, onChange, label }) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          type="button"
          key={option.value}
          className={`segmented__item ${value === option.value ? "is-active" : ""}`}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
