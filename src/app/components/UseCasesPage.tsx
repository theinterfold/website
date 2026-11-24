import { useId, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { DesktopFooter } from "../../imports/Desktop/Desktop";
import { HoverArrowLink } from "./HoverArrowLink";
import { ScrollFadeIn } from "./ScrollFadeIn";
import { SectionLabel } from "./SectionLabel";
import { UseCasesHero } from "./UseCasesHero";
import { BUTTON_SIZE, SUPPORTING_LINE, TITLE_BLOCK_GAP } from "./titleBlock";

type Diagram = {
  /** How many separate parties contribute, drawn as sealed squares. */
  inputs: number;
  /** What each of them contributes, and the one thing that comes out. */
  from: string;
  to: string;
};

type UseCase = {
  category: string;
  title: string;
  body: string;
  diagram: Diagram;
  /** usedIn: concrete places it applies, one or two words each, for a glance. */
  examples: Array<{ label: string; explainer: string; usedIn: string[] }>;
};

// Two groups: what the network supports today, and where it is heading. The
// second group is deliberately not labelled "coming soon" — the section
// heading carries that. To move a use case between groups, move its entry.
// The first line of each "possible now" card matches the homepage cards.
const possibleNow: UseCase[] = [
  {
    category: "Markets",
    title: "Fairer market mechanisms",
    diagram: { inputs: 4, from: "sealed bids", to: "clearing price" },
    body: "Sealed-bid and batch auctions where bids remain private while outcomes remain verifiable.",
    examples: [
      { label: "Sealed-bid auctions", explainer: "Bids stay hidden until the auction closes, so no one can see or react to anyone else's bid.", usedIn: ["Token launches", "Property sales", "Public tenders", "Art auctions"] },
      { label: "Batch auctions", explainer: "Orders are collected over a window and settled together at one price, with each order kept private.", usedIn: ["DEX trading", "Token sales", "Bond issuance", "Carbon credits"] },
      { label: "Private order flow", explainer: "Trades are matched without revealing them to the market first, so no one can trade ahead of them.", usedIn: ["DEX swaps", "Block trades", "OTC desks"] },
    ],
  },
  {
    category: "Governance",
    title: "Stronger democratic systems",
    diagram: { inputs: 5, from: "secret ballots", to: "verified tally" },
    body: "Confidential ballots with verifiable tallying, receipt-free voting, and no trusted ballot operator.",
    examples: [
      { label: "Onchain governance", explainer: "DAO and protocol votes where each choice stays private and the final tally is verified onchain.", usedIn: ["DAO votes", "Treasury grants", "Protocol upgrades"] },
      { label: "Secret ballots", explainer: "No one, including whoever runs the vote, can see how any individual voted.", usedIn: ["Board elections", "Union votes", "Shareholder votes"] },
      { label: "Receipt-free voting", explainer: "Voters can't prove how they voted, so votes can't be bought or coerced.", usedIn: ["Public elections", "Token voting", "Grant rounds"] },
    ],
  },
  {
    category: "Data",
    title: "Collaborative intelligence",
    diagram: { inputs: 3, from: "private datasets", to: "shared result" },
    body: "Multiple parties compute across sensitive data and produce shared results without revealing the underlying inputs.",
    examples: [
      { label: "Multi-party analytics", explainer: "Several organisations run one analysis across all their data, without seeing each other's.", usedIn: ["Fraud detection", "Ad measurement", "Supply chains"] },
      { label: "Shared benchmarks", explainer: "Companies compare themselves against an industry average without revealing their own figures.", usedIn: ["Salary surveys", "Pay equity", "Industry KPIs"] },
      { label: "Public-interest data", explainer: "Sensitive records, such as health data, inform public decisions without exposing individuals.", usedIn: ["Health research", "Census data", "Urban planning"] },
    ],
  },
];

const possibleNext: UseCase[] = [
  {
    category: "Finance",
    title: "Cross-institutional credit scoring",
    diagram: { inputs: 3, from: "lenders' records", to: "credit score" },
    body: "Lenders assess a borrower's full picture of debt and repayment across institutions, without any lender handing its customer records to another.",
    examples: [
      { label: "Shared credit risk", explainer: "Lenders see a borrower's total risk across institutions, not just their own slice of it.", usedIn: ["Consumer loans", "SME lending", "Credit bureaus"] },
      { label: "Exposure across lenders", explainer: "Spot someone borrowing from several lenders at once, without lenders sharing customer lists.", usedIn: ["Loan stacking", "BNPL limits", "Mortgage checks"] },
      { label: "Private underwriting", explainer: "Approve a loan on combined data, without the applicant's records changing hands.", usedIn: ["Mortgages", "Insurance quotes", "Onchain credit"] },
    ],
  },
  {
    category: "Research",
    title: "Cross-border research collaboration",
    diagram: { inputs: 3, from: "institutes", to: "joint finding" },
    body: "Research institutes in different countries run joint studies over records that each is bound to keep private, and publish verifiable results.",
    examples: [
      { label: "Multi-site studies", explainer: "Hospitals or universities contribute to one study without sending records to each other.", usedIn: ["Clinical trials", "Rare diseases", "Genomics"] },
      { label: "Data protection rules", explainer: "Work together across borders where privacy law limits how personal data can be shared.", usedIn: ["GDPR", "Data residency", "Patient records"] },
      { label: "Joint analysis", explainer: "Every partner gets the same result, and each partner's own data stays private.", usedIn: ["Drug discovery", "Climate models", "Economic data"] },
    ],
  },
  {
    category: "Personal data",
    title: "Multi-venue personal data aggregation",
    diagram: { inputs: 4, from: "venues", to: "combined score" },
    body: "Data a person holds across many platforms is combined into one result, such as a score or a summary, without any platform seeing what the others hold.",
    examples: [
      { label: "Portable reputation", explainer: "Carry your standing from one venue, such as your bank, to apply for something somewhere else.", usedIn: ["Rental applications", "Gig work", "Loan applications"] },
      { label: "Cross-platform summaries", explainer: "One overview of your activity across many apps, without any app seeing the others.", usedIn: ["Spending insights", "Fitness data", "Creator analytics"] },
      { label: "User-held data", explainer: "You choose which venues contribute and what the combined result is used for.", usedIn: ["Data wallets", "Consent dashboards", "Identity checks"] },
    ],
  },
  {
    category: "Agents",
    title: "Agent coordination",
    diagram: { inputs: 2, from: "agents", to: "agreement" },
    body: "AI agents acting for different people and organisations, including agents on people's own devices, reach shared outcomes without exposing anyone's private instructions or data.",
    examples: [
      { label: "Agent negotiation", explainer: "Your agent bargains for you without revealing your limits, like the most you'd pay.", usedIn: ["Price haggling", "Procurement", "Contract terms"] },
      { label: "On-device agents", explainer: "Personal agents on your own devices work with other people's agents while your data stays private.", usedIn: ["Personal assistants", "Health coaches", "Shopping agents"] },
      { label: "Private matching", explainer: "Agents find a match, such as a buyer and seller or a meeting time, revealing only the result.", usedIn: ["Meeting times", "Job matching", "Dating", "Trade matching"] },
    ],
  },
];

const formatNumber = (index: number) => String(index + 1).padStart(2, "0");

// A small working drawing of the use case, in the site's icon language: sealed
// inputs as outlined squares, their lines meeting in one computation, and a
// single solid accent square for the shared result. When the explainer opens,
// the lines draw on, then dots carry each input into the centre, which pulses
// as they arrive. Motion lives in index.css (.uc-tip-*) and only runs while
// the explainer is open.
const DIAGRAM_W = 268;
const DIAGRAM_H = 72;
const ORB = { x: 194, y: 36, r: 11 };

function TipDiagram({ diagram }: { diagram: Diagram }) {
  const { inputs } = diagram;
  const ys = Array.from({ length: inputs }, (_, i) =>
    inputs === 1 ? ORB.y : 14 + (i * (DIAGRAM_H - 28)) / (inputs - 1),
  );
  const paths = ys.map((y) => `M24 ${y} C 96 ${y}, 128 ${ORB.y}, ${ORB.x - ORB.r - 2} ${ORB.y}`);
  const outPath = `M${ORB.x + ORB.r + 2} ${ORB.y} L236 ${ORB.y}`;
  const cycle = 1.8;

  return (
    <span aria-hidden="true" className="block">
      <span className="relative block overflow-hidden rounded-[10px] bg-[#121718]">
        <span
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(130,245,173,0.16) 0.7px, transparent 1.1px)",
            backgroundSize: "5px 5px",
            maskImage: "linear-gradient(90deg, black, transparent 70%)",
            WebkitMaskImage: "linear-gradient(90deg, black, transparent 70%)",
          }}
        />
        <svg className="relative block h-auto w-full" fill="none" viewBox={`0 0 ${DIAGRAM_W} ${DIAGRAM_H}`}>
          {ys.map((y, i) => (
            <rect
              className="uc-tip-pop"
              height="8"
              key={`in-${y}`}
              stroke="#82f5ad"
              strokeWidth="1.5"
              style={{ transitionDelay: `${i * 40}ms` }}
              width="8"
              x="12"
              y={y - 4}
            />
          ))}
          {paths.map((d, i) => (
            <path
              className="uc-tip-line"
              d={d}
              key={`line-${d}`}
              pathLength={100}
              stroke="#82f5ad"
              strokeOpacity="0.4"
              strokeWidth="1"
              style={{ transitionDelay: `${80 + i * 50}ms` }}
            />
          ))}
          {paths.map((d, i) => (
            <path
              className="uc-tip-flow"
              d={d}
              key={`dot-${d}`}
              pathLength={100}
              stroke="#d9fce8"
              strokeLinecap="round"
              strokeWidth="3.2"
              style={{ animationDelay: `${-(i * cycle) / inputs}s`, animationDuration: `${cycle}s` }}
            />
          ))}
          <circle className="uc-tip-line" cx={ORB.x} cy={ORB.y} pathLength={100} r={ORB.r} stroke="#82f5ad" strokeWidth="1.5" style={{ transitionDelay: "260ms" }} />
          <circle className="uc-tip-pulse" cx={ORB.x} cy={ORB.y} fill="#82f5ad" r="5" style={{ animationDuration: `${cycle / inputs}s` }} />
          <path className="uc-tip-line" d={outPath} pathLength={100} stroke="#82f5ad" strokeWidth="1.5" style={{ transitionDelay: "360ms" }} />
          <path
            className="uc-tip-flow"
            d={outPath}
            pathLength={100}
            stroke="#d9fce8"
            strokeLinecap="round"
            strokeWidth="3.2"
            style={{ animationDuration: `${cycle / 2}s` }}
          />
          <rect className="uc-tip-pop" fill="#82f5ad" height="9" style={{ transitionDelay: "440ms" }} width="9" x="240" y={ORB.y - 4.5} />
        </svg>
      </span>
      <span className="mt-2 flex items-center justify-between gap-3 font-['Office_Code_Pro:Medium',sans-serif] text-[10px] uppercase leading-[1.2] tracking-[1px] text-[#687d71]">
        <span>
          {inputs} {diagram.from}
        </span>
        <span className="text-[#3a5e3c]">→ 1 {diagram.to}</span>
      </span>
    </span>
  );
}

