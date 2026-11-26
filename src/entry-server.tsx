// ---------------------------------------------------------------
//  Build-time rendering (requirement 12.11): every page is saved as
//  finished HTML, so it can be read even if the scripts don't load.
//  Used only by scripts/prerender.mjs, never in the browser.
// ---------------------------------------------------------------
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { ThemeProvider } from './theme/ThemeProvider';
import { applyContent } from './lib/content';

/** Copies the published content in first, then loads the app (its pages read the data when loaded). */
export async function setup(content: Record<string, unknown> | null) {
  if (content) applyContent(content);
  const { default: App, META } = await import('./App');
  return {
    META,
    render(url: string) {
      return renderToString(
        <StrictMode>
          <ThemeProvider>
            <StaticRouter location={url}>
              <App />
            </StaticRouter>
          </ThemeProvider>
        </StrictMode>,
      );
    },
  };
}
