import { useEffect, useRef, useState } from "react";
import auctionHero768Avif from "../../imports/Desktop/the-interfold-auction-hero-768.avif";
import auctionHero1440Avif from "../../imports/Desktop/the-interfold-auction-hero-1440.avif";
import auctionHero1672Avif from "../../imports/Desktop/the-interfold-auction-hero-1672.avif";
import auctionHero768Webp from "../../imports/Desktop/the-interfold-auction-hero-768.webp";
import auctionHero1440Webp from "../../imports/Desktop/the-interfold-auction-hero-1440.webp";
import auctionHero1672Webp from "../../imports/Desktop/the-interfold-auction-hero-1672.webp";

type HeroImageFormat = {
  media?: string;
  srcSet: string;
  type: string;
};

type HeroImagePreload = HeroImageFormat & {
  href: string;
};

type HeroImageSources = {
  src: string;
  srcSet: string;
  width: number;
  height: number;
  type?: string;
  formats?: HeroImageFormat[];
  preload?: HeroImagePreload;
};

export const homeHeroSources: HeroImageSources = {
  src: "/assets/first-1502-f5038a9a9c.webp",
  srcSet: "/assets/first-1502-f5038a9a9c.webp",
  width: 1400,
  height: 597,
  formats: [
    { media: "(max-width: 767px)", srcSet: "/assets/first-601-376a360ff6.webp", type: "image/webp" },
    { media: "(max-width: 1120px)", srcSet: "/assets/first-940-a9ef20bc18.webp", type: "image/webp" },
  ],
};

export const participateHeroSources: HeroImageSources = {
  src: "/assets/tips-1440-8753298ca0df.webp",
  srcSet: "/assets/tips-1440-8753298ca0df.webp 1440w, /assets/tips-1672-d26301d84f18.webp 1672w",
  width: 1672,
  height: 941,
  formats: [{ media: "(max-width: 600px)", srcSet: "/assets/tips-768-6d3281e82ef4.webp", type: "image/webp" }],
};

const auctionHeroAvifSrcSet = `${auctionHero768Avif} 768w, ${auctionHero1440Avif} 1440w, ${auctionHero1672Avif} 1672w`;
const auctionHeroWebpSrcSet = `${auctionHero768Webp} 768w, ${auctionHero1440Webp} 1440w, ${auctionHero1672Webp} 1672w`;

export const auctionHeroSources: HeroImageSources = {
  src: auctionHero1440Webp,
  srcSet: auctionHeroWebpSrcSet,
  width: 1672,
  height: 941,
  type: "image/webp",
  formats: [
    { srcSet: auctionHeroAvifSrcSet, type: "image/avif" },
    { srcSet: auctionHeroWebpSrcSet, type: "image/webp" },
  ],
  preload: {
    href: auctionHero1440Avif,
    srcSet: auctionHeroAvifSrcSet,
    type: "image/avif",
  },
};

export function preloadHeroImage(sources: HeroImageSources) {
  if (typeof document === "undefined") {
    return;
  }

  if (document.querySelector(`link[data-interfold-hero-preload="${sources.src}"]`)) {
    return;
  }

  const link = document.createElement("link");
  link.rel = "preload";
  link.as = "image";
  const selected = sources.formats?.find(format => format.media && window.matchMedia(format.media).matches);
  const preload = sources.preload ?? (selected ? { ...selected, href: selected.srcSet } : {
    href: sources.src,
    srcSet: sources.srcSet,
    type: sources.type ?? "image/webp",
  });

  link.href = preload.href;
  link.type = preload.type;
  link.setAttribute("data-interfold-hero-preload", sources.src);
  link.setAttribute("fetchpriority", "high");
  link.setAttribute("imagesrcset", preload.srcSet);
  link.setAttribute("imagesizes", "100vw");
  document.head.appendChild(link);
}

export function HeroImage({
  alt = "",
  className,
  fadeIn = true,
  pictureClassName = "contents",
  sources,
}: {
  alt?: string;
  className: string;
  fadeIn?: boolean;
  pictureClassName?: string;
  sources: HeroImageSources;
}) {
  const imageRef = useRef<HTMLImageElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const image = imageRef.current;
    setIsLoaded(false);

    if (image?.complete && image.naturalWidth > 0) {
      requestAnimationFrame(() => setIsLoaded(true));
    }
  }, [sources.src]);

  return (
    <picture className={pictureClassName}>
      {sources.formats?.map((format) => (
        <source key={format.media ?? format.type} media={format.media} sizes="100vw" srcSet={format.srcSet} type={format.type} />
      )) ?? (
        <source sizes="100vw" srcSet={sources.srcSet} type={sources.type ?? "image/webp"} />
      )}
      <img
        data-orb-poster={sources === homeHeroSources ? "" : undefined}
        alt={alt}
        className={`${className} ${fadeIn ? `transition-opacity duration-300 ease-out motion-reduce:transition-none ${isLoaded ? "opacity-100" : "opacity-0"}` : "opacity-100"}`}
        decoding="async"
        fetchPriority="high"
        height={sources.height}
        loading="eager"
        onLoad={(event) => {
          if (event.currentTarget.naturalWidth > 0) {
            setIsLoaded(true);
          }
        }}
        ref={imageRef}
        sizes="100vw"
        src={sources.src}
        srcSet={sources.srcSet}
        width={sources.width}
      />
    </picture>
  );
}
