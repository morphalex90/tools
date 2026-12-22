import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './sass/general.scss'
import App from './App.tsx'
import { BrowserRouter } from 'react-router-dom'

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Prerendered pages (see scripts/prerender.mjs) already contain the HTML: hydrate it.
// The app shell used for scan pages is empty: render from scratch.
if (root.hasChildNodes()) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
