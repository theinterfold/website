import { renderToString } from 'react-dom/server';
import App from './app/App';

import { preparePage } from './app/components/secondaryPages';

export async function render(path: string) {
  await preparePage(path.slice(1));
  return renderToString(<App initialPath={path.replace(/^\/+|\/+$/g, '')} />);
}
