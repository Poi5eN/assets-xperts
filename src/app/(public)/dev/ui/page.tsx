import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "UI System",
  robots: { index: false, follow: false },
};

export default function DevUiPage() {
  return (
    <main id="main" className="shell py-14">
      <h1 className="display text-4xl">Design system components</h1>
      <p className="text-muted mt-3">
        Token palette: paper, sand, stone, ink, muted, line, teal and danger.
      </p>

      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="panel">
          <h2 className="text-lg font-semibold">Buttons and chips</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary">
              Primary
            </button>
            <button type="button" className="btn btn-dark">
              Dark
            </button>
            <button type="button" className="btn btn-quiet">
              Quiet
            </button>
            <button type="button" className="btn-pill">
              Pill action
            </button>
            <button type="button" className="btn btn-primary" disabled>
              Disabled
            </button>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="bg-teal rounded-full px-3 py-1 text-xs font-semibold text-white">
              For lease
            </span>
            <span className="bg-stone text-ink rounded-full px-3 py-1 text-xs font-semibold">
              Pre-leased
            </span>
            <span className="bg-ink rounded-full px-3 py-1 text-xs font-semibold text-white">
              Leased
            </span>
            <span className="bg-ink rounded-full px-3 py-1 text-xs font-semibold text-white">
              Asset managed
            </span>
            <span className="bg-ink rounded-full px-3 py-1 text-xs font-semibold text-white">
              Interiors delivered
            </span>
          </div>
        </div>

        <div className="panel bg-sand">
          <h2 className="text-lg font-semibold">Form fields</h2>
          <div className="mt-4 grid gap-3">
            <label className="text-sm font-medium">
              Default field
              <input className="field" placeholder="Enter area in sq ft" />
            </label>
            <label className="text-sm font-medium">
              Error state
              <input className="field" aria-invalid="true" defaultValue="Invalid value" />
              <span className="text-danger mt-1 block text-xs">Check this value.</span>
            </label>
          </div>
        </div>
      </section>
    </main>
  );
}