// The explainer for one example. Opens on hover and on keyboard focus through
// CSS, and on tap through state, since touch has no hover. It is anchored above
// the tag so it stays inside its own card, and the transparent padding under
// the panel bridges the gap so the pointer can move onto it without it closing.
function ExampleTag({
  label,
  explainer,
  usedIn,
  diagram,
  index,
  instant,
  revealed,
}: {
  label: string;
  explainer: string;
  usedIn: string[];
  diagram: Diagram;
  index: number;
  instant: boolean;
  revealed: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const tooltipId = useId();

  return (
    <li className="grid grid-cols-[7px_1fr] gap-3">
      {/* Pops in after the divider has drawn, one bullet at a time. */}
      <motion.span
        animate={revealed ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
        data-content-reveal=""
        className="mt-[5px] size-[5px] rounded-full bg-[#82f5ad] transition-shadow duration-300 group-hover/card:shadow-[0_0_8px_rgba(130,245,173,0.9)]"
        initial={false}
        transition={instant ? { duration: 0 } : { delay: 0.55 + index * 0.09, duration: 0.45, ease: [0.34, 1.56, 0.64, 1] }}
      />
      <span className="uc-tip group/tip relative justify-self-start" data-open={isOpen ? "true" : undefined}>
        <button
          aria-describedby={tooltipId}
          className={`cursor-help text-left font-['Office_Code_Pro:Medium',sans-serif] text-[12px] uppercase leading-[1.38] tracking-[1.4px] text-[#82f5ad] underline decoration-[#82f5ad]/40 decoration-dotted underline-offset-4 transition-colors hover:decoration-[#82f5ad] hover:decoration-solid ${isOpen ? "decoration-[#82f5ad] decoration-solid" : ""} focus-visible:rounded-[2px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#82f5ad]`}
          onBlur={() => setIsOpen(false)}
          onClick={() => setIsOpen((current) => !current)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setIsOpen(false);
              event.currentTarget.blur();
            }
          }}
          type="button"
        >
          {label}
        </button>
        {/* Grows out of the tag it explains: origin at the notch, a short
            rise, and the copy following a beat behind the panel. */}
        <span
          className={`absolute bottom-full left-[-10px] z-10 w-[min(300px,calc(100vw-80px))] origin-[22px_100%] pb-3 transition-[opacity,transform,visibility] duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            isOpen
              ? "visible translate-y-0 scale-100 opacity-100"
              : "invisible translate-y-1.5 scale-[0.96] opacity-0 group-hover/tip:visible group-hover/tip:translate-y-0 group-hover/tip:scale-100 group-hover/tip:opacity-100 group-focus-within/tip:visible group-focus-within/tip:translate-y-0 group-focus-within/tip:scale-100 group-focus-within/tip:opacity-100"
          }`}
          id={tooltipId}
          role="tooltip"
        >
          <span className="relative block overflow-hidden rounded-[14px] bg-[#d9fce8] p-4 pb-[18px] text-left normal-case tracking-normal text-[#3a5e3c] shadow-[0_16px_40px_rgba(18,23,24,0.45),0_0_0_1px_rgba(130,245,173,0.55)]">
            {/* Stipple in the corner, the same dots as the page's hero,
                fading out before it reaches the copy. */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage: "radial-gradient(circle, rgba(18,23,24,0.28) 0.75px, transparent 1.15px)",
                backgroundSize: "5px 5px",
                maskImage: "radial-gradient(circle at 100% 0%, black 0%, transparent 46%)",
                WebkitMaskImage: "radial-gradient(circle at 100% 0%, black 0%, transparent 46%)",
              }}
            />
            <span className="relative flex items-center gap-2">
              {/* The one solid accent square the site's glyphs carry. */}
              <span aria-hidden="true" className="size-[7px] shrink-0 border-[1.5px] border-[#3a5e3c] bg-[#82f5ad]" />
              <span className="font-['Office_Code_Pro:Medium',sans-serif] text-[11px] uppercase leading-[1.2] tracking-[1.2px] text-[#687d71]">
                {label}
              </span>
            </span>
            <span className="relative mt-3 block">
              <TipDiagram diagram={diagram} />
            </span>
            <span
              className={`relative mt-3 block font-['ABC_Gramercy:Regular',sans-serif] text-[15px] leading-[1.2] transition-[opacity,transform] delay-75 duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                isOpen
                  ? "translate-y-0 opacity-100"
                  : "translate-y-1 opacity-0 group-hover/tip:translate-y-0 group-hover/tip:opacity-100 group-focus-within/tip:translate-y-0 group-focus-within/tip:opacity-100"
              }`}
            >
              {explainer}
            </span>
            <span className="relative mt-3 block border-t border-[#3a5e3c]/15 pt-3">
              <span className="block font-['Office_Code_Pro:Medium',sans-serif] text-[10px] uppercase leading-[1.2] tracking-[1px] text-[#687d71]">
                Useful for
              </span>
              <span className="mt-2 flex flex-wrap gap-1.5">
                {usedIn.map((place, i) => (
                  <span
                    className="uc-tip-chip rounded-[6px] border border-[#3a5e3c]/15 bg-white/70 px-2 py-[3px] font-['ABC_Gramercy:Regular',sans-serif] text-[13px] leading-[1.2] text-[#3a5e3c]"
                    key={place}
                    style={{ transitionDelay: `${220 + i * 60}ms` }}
                  >
                    {place}
                  </span>
                ))}
              </span>
            </span>
          </span>
          {/* Notch pointing down at the tag. */}
          <span
            aria-hidden="true"
            className="absolute bottom-[7px] left-[18px] size-[10px] rotate-45 bg-[#d9fce8] shadow-[1px_1px_0_0_rgba(130,245,173,0.55)]"
          />
        </span>
      </span>
    </li>
  );
}

