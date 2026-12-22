import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Homepage from './pages/Homepage';
import About from './pages/About';
import Privacy from './pages/Privacy';
import NotFound from './pages/NotFound';

// The scan page is the heaviest (tabs, tables) and is never prerendered: load it on demand.
const Scan = lazy(() => import('./pages/Scan'));

function App() {
	return (
		<Routes>
			<Route path="/" element={<Homepage />} />
			<Route path="/about" element={<About />} />
			<Route path="/privacy" element={<Privacy />} />
			<Route path="/scan/:scan_uuid" element={<Suspense fallback={null}><Scan /></Suspense>} />
			<Route path="*" element={<NotFound />} />
		</Routes>
	);
}

export default App
