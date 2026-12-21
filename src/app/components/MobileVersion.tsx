import { HelpNetwork, GoDeeper } from "./ExploreSections";
import { HomeDrawing } from "./HomeDrawing";
import { type ReactNode } from "react";
import { NetworkStrip } from "./NetworkStrip";
import { BUTTON_SIZE, SUPPORTING_LINE, TITLE_BLOCK_GAP } from "./titleBlock";
import { useStartOnInView } from "./useStartOnInView";
// Importar as mesmas imagens e SVGs do desktop
import svgPaths from "../../imports/Desktop/svg-coxcrzwjvg";
import { PossibilityPanels } from "./PossibilityPanels";
import aragonLogo from "../../imports/Desktop/aragon-ant-logo-full.svg?no-inline";
import aztecLogo from "../../imports/Desktop/aztec-wordmark-dark.svg";
import boundlessLogo from "../../imports/Desktop/boundless-logo.svg";
import legionLogo from "../../imports/Desktop/legion-logo.svg";
import taikoLogo from "../../imports/Desktop/taiko-h-mono.svg";
import etmStackedLogo from "../../imports/Desktop/encrypt-mempool-stacked.svg";
import { AnimatedExecutionModelGraphic, ExecutionModelSteps } from "../../imports/Desktop/Desktop";
import { HeroImage, homeHeroSources } from "./HeroImage";
import { HoverArrowLink } from "./HoverArrowLink";
import { LineReveal } from "./LineReveal";
import { ScrollFadeIn } from "./ScrollFadeIn";

function MobilePartnerLogoFrame({
  children,
  href,
  name,
  visualScale = 1,
}: {
  children: ReactNode;
  href: string;
  name: string;
  visualScale?: number;
}) {
  return (
    <a
      aria-label={name}
      className="flex h-3.5 items-center justify-center sm:h-5"
      href={href}
      rel="noreferrer"
      target="_blank"
    >
      <span
        className="flex items-center justify-center"
        style={{ height: `${visualScale * 100}%` }}
      >
        {children}
      </span>
    </a>
  );
}

function MobilePartnerLogoAsset({ src, aspectRatio }: { src: string; aspectRatio: string }) {
  return (
    <span
      aria-hidden="true"
      className="block h-full shrink-0 bg-[#3A5E3C]"
      style={{
        aspectRatio,
        WebkitMaskImage: `url(${src})`,
        WebkitMaskPosition: "center",
        WebkitMaskRepeat: "no-repeat",
        WebkitMaskSize: "contain",
        maskImage: `url(${src})`,
        maskPosition: "center",
        maskRepeat: "no-repeat",
        maskSize: "contain",
      }}
    />
  );
}

