import { describe, it, expect } from "vitest"
import { render } from "@testing-library/react"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { DonutPercentLabel } from "../components/DonutPercentLabel.jsx"

const baseProps = { cx: 120, cy: 100, midAngle: 0, innerRadius: 60, outerRadius: 90 }

describe("DonutPercentLabel", () => {
  it("shows direct labels only for slices above 8%", () => {
    const { container, rerender } = render(
      <svg><DonutPercentLabel {...baseProps} percent={0.08} /></svg>
    )
    expect(container.querySelector(".donut__slice-label")).not.toBeInTheDocument()

    rerender(<svg><DonutPercentLabel {...baseProps} percent={0.09} /></svg>)
    expect(container.querySelector(".donut__slice-label")).toHaveAttribute("aria-hidden", "true")
    expect(container.querySelector(".donut__slice-label-text")).toHaveTextContent("9 %")

    rerender(<svg><DonutPercentLabel {...baseProps} percent={0.5} /></svg>)
    expect(container.querySelector(".donut__slice-label-text")).toHaveTextContent("50 %")
    expect(container.querySelector(".donut__slice-label-bg")).toHaveAttribute("height", "16")
  })

  it("ignores missing or non-finite percentages", () => {
    const { container, rerender } = render(
      <svg><DonutPercentLabel {...baseProps} percent={undefined} /></svg>
    )
    expect(container.querySelector(".donut__slice-label")).not.toBeInTheDocument()
    rerender(<svg><DonutPercentLabel {...baseProps} percent={Number.NaN} /></svg>)
    expect(container.querySelector(".donut__slice-label")).not.toBeInTheDocument()
  })

  it("is wired into both donut charts with surface separators", () => {
    const chart = readFileSync(resolve(process.cwd(), "src/components/Chart.jsx"), "utf8")
    const reports = readFileSync(resolve(process.cwd(), "src/pages/Reports.jsx"), "utf8")
    for (const source of [chart, reports]) {
      expect(source).toContain("label={DonutPercentLabel}")
      expect(source).toContain('stroke="var(--surface)"')
      expect(source).toContain("paddingAngle={1.5}")
      expect(source).toContain("labelLine={false}")
    }
  })
})
