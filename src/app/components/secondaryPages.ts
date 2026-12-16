// The static renderer and the client await the same module. Keep primary
// navigation synchronous and never replace a usable page with a spinner.
export const secondaryPages = {} as {
  FoldAuctionPage: typeof import('./FoldAuctionPage').FoldAuctionPage;
  AuctionLegalPage: typeof import('./AuctionLegalPage').AuctionLegalPage;
  WebsiteLegalPage: typeof import('./WebsiteLegalPage').WebsiteLegalPage;
};

export function preparePage(path: string) {
  if (path === 'fold-auction' && !secondaryPages.FoldAuctionPage)
    return import('./FoldAuctionPage').then(m => { secondaryPages.FoldAuctionPage = m.FoldAuctionPage; });
  if (path === 'auction/legal' && !secondaryPages.AuctionLegalPage)
    return import('./AuctionLegalPage').then(m => { secondaryPages.AuctionLegalPage = m.AuctionLegalPage; });
  if ((path === 'privacy' || path === 'terms') && !secondaryPages.WebsiteLegalPage)
    return import('./WebsiteLegalPage').then(m => { secondaryPages.WebsiteLegalPage = m.WebsiteLegalPage; });
}
