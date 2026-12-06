import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { MotionConfig } from 'motion/react';
import { registerSW } from 'virtual:pwa-register';
import '@/styles/app.css';
import { applyTheme, watchSystemTheme } from '@/lib/theme';
import App from './App';

applyTheme();
watchSystemTheme();

// Atualiza o app instalado sozinho quando sai versão nova
if ('serviceWorker' in navigator && !location.search.includes('semsw')) registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </MotionConfig>
  </StrictMode>,
);
