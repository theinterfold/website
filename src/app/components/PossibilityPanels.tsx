import { PanelRow } from "./PanelRow";
import market from "../../imports/Desktop/a80fa66d44b0ff61c570b989d6fb551d46380225.webp";
import voting from "../../imports/Desktop/2ed5559bf52ac38f0d906307f0ed5c48d52a224a.webp";
import intelligence from "../../imports/Desktop/5358f3e3b9a49f0d5d69994ddaa8f725c44612c4.webp";
import { PointArtwork } from "./PointArtwork";

const panels = [
  {
    kind: 0, poster: market, title: "Fairer market mechanisms",
    description: "Sealed-bid and batch auctions where bids remain private while outcomes remain verifiable.",
  },
  {
    kind: 1, poster: voting, title: "Stronger democratic systems",
    description: "Confidential ballots with verifiable tallying, receipt-free voting, and no trusted ballot operator.",
  },
  {
    kind: 2, poster: intelligence, title: "Collaborative Intelligence",
    description: "Multiple parties compute across sensitive data and produce shared results without revealing the underlying inputs.",
  },
] as const;

export function PossibilityPanels() {
  return (
    <PanelRow variant="possibilities" label="What becomes possible" titles={panels.map(panel => panel.title)}>
      {panels.map(panel => (
        <article key={panel.kind}>
          <h3>{panel.title}</h3>
          <p>{panel.description}</p>
          <div className="panel-print" aria-hidden="true">
            <PointArtwork kind={panel.kind} src={panel.poster} className="pointer-events-none" />
          </div>
        </article>
      ))}
    </PanelRow>
  );
}
