import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { ResonanceProvider } from './context/ResonanceContext.tsx';
import { GlobalAudioProvider } from './context/GlobalAudioContext.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ResonanceProvider>
      <GlobalAudioProvider>
        <App />
      </GlobalAudioProvider>
    </ResonanceProvider>
  </StrictMode>,
);

// Register PWA service worker for offline resilience
if (typeof window !== "undefined" && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => {
        console.log("SukoonSpace ServiceWorker registered successfully:", reg.scope);
      })
      .catch((err) => {
        console.warn("SukoonSpace ServiceWorker registration note:", err);
      });
  });
}

