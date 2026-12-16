import { ExternalArrowSlide } from "../../../packages/site-header/lib/motion";
import { LineRevealAuto } from "./LineRevealAuto";
import { ScrollFadeIn } from "./ScrollFadeIn";
import { participationPaths } from "./participationPaths";
import { SUPPORTING_LINE, TITLE_BLOCK_GAP } from "./titleBlock";

const resources = [
  {
    title: "Explore Docs",
    description: "Technical documentation, references, and implementation details.",
    href: "https://docs.theinterfold.com/",
    icon: "/assets/paper-docs-9e6820db4c.svg",
  },
  {
    title: "Read essays",
    description: "Writing on confidential coordination and the architecture behind the network.",
    href: "https://blog.theinterfold.com/tag/confidential-coordination",
    icon: "/assets/paper-essays-25146ae565.svg",
  },
  {
    title: "Read the blog",
    description: "Updates, research notes, and ecosystem announcements.",
    href: "https://blog.theinterfold.com/",
    icon: "/assets/paper-blog-86873363b7.svg",
  },
];

const externalLink = { target: "_blank", rel: "noopener noreferrer" };

function SectionHeading({ network = false }: { network?: boolean }) {
  const width = network ? "text-[#d4f6da] text-center w-full md:w-[540px]" : "text-center w-full md:w-[597px]";
  const labelColor = network ? "text-[#d4f6da]/55" : "text-[#8a9c90]";
  const textColor = network ? "text-[#d4f6da]/55" : "text-[#687d71]";

  return (
    <div className="if-header">
      <div className={`content-stretch flex flex-col ${TITLE_BLOCK_GAP} items-center not-italic relative shrink-0 ${width} px-4 md:px-0`}>
        <ScrollFadeIn className="w-full">
          <p className={`font-['Office_Code_Pro:Medium',sans-serif] leading-[1.075] relative shrink-0 ${labelColor} text-[14px] tracking-[1.4px] uppercase w-full`}>
            {network ? "Participate" : "Explore"}
          </p>
        </ScrollFadeIn>
        <h2 className={`font-['ABC_Gramercy:Regular',sans-serif] leading-[0.95] relative shrink-0 ${network ? "" : "text-[#3a5e3c] "}text-[32px] tracking-[-0.96px] w-full`}>
          <LineRevealAuto delay={0.1} text={network ? "Help form the network." : "Go deeper."} />
        </h2>
        <ScrollFadeIn className="w-full flex justify-center" delay={0.2}>
          <p className={`${SUPPORTING_LINE} relative shrink-0 ${textColor} w-full md:w-[440px]`}>
            {network
              ? "Operate the network, build applications, or bring new use cases to Interfold."
              : "Explore how Interfold works, why confidential coordination matters, and what is live now."}
          </p>
        </ScrollFadeIn>
      </div>
    </div>
  );
}

function Arrow() {
  return <span aria-hidden="true" className="if-indicator">↗</span>;
}

export function HelpNetwork() {
  return (
    <section className="if-network" id="participate">
      <div className="if-frame">
        <SectionHeading network />
        <div className="if-paths">
          {participationPaths.map(({ title, href, body, cta }, index) => (
            <ScrollFadeIn key={href} className="if-option" delay={0.06 * (index + 1)}>
              <div className="if-link">
                <a className="if-role" href={href} {...(href.startsWith("https:") ? externalLink : {})}>
                  <div className="if-copy">
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </div>
                  <span className="if-action">{cta}<Arrow /></span>
                </a>
              </div>
            </ScrollFadeIn>
          ))}
        </div>
        <ScrollFadeIn className="if-network-cta" delay={0.2}>
          <div className="if-link">
            <a href="/participate" className="if-all">Explore all ways to participate</a>
          </div>
        </ScrollFadeIn>
      </div>
    </section>
  );
}

export function GoDeeper() {
  return (
    <section className="if-library" id="go-deeper">
      <div className="if-frame">
        <SectionHeading />
        <div className="if-shelf">
          {resources.map(({ title, href, description, icon }, index) => (
            <ScrollFadeIn key={href} className="if-item" delay={0.08 + index * 0.06}>
              <div className="if-link">
                <a className="if-edition group" href={href} {...externalLink}>
                  <span className="if-papers" aria-hidden="true">
                    {[0, 1, 2].map((sheet) => (
                      <img key={sheet} alt="" width={63} height={84} loading="lazy" decoding="async" draggable={false} src={icon} />
                    ))}
                  </span>
                  <div className="if-copy">
                    <h3>
                      <span className="if-title">
                        <span>{title}</span>
                        <ExternalArrowSlide className="site-nav-arrow" rowClassName="site-nav-arrow-row" />
                      </span>
                    </h3>
                    <p>{description}</p>
                  </div>
                </a>
              </div>
            </ScrollFadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