function MobileExecutionModelGraphic() {
  return (
    <svg className="h-auto w-full" fill="none" preserveAspectRatio="xMidYMid meet" viewBox="0 0 819.892 256">
      <g clipPath="url(#mobile-execution-clip)" id="Layer_1">
        <g id="Group">
          <path d={svgPaths.p154fa380} fill="#82F5AD" />
          <path d={svgPaths.p3ec38f00} fill="#82F5AD" />
          <path d={svgPaths.p384c6a00} fill="#82F5AD" />
          <path d={svgPaths.p13a07d80} fill="#82F5AD" />
          <path d={svgPaths.p1b97f400} fill="#82F5AD" />
          <path d={svgPaths.p34011b80} fill="#82F5AD" />
          <path d={svgPaths.p8ed2f00} fill="#82F5AD" />
          <path d={svgPaths.p3983bd80} fill="#82F5AD" />
        </g>
        <path d={svgPaths.p123a9f60} stroke="url(#mobile-execution-paint0)" strokeMiterlimit="10" strokeWidth="2.18269" />
        <path d={svgPaths.p21624440} stroke="url(#mobile-execution-paint1)" strokeMiterlimit="10" strokeWidth="2.18269" />
        <path d={svgPaths.pe4db960} stroke="url(#mobile-execution-paint2)" strokeMiterlimit="10" strokeWidth="2.18269" />
        <path d={svgPaths.p510e600} stroke="url(#mobile-execution-paint3)" strokeMiterlimit="10" strokeWidth="2.18269" />
        <path d={svgPaths.p2e229900} stroke="url(#mobile-execution-paint4)" strokeMiterlimit="10" strokeWidth="2.18269" />
        <path d={svgPaths.pc115780} stroke="url(#mobile-execution-paint5)" strokeMiterlimit="10" strokeWidth="2.18269" />
        <path d={svgPaths.p3bf3d180} stroke="url(#mobile-execution-paint6)" strokeMiterlimit="10" strokeWidth="2.18269" />
        <path d={svgPaths.p3f53d2c0} stroke="url(#mobile-execution-paint7)" strokeMiterlimit="10" strokeWidth="2.18269" />
        <path d={svgPaths.p21bd2000} stroke="url(#mobile-execution-paint8)" strokeMiterlimit="10" strokeWidth="2.18269" />
        <path d={svgPaths.p313dfde0} stroke="url(#mobile-execution-paint9)" strokeMiterlimit="10" strokeWidth="2.18269" />
        <path d="M711.769 127.996H778.918" stroke="url(#mobile-execution-paint10)" strokeMiterlimit="10" strokeWidth="2.18269" />
        <path d={svgPaths.p12f7bbf0} fill="#82F5AD" />
        <path d={svgPaths.p5f6cf80} stroke="#252525" strokeMiterlimit="10" strokeWidth="2.18269" />
        <path d={svgPaths.p2a2f8580} stroke="#252525" strokeMiterlimit="10" strokeWidth="2.18269" />
        <path d={svgPaths.p21910e80} stroke="#252525" strokeMiterlimit="10" strokeWidth="2.18269" />
        <path d={svgPaths.p39d77040} stroke="#252525" strokeMiterlimit="10" strokeWidth="2.18269" />
        <path d={svgPaths.p1e4e5a40} stroke="#252525" strokeMiterlimit="10" strokeWidth="2.18269" />
        <path d={svgPaths.pf569a00} stroke="#252525" strokeMiterlimit="10" strokeWidth="2.18269" />
        <path d={svgPaths.p35357400} stroke="#252525" strokeMiterlimit="10" strokeWidth="2.18269" />
        <path d={svgPaths.pd678600} stroke="#252525" strokeMiterlimit="10" strokeWidth="2.18269" />
        <g>
          <path d={svgPaths.p3380c5c0} fill="#82F5AD" />
          <path d={svgPaths.pe920280} fill="#82F5AD" />
          <path d={svgPaths.p3280f7f0} fill="#82F5AD" />
          <path d={svgPaths.p3216000} fill="#82F5AD" />
          <path d={svgPaths.p273e9000} fill="#82F5AD" />
          <path d={svgPaths.p150b080} fill="#82F5AD" />
          <path d={svgPaths.p2a0b8e20} fill="#82F5AD" />
          <path d={svgPaths.p288df0c0} fill="#82F5AD" />
          <path d={svgPaths.p23cba280} fill="#82F5AD" />
          <path d={svgPaths.pec12580} fill="#82F5AD" />
          <path d={svgPaths.p18023200} fill="#82F5AD" />
          <path d={svgPaths.p327059b0} fill="#82F5AD" />
          <path d={svgPaths.p3acfbc80} fill="#82F5AD" />
          <path d={svgPaths.p3ec56c80} fill="#82F5AD" />
          <path d={svgPaths.p250e9e00} fill="#82F5AD" />
          <path d={svgPaths.p1be45100} fill="#82F5AD" />
          <path d={svgPaths.p1decb600} fill="#82F5AD" />
        </g>
        <path d="M476.758 208.821V114.505" stroke="#252525" strokeMiterlimit="10" strokeWidth="2.18269" />
      </g>
      <defs>
        <linearGradient gradientUnits="userSpaceOnUse" id="mobile-execution-paint0" x1="332.379" x2="332.379" y1="6.73522" y2="114.525">
          <stop offset="0.509615" stopColor="#231F20" />
          <stop offset="0.735577" stopColor="#00FF88" />
        </linearGradient>
        <linearGradient gradientUnits="userSpaceOnUse" id="mobile-execution-paint1" x1="285.386" x2="285.386" y1="87.5685" y2="127.99">
          <stop offset="0.509615" stopColor="#231F20" />
          <stop offset="0.735577" stopColor="#00FF88" />
        </linearGradient>
        <linearGradient gradientUnits="userSpaceOnUse" id="mobile-execution-paint2" x1="365.955" x2="365.955" y1="101.06" y2="141.481">
          <stop offset="0.509615" stopColor="#231F20" />
          <stop offset="0.735577" stopColor="#00FF88" />
        </linearGradient>
        <linearGradient gradientUnits="userSpaceOnUse" id="mobile-execution-paint3" x1="312.242" x2="312.242" y1="114.505" y2="154.927">
          <stop offset="0.509615" stopColor="#231F20" />
          <stop offset="0.735577" stopColor="#00FF88" />
        </linearGradient>
        <linearGradient gradientUnits="userSpaceOnUse" id="mobile-execution-paint4" x1="292.094" x2="292.094" y1="127.996" y2="168.418">
          <stop offset="0.509615" stopColor="#231F20" />
          <stop offset="0.735577" stopColor="#00FF88" />
        </linearGradient>
        <linearGradient gradientUnits="userSpaceOnUse" id="mobile-execution-paint5" x1="329.025" x2="329.025" y1="141.487" y2="181.909">
          <stop offset="0.509615" stopColor="#231F20" />
          <stop offset="0.735577" stopColor="#00FF88" />
        </linearGradient>
        <linearGradient gradientUnits="userSpaceOnUse" id="mobile-execution-paint6" x1="245.101" x2="245.101" y1="154.933" y2="249.249">
          <stop offset="0.509615" stopColor="#231F20" />
          <stop offset="0.735577" stopColor="#00FF88" />
        </linearGradient>
        <linearGradient gradientUnits="userSpaceOnUse" id="mobile-execution-paint7" x1="345.818" x2="345.818" y1="168.424" y2="208.845">
          <stop offset="0.509615" stopColor="#231F20" />
          <stop offset="0.735577" stopColor="#00FF88" />
        </linearGradient>
        <linearGradient gradientUnits="userSpaceOnUse" id="mobile-execution-paint8" x1="587.554" x2="587.554" y1="114.505" y2="154.927">
          <stop offset="0.509615" stopColor="#231F20" />
          <stop offset="0.735577" stopColor="#00FF88" />
        </linearGradient>
        <linearGradient gradientUnits="userSpaceOnUse" id="mobile-execution-paint9" x1="594.269" x2="594.269" y1="127.996" y2="168.418">
          <stop offset="0.509615" stopColor="#231F20" />
          <stop offset="0.735577" stopColor="#00FF88" />
        </linearGradient>
        <linearGradient gradientUnits="userSpaceOnUse" id="mobile-execution-paint10" x1="745.344" x2="745.344" y1="127.996" y2="128.996">
          <stop offset="0.509615" stopColor="#231F20" />
          <stop offset="0.735577" stopColor="#00FF88" />
        </linearGradient>
        <clipPath id="mobile-execution-clip">
          <rect fill="white" height="256" width="819.892" />
        </clipPath>
      </defs>
    </svg>
  );
}

