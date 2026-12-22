import { site } from "@/content/site";

export function Quote() {
  return (
    <section className="section-band">
      <div className="container-grid">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-y-6 md:gap-x-8">
          <div className="md:col-span-4">
            <h2 className="heading-section text-[var(--ink)]">
              {site.quote.heading}
            </h2>
          </div>
          <div className="md:col-span-8">
            <blockquote className="m-0 flex flex-col gap-5">
              <p className="text-[22px] md:text-[26px] leading-[1.35] text-[var(--ink)] max-w-[46ch]">
                {site.quote.text}
              </p>
              <footer className="mono text-[13px] text-[var(--muted)]">
                <span className="text-[var(--ink)] font-medium">
                  {site.quote.author}
                </span>{" "}
                — {site.quote.role}
              </footer>
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}
