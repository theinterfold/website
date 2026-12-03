import { useEffect, useRef } from "react";
import type { SiteFooterProps, SiteFooterLinkGroup } from "./types";
import { GhostSignupForm } from "./signup";
import { mountFooterMotion } from "./footerMotion";
import { FooterWordmark } from "./footerWordmark";

function LinkGroup({ group }: { group: SiteFooterLinkGroup }) {
  return (
    <div className="site-footer-group">
      <p className="site-footer-label">{group.title}</p>
      <div className="site-footer-links">
        {group.links.map(link => (
          <a key={link.href} href={link.href} target={link.target} rel={link.target === "_blank" ? "noopener noreferrer" : undefined}>{link.label}</a>
        ))}
      </div>
    </div>
  );
}

export function SiteFooter({
  siteUrl = "https://theinterfold.com",
  background = "#d9fce8",
  linkGroups,
  productGroup,
  showUpdates = true,
  description,
  copyright = "All Rights Reserved © 2026",
  copyrightPosition = "above",
  aside,
}: SiteFooterProps) {
  const origin = siteUrl.replace(/\/$/, "");
  const groups = linkGroups ?? [
    { title: "The Interfold", links: [
      { label: "Main site", href: origin + "/" },
      { label: "Governance", href: "https://governance.theinterfold.com/" },
      { label: "Dashboard", href: "https://dashboard.theinterfold.com/" },
    ] },
    { title: "Resources", links: [
      { label: "Documentation", href: "https://docs.theinterfold.com/" },
      { label: "GitHub", href: "https://github.com/theinterfold/interfold" },
      { label: "Blog", href: "https://blog.theinterfold.com/" },
    ] },
  ];
  const directoryGroups = [
    ...groups,
    { title: "Legal", links: [
      { label: "Privacy", href: origin + "/privacy" },
      { label: "Terms & Conditions", href: origin + "/terms" },
    ] },
    { title: "Community", links: [
      { label: "Telegram", href: "https://t.me/enclave_e3" },
      { label: "X", href: "https://x.com/theinterfold" },
    ] },
  ];
  const product = productGroup ? <LinkGroup group={productGroup} /> : aside ?? (showUpdates && <GhostSignupForm label="Newsletter" />);

  const footerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (footerRef.current) return mountFooterMotion(footerRef.current);
  }, []);

  const rights = (
    <div className="footer-a__copyright">
      {description && <p className="site-footer-label footer-a__description">{description}</p>}
      <p className="site-footer-label">{copyright}</p>
    </div>
  );
  return (
    <footer ref={footerRef} id="site-footer" className="site-footer footer-a" data-copyright={copyrightPosition} style={{ backgroundColor: background }}>
      <div className="footer-a__frame">
        <div className="footer-a__top">
          {directoryGroups.map(group => <LinkGroup key={group.title} group={group} />)}
          {product && <div className="footer-a__aside">{product}</div>}
        </div>
        {copyrightPosition === "above" && rights}
        <div className="footer-a__brand"><FooterWordmark /></div>
        {copyrightPosition === "below" && rights}
      </div>
    </footer>
  );
}
