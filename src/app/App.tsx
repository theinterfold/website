import { SiteFooter } from "../../packages/site-header/lib";
import { ResponsiveLayout } from "./components/ResponsiveLayout";

// Keep one newsletter frame alive across page changes and breakpoints.
// Moving an iframe to a new parent reloads the document and its observers.
export default function App({ initialPath }: { initialPath?: string }) {
  return (
    <>
      <ResponsiveLayout initialPath={initialPath} />
      <SiteFooter siteUrl="" />
    </>
  );
}
