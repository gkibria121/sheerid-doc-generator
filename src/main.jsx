import React from 'react';
import ReactDOM from 'react-dom/client';
import { HeroUIProvider } from '@heroui/react';
import App from './App';
import './index.css';

async function bootstrap() {
  if (typeof globalThis.Temporal === 'undefined') {
    const mod = await import('temporal-polyfill');
    globalThis.Temporal = mod.Temporal;
    if (mod.toTemporalInstant && !Date.prototype.toTemporalInstant) {
      Date.prototype.toTemporalInstant = mod.toTemporalInstant;
    }
  }

  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <HeroUIProvider>
        <main className="dark text-foreground bg-background min-h-screen">
          <App />
        </main>
      </HeroUIProvider>
    </React.StrictMode>
  );
}

bootstrap();
