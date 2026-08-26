"use client";

import type { ReactNode } from "react";

export type MockPageId =
  | "home"
  | "about"
  | "platform"
  | "products"
  | "blog"
  | "contact";

export const MOCK_PAGES: { id: MockPageId; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "platform", label: "Platform" },
  { id: "products", label: "Products" },
  { id: "blog", label: "Blog" },
  { id: "contact", label: "Contact" },
];

type NavProps = {
  active: MockPageId;
  onSelect: (id: MockPageId) => void;
};

function Nav({ active, onSelect }: NavProps) {
  return (
    <nav className="flex items-center justify-between px-6 py-3 border-b border-neutral-200 bg-white/95 backdrop-blur sticky top-0">
      <div className="flex items-center gap-2">
        <div className="w-5 h-5 rounded-md bg-neutral-900" />
        <span className="text-[13px] font-semibold tracking-tight text-neutral-900">
          Thirdfactor
        </span>
      </div>
      <ul className="flex items-center gap-1">
        {MOCK_PAGES.map((page) => {
          const isActive = active === page.id;
          return (
            <li key={page.id}>
              <button
                type="button"
                onClick={() => onSelect(page.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                  isActive
                    ? "bg-neutral-900 text-white"
                    : "text-neutral-600 hover:bg-neutral-100"
                }`}
              >
                {page.label}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="flex items-center gap-2">
        <button className="px-2.5 py-1 rounded-md text-[11px] font-medium text-neutral-600 hover:bg-neutral-100">
          Sign in
        </button>
        <button className="px-3 py-1 rounded-md text-[11px] font-medium bg-neutral-900 text-white">
          Book a demo
        </button>
      </div>
    </nav>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[10px] font-medium text-neutral-600">
      {children}
    </span>
  );
}

function Hero({
  eyebrow,
  title,
  body,
  cta,
  accent,
}: {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
  accent: string;
}) {
  return (
    <section className="px-6 py-10 flex flex-col items-start gap-3 border-b border-neutral-200">
      <Chip>{eyebrow}</Chip>
      <h1
        className="text-[28px] leading-[1.05] font-semibold tracking-tight text-neutral-900 max-w-[520px]"
        style={{ color: accent }}
      >
        {title}
      </h1>
      <p className="text-[12px] leading-[1.55] text-neutral-600 max-w-[420px]">
        {body}
      </p>
      <div className="flex items-center gap-2 pt-1">
        <button className="px-3 py-1.5 rounded-md text-[11px] font-medium bg-neutral-900 text-white">
          {cta}
        </button>
        <button className="px-3 py-1.5 rounded-md text-[11px] font-medium border border-neutral-200 text-neutral-700">
          Learn more
        </button>
      </div>
    </section>
  );
}

function FeatureRow({
  cards,
}: {
  cards: { title: string; body: string; tag: string; tone: string }[];
}) {
  return (
    <section className="px-6 py-8 grid grid-cols-3 gap-3">
      {cards.map((c) => (
        <article
          key={c.title}
          className="rounded-lg border border-neutral-200 bg-white p-3 flex flex-col gap-1.5"
        >
          <div
            className="h-14 rounded-md"
            style={{ backgroundColor: c.tone }}
          />
          <span className="text-[9px] font-semibold uppercase tracking-wider text-neutral-400">
            {c.tag}
          </span>
          <h3 className="text-[12px] font-semibold text-neutral-900 leading-tight">
            {c.title}
          </h3>
          <p className="text-[10px] leading-snug text-neutral-500">{c.body}</p>
        </article>
      ))}
    </section>
  );
}

const PAGE_CONTENT: Record<MockPageId, ReactNode> = {
  home: (
    <>
      <Hero
        eyebrow="New · v3.2"
        title="Identity infrastructure that actually feels human."
        body="Ship auth, KYC, and third-factor verification in a single unified control plane. Built for teams that want to move fast without wearing a hard hat."
        cta="Start free"
        accent="#0a0a0a"
      />
      <FeatureRow
        cards={[
          {
            title: "Passwordless auth",
            body: "Magic links, passkeys, WebAuthn — one drop-in flow.",
            tag: "Foundation",
            tone: "#e0e7ff",
          },
          {
            title: "Live risk signals",
            body: "Detect anomalies at the edge, block them before the DB.",
            tag: "Security",
            tone: "#fee2e2",
          },
          {
            title: "Verified identities",
            body: "Global KYC/AML in 200+ countries — built into your stack.",
            tag: "Compliance",
            tone: "#dcfce7",
          },
        ]}
      />
    </>
  ),
  about: (
    <>
      <Hero
        eyebrow="Our story"
        title="We build the last identity layer you'll ever need."
        body="Founded in 2021 by engineers who spent too many nights chasing session bugs. Today Thirdfactor secures identities for teams from seed to Series C."
        cta="Meet the team"
        accent="#0a0a0a"
      />
      <FeatureRow
        cards={[
          {
            title: "Mission",
            body: "Make secure identity feel invisible for users and effortless for builders.",
            tag: "Why",
            tone: "#fef3c7",
          },
          {
            title: "Values",
            body: "Honest defaults, boring reliability, and no dark patterns — ever.",
            tag: "How",
            tone: "#e0f2fe",
          },
          {
            title: "Team",
            body: "42 humans across 11 timezones, aligned on one weekly ritual.",
            tag: "Who",
            tone: "#f3e8ff",
          },
        ]}
      />
    </>
  ),
  platform: (
    <>
      <Hero
        eyebrow="Platform"
        title="One control plane. Every identity signal."
        body="From first sign-up to lifetime governance — Thirdfactor gives your product a spine that scales from ten to ten million users."
        cta="Explore modules"
        accent="#0a0a0a"
      />
      <FeatureRow
        cards={[
          {
            title: "Session engine",
            body: "Rotating tokens, device binding, revoke-in-a-click.",
            tag: "Core",
            tone: "#dbeafe",
          },
          {
            title: "Policy studio",
            body: "Visual rules for who can do what, when, and from where.",
            tag: "Rules",
            tone: "#ffe4e6",
          },
          {
            title: "Audit fabric",
            body: "Every event, every actor, immutable, exportable.",
            tag: "Observability",
            tone: "#ecfccb",
          },
        ]}
      />
    </>
  ),
  products: (
    <>
      <Hero
        eyebrow="Products"
        title="Modular by design. Deployable in a weekend."
        body="Pick one product or the whole suite. Everything shares the same audit trail, the same policy engine, and the same beautiful admin."
        cta="See pricing"
        accent="#0a0a0a"
      />
      <FeatureRow
        cards={[
          {
            title: "Obsidian",
            body: "Enterprise SSO with a five-minute setup budget.",
            tag: "Auth",
            tone: "#1f2937",
          },
          {
            title: "Sentinel",
            body: "Real-time risk scoring for every session, every route.",
            tag: "Risk",
            tone: "#fecaca",
          },
          {
            title: "Passport",
            body: "Global KYC with document capture, liveness, and OCR.",
            tag: "Verify",
            tone: "#bbf7d0",
          },
        ]}
      />
    </>
  ),
  blog: (
    <>
      <Hero
        eyebrow="Field notes"
        title="Writing from the identity trenches."
        body="Postmortems, protocol deep-dives, and the occasional roast of a bad OAuth spec. New writing every other week."
        cta="Subscribe"
        accent="#0a0a0a"
      />
      <FeatureRow
        cards={[
          {
            title: "Why passkeys won",
            body: "How the industry quietly moved past passwords in 18 months.",
            tag: "Essay · 6 min",
            tone: "#fde68a",
          },
          {
            title: "Session rot",
            body: "A pattern for tokens that decay before your users do.",
            tag: "Deep dive · 12 min",
            tone: "#c7d2fe",
          },
          {
            title: "Auth is a UX problem",
            body: "The one paragraph that reframed our roadmap this quarter.",
            tag: "Note · 3 min",
            tone: "#fbcfe8",
          },
        ]}
      />
    </>
  ),
  contact: (
    <>
      <Hero
        eyebrow="Book a demo"
        title="Talk to a human, not a form."
        body="Every demo is run by an engineer who has shipped what you're building. Pick a slot, we'll take care of the rest."
        cta="Pick a time"
        accent="#0a0a0a"
      />
      <FeatureRow
        cards={[
          {
            title: "Sales",
            body: "Pricing, procurement, MSAs — anything with a signature.",
            tag: "Reach out",
            tone: "#fde68a",
          },
          {
            title: "Support",
            body: "24/7 on-call for production incidents on paid plans.",
            tag: "Get help",
            tone: "#bae6fd",
          },
          {
            title: "Careers",
            body: "We're hiring across engineering, design, and go-to-market.",
            tag: "Join us",
            tone: "#ddd6fe",
          },
        ]}
      />
    </>
  ),
};

type MockupSiteProps = {
  active: MockPageId;
  onNavigate: (id: MockPageId) => void;
  background?: string;
};

export function MockupSite({
  active,
  onNavigate,
  background = "#ffffff",
}: MockupSiteProps) {
  return (
    <div
      className="flex flex-col h-full w-full text-neutral-900"
      style={{ backgroundColor: background }}
    >
      <Nav active={active} onSelect={onNavigate} />
      <div className="flex-1 min-h-0 overflow-hidden">
        {PAGE_CONTENT[active]}
      </div>
    </div>
  );
}