const mobileLogos = [
  { href: "https://www.aragon.org/", name: "Aragon", visualScale: 0.86, content: <MobilePartnerLogoAsset aspectRatio="2500 / 621" src={aragonLogo} /> },
  { href: "https://taiko.xyz/", name: "Taiko", visualScale: 0.9, content: <MobilePartnerLogoAsset aspectRatio="830 / 228" src={taikoLogo} /> },
  { href: "https://aztec.network/", name: "Aztec", visualScale: 0.78, content: <MobilePartnerLogoAsset aspectRatio="1170 / 300" src={aztecLogo} /> },
  {
    href: "https://www.metalex.tech/", name: "MetaLex", visualScale: 1.06, content: (
      <svg className="h-full w-auto shrink-0" fill="none" viewBox="235 41 70 35">
        <path d={svgPaths.p67816f0} fill="#3A5E3C" />
        <path d={svgPaths.p1c53af00} fill="#3A5E3C" />
        <path d={svgPaths.p3ba98800} fill="#3A5E3C" />
      </svg>
    )
  },
  { href: "https://legion.cc/", name: "Legion", visualScale: 0.58, content: <MobilePartnerLogoAsset aspectRatio="1154 / 170" src={legionLogo} /> },
  {
    href: "https://getsession.org", name: "Session", visualScale: 0.76, content: (
      <svg className="h-full w-auto shrink-0" fill="none" viewBox="738 41 164 35">
        <path d={svgPaths.p1ebc7480} fill="#3A5E3C" />
        <path d={svgPaths.p59a0800} fill="#3A5E3C" />
      </svg>
    )
  },
  { href: "https://boundless.xyz/", name: "Boundless", visualScale: 0.54, content: <MobilePartnerLogoAsset aspectRatio="901 / 114" src={boundlessLogo} /> },
  { href: "https://www.encryptedmempool.org/", name: "Encrypt the Mempool", visualScale: 0.9, content: <MobilePartnerLogoAsset aspectRatio="791 / 219" src={etmStackedLogo} /> },
];