function UseCaseCard({ useCase, number }: { useCase: UseCase; number: string }) {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const shouldReduceMotion = useReducedMotion();
  // Server and first client render agree (hidden), so hydration matches;
  // without JavaScript, data-content-reveal shows them anyway.
  const revealed = isInView || shouldReduceMotion === true;
  const instant = shouldReduceMotion === true;

  return (
    <article
      className="group/card flex h-full flex-col rounded-[24px] bg-[#121718] p-6 text-[#d9fce8] shadow-[0_0_0_1px_rgba(130,245,173,0)] transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-[0_0_0_1px_rgba(130,245,173,0.35),0_18px_40px_rgba(18,23,24,0.28)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 md:p-8"
      ref={ref}
    >
      <span className="font-['Office_Code_Pro:Medium',sans-serif] text-[14px] uppercase leading-[1.075] tracking-[1.4px] text-[#82f5ad]">
        {number} <span className="text-[#d9fce8]/55">· {useCase.category}</span>
      </span>
      <h3 className="mt-3 font-['ABC_Gramercy:Regular',sans-serif] text-[32px] leading-[0.95] tracking-[-0.96px]">
        {useCase.title}
      </h3>
      {/* Draws in from the left once the card has arrived. */}
      <motion.div
        animate={{ scaleX: revealed ? 1 : 0 }}
        data-content-reveal=""
        className="my-7 h-px shrink-0 origin-left bg-[#82f5ad]/35 transition-colors duration-300 group-hover/card:bg-[#82f5ad]/70"
        initial={false}
        transition={instant ? { duration: 0 } : { delay: 0.25, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      />
      <p className="font-['ABC_Gramercy:Regular',sans-serif] text-[16px] leading-[1.2]">{useCase.body}</p>
      <ul className="mt-auto space-y-3 pt-8">
        {useCase.examples.map((example, index) => (
          <ExampleTag diagram={useCase.diagram} explainer={example.explainer} index={index} usedIn={example.usedIn} instant={instant} key={example.label} label={example.label} revealed={revealed} />
        ))}
      </ul>
    </article>
  );
}

function UseCaseSection({
  background,
  label,
  title,
  supportingLine,
  useCases,
  startIndex,
  gridClassName,
}: {
  background: string;
  label: string;
  title: string;
  supportingLine: string;
  useCases: UseCase[];
  startIndex: number;
  gridClassName: string;
}) {
  return (
    <section className={`${background} px-4 py-[64px] md:py-[112px]`}>
      <div className="mx-auto max-w-[1052px]">
        <ScrollFadeIn className="mx-auto w-full max-w-md text-center md:max-w-[600px]">
          <SectionLabel>{label}</SectionLabel>
          <h2 className="mx-auto mt-[12px] max-w-[320px] font-['ABC_Gramercy:Regular',sans-serif] text-[24px] leading-[1.1] tracking-[-0.96px] md:max-w-none md:text-[32px] md:leading-[0.95]">
            {title}
          </h2>
          <p className={`mx-auto mt-4 max-w-[320px] ${SUPPORTING_LINE} text-[#687d71] md:max-w-none`}>{supportingLine}</p>
        </ScrollFadeIn>
        <div className={`mx-auto mt-16 grid max-w-md gap-4 ${gridClassName}`}>
          {useCases.map((useCase, index) => (
            <ScrollFadeIn className="h-full w-full" delay={(index % 3) * 0.1} key={useCase.title}>
              <UseCaseCard number={formatNumber(startIndex + index)} useCase={useCase} />
            </ScrollFadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

export function UseCasesPage() {
  return (
    <div className="interfold-page-transition min-h-screen overflow-x-clip bg-[#d9fce8] text-[#3a5e3c] xl:pt-[63px]">
      <main>
        {/* Same band as the Participate hero. Not marked as a hero-transition
            surface: the route overlay only knows the home, Participate and
            auction images, so this page uses the plain page transition. */}
        <UseCasesHero />

        <section className="bg-white px-4 py-[64px] text-center md:py-[112px]">
          <div className={`mx-auto flex max-w-md flex-col items-center ${TITLE_BLOCK_GAP} md:max-w-[760px]`}>
            <ScrollFadeIn className="flex w-full justify-center">
              <SectionLabel>Use Cases</SectionLabel>
            </ScrollFadeIn>
            <ScrollFadeIn className="w-full">
              <h1 className="font-['ABC_Gramercy:Regular',sans-serif] text-[40px] capitalize leading-[0.87] tracking-[-1.92px] md:text-[64px]">
                Private Inputs.
                <br />
                Shared Outcomes.
              </h1>
            </ScrollFadeIn>
            <ScrollFadeIn className="flex w-full justify-center" delay={0.1}>
              <p className={`w-full max-w-[320px] ${SUPPORTING_LINE} text-[#687d71] md:w-[440px] md:max-w-none`}>
                Wherever independent parties need to coordinate without revealing what they know.
              </p>
            </ScrollFadeIn>
          </div>
        </section>

        {/* Three cards: stacked until three fit across, as on Participate,
            rather than two columns with one left over. */}
        <UseCaseSection
          background="bg-[#d9fce8]"
          gridClassName="min-[1100px]:max-w-none min-[1100px]:grid-cols-3"
          label="What's possible"
          startIndex={0}
          supportingLine="Each computation runs over encrypted inputs, and no single party controls decryption."
          title="Confidential coordination, applied"
          useCases={possibleNow}
        />

        <UseCaseSection
          background="bg-white"
          gridClassName="md:max-w-none md:grid-cols-2"
          label="What will be possible"
          startIndex={possibleNow.length}
          supportingLine="As the network grows, the same model extends to institutions, individuals and their agents."
          title="Where confidential coordination goes next"
          useCases={possibleNext}
        />

        <section className="bg-[#d9fce8] px-4 py-[64px] text-center md:py-[112px]">
          <ScrollFadeIn className="mx-auto w-full max-w-md md:max-w-[600px]">
            <SectionLabel>Get involved</SectionLabel>
            <p className="mx-auto mt-[12px] max-w-[320px] font-['ABC_Gramercy:Regular',sans-serif] text-[24px] leading-[1.1] tracking-[-0.96px] md:max-w-none md:text-[32px] md:leading-[0.95]">
              Bring a use case to Interfold
            </p>
            <p className={`mx-auto mt-4 max-w-[320px] ${SUPPORTING_LINE} text-[#687d71] md:max-w-none`}>
              Build on the network, or partner with us on a pilot.
            </p>
            <div className="mx-auto mt-10 flex max-w-[320px] flex-col gap-2 md:max-w-none md:flex-row md:justify-center">
              <HoverArrowLink
                className={`flex w-full items-center justify-center ${BUTTON_SIZE} bg-[#82f5ad] px-6 transition-colors hover:bg-[#3a5e3c] md:w-auto`}
                href="/participate"
                textClassName="font-['ABC_Gramercy:Regular',sans-serif] text-[14px] leading-[1.075] text-[#3a5e3c] transition-colors group-hover:text-[#82f5ad]"
              >
                Ways to participate
              </HoverArrowLink>
              <HoverArrowLink
                className={`flex w-full items-center justify-center ${BUTTON_SIZE} bg-[rgba(193,217,191,0.8)] px-6 transition-colors hover:bg-[#3a5e3c] md:w-auto`}
                href="https://docs.theinterfold.com/getting-started"
                textClassName="font-['ABC_Gramercy:Regular',sans-serif] text-[14px] leading-[1.075] text-[#3a5e3c] transition-colors group-hover:text-[#82f5ad]"
              >
                Explore docs
              </HoverArrowLink>
            </div>
          </ScrollFadeIn>
        </section>
      </main>

      <DesktopFooter />
    </div>
  );
}