export function MobileVersion() {
  const logoMarquee = useStartOnInView();

  return (
    <div className="interfold-page-transition if-home min-h-screen w-full overflow-x-clip bg-white">

      {/* Hero Section. The image, the strip and the copy are siblings of the page
          root rather than one wrapped block: a sticky element can only travel
          inside its own parent, so wrapping these three together would let the
          strip stick just until the hero scrolled past, and no further. */}
      <div className="interfold-hero-transition relative h-64 w-full overflow-hidden bg-[#d9fce8]">
        <HeroImage
          className="interfold-home-hero-image h-full w-full object-cover object-top mix-blend-darken"
          fadeIn={false}
          pictureClassName="block h-full w-full"
          sources={homeHeroSources}
        />
        <HomeDrawing />
      </div>
      {/* 60px is the mobile bar's height. */}
      <NetworkStrip className="sticky top-[60px] z-40" />
      <div className="flex flex-col bg-[#d9fce8]">
        <div className={`mx-auto flex max-w-md flex-col items-center ${TITLE_BLOCK_GAP} text-center px-[24px] py-[64px]`}>
          <h1 className="max-w-[320px] font-['ABC_Gramercy:Regular',sans-serif] text-[36px] leading-[0.95] tracking-[-1.08px] capitalize text-[#3a5e3c]">
            <LineReveal lineClassName="leading-[0.95]" lines={["Private Inputs.", "Collective Outcomes."]} />
          </h1>
          <ScrollFadeIn className="flex w-full justify-center" delay={0.25}>
            <p className={`max-w-[320px] ${SUPPORTING_LINE} text-[#687d71]`}>
              Interfold lets competing companies or complete strangers compute together on sensitive data: private inputs, verifiable outputs, no trusted hardware.
            </p>
          </ScrollFadeIn>

          <ScrollFadeIn className="w-full" delay={0.3}>
          <div className="mx-auto mt-8 flex w-[min(100%-96px,540px)] flex-col gap-3">
            <div className="w-full">
              <HoverArrowLink
                className={`flex w-full items-center justify-center ${BUTTON_SIZE} bg-[rgba(193,217,191,0.8)] px-6 transition-colors hover:bg-[#3a5e3c]`}
                href="https://docs.theinterfold.com/getting-started"
                textClassName="font-['ABC_Gramercy:Regular',sans-serif] text-[14px] leading-[1.075] text-[#3a5e3c] transition-colors group-hover:text-[#82f5ad]"
              >
                Build on Interfold
              </HoverArrowLink>
            </div>
            <div className="w-full">
              <HoverArrowLink
                className={`flex w-full items-center justify-center ${BUTTON_SIZE} bg-[#82f5ad] px-6 transition-colors hover:bg-[#3a5e3c]`}
                href="https://dashboard.theinterfold.com/#operator"
                textClassName="font-['ABC_Gramercy:Regular',sans-serif] text-[14px] leading-[1.075] text-[#3a5e3c] transition-colors group-hover:text-[#82f5ad]"
              >
                Run a ciphernode
              </HoverArrowLink>
            </div>
          </div>
          </ScrollFadeIn>
        </div>
      </div>

      {/* Logos Section */}
      <ScrollFadeIn className="bg-[rgba(193,217,191,0.8)] py-8">
        <div ref={logoMarquee.ref} className={`interfold-logo-marquee w-full${logoMarquee.started ? " interfold-logo-marquee--running" : ""}`}>
          <div className="interfold-logo-marquee__track">
            {["a", "b"].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center gap-x-6 pr-6" aria-hidden={copy === "b"}>
                {mobileLogos.map((logo, i) => (
                  <MobilePartnerLogoFrame key={`${copy}-${i}`} href={logo.href} name={logo.name} visualScale={logo.visualScale}>
                    {logo.content}
                  </MobilePartnerLogoFrame>
                ))}
              </div>
            ))}
          </div>
        </div>
      </ScrollFadeIn>

      {/* Execution Model Section */}
      <ScrollFadeIn className="flex flex-col items-center bg-white px-6 py-16">
        <div className="mx-auto mb-12 w-full max-w-[320px] text-center">
          <p className="font-['Office_Code_Pro:Medium',sans-serif] mb-3 text-[12px] leading-[1.2] tracking-[1.2px] uppercase text-[#8a9c90] opacity-80">
            A new execution Model
          </p>
          <h2 className="font-['ABC_Gramercy:Regular',sans-serif] text-[24px] leading-[1.1] tracking-[-0.72px] text-[#3a5e3c]">
            The Interfold brings confidential coordination to digital systems.</h2>
            <p className={`mt-3 text-[#687d71] ${SUPPORTING_LINE}`}>
              Multiple parties compute over encrypted inputs and produce shared, verifiable outcomes.
            </p>
        </div>

        <div className="mb-12 w-full max-w-md">
          <AnimatedExecutionModelGraphic />
        </div>

        <ExecutionModelSteps />

        <div className="mx-auto mt-10 w-full max-w-md">
          <HoverArrowLink
            className={`flex w-full items-center justify-center ${BUTTON_SIZE} bg-[rgba(193,217,191,0.8)] px-6 transition-colors hover:bg-[#3a5e3c]`}
            href="https://blog.theinterfold.com/how-interfold-works/"
            textClassName="font-['ABC_Gramercy:Regular',sans-serif] text-[14px] leading-[1.075] text-[#3a5e3c] transition-colors group-hover:text-[#82f5ad]"
          >
            How Interfold Works
          </HoverArrowLink>
        </div>
      </ScrollFadeIn>

      {/* What Becomes Possible Section */}
      <div className="bg-[#d9fce8] py-16 pb-24">
        <ScrollFadeIn className="mx-auto mb-12 w-[calc(100%_-_48px)] max-w-[320px] text-center">
          <p className="font-['Office_Code_Pro:Medium',sans-serif] mb-3 text-[12px] leading-[1.2] tracking-[1.2px] uppercase text-[#8a9c90]">
            What Becomes Possible
          </p>
          <h2 className="font-['ABC_Gramercy:Regular',sans-serif] text-[24px] leading-[1.1] tracking-[-0.72px] text-[#3a5e3c]">
            New forms of coordination become possible.</h2>
            <p className={`mt-3 text-[#687d71] ${SUPPORTING_LINE}`}>
              When shared outcomes no longer require exposing private inputs or trusting a single operator.
            </p>
        </ScrollFadeIn>
        <ScrollFadeIn className="panels-reveal">
          <PossibilityPanels />
        </ScrollFadeIn>
      </div>

      <HelpNetwork />
      <GoDeeper />
    </div>
  );
}
