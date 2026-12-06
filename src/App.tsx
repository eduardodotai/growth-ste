import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { useStudy } from '@/store/study';
import { SideNav, TabBar } from '@/components/Nav';
import { Toaster } from '@/components/Toast';
import { Wordmark } from '@/components/ui';
import Hoje from '@/screens/Hoje';

const Plano = lazy(() => import('@/screens/Plano'));
const Leituras = lazy(() => import('@/screens/Leituras'));
const Progresso = lazy(() => import('@/screens/Progresso'));
const Ajustes = lazy(() => import('@/screens/Ajustes'));
const NaoAchei = lazy(() => import('@/screens/NaoAchei'));
const Entrar = lazy(() => import('@/screens/Entrar'));
const BoasVindas = lazy(() => import('@/screens/BoasVindas'));
const NovaSenha = lazy(() => import('@/screens/NovaSenha'));

export default function App() {
  const phase = useStudy((s) => s.phase);
  const boot = useStudy((s) => s.boot);

  useEffect(() => { void boot(); }, [boot]);

  // Ao voltar para o app: confere se virou o dia e busca o que mudou em outro aparelho
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) return;
      const st = useStudy.getState();
      st.refreshToday();
      if (st.phase === 'ready') void st.pull();
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('online', onVis);
    const t = setInterval(() => useStudy.getState().refreshToday(), 60_000);
    return () => { document.removeEventListener('visibilitychange', onVis); window.removeEventListener('online', onVis); clearInterval(t); };
  }, []);

  if (phase === 'boot') return <Splash />;
  return (
    <Suspense fallback={<Splash />}>
      {phase === 'auth' && <Entrar />}
      {phase === 'nova-senha' && <NovaSenha />}
      {phase === 'onboarding' && <BoasVindas />}
      {phase === 'ready' && <Shell />}
      <Toaster />
    </Suspense>
  );
}

function Shell() {
  const location = useLocation();
  useEffect(() => { window.scrollTo({ top: 0 }); }, [location.pathname]);
  return (
    <div className="flex min-h-dvh gap-4 px-4 pt-[max(12px,env(safe-area-inset-top))] md:p-4">
      <SideNav />
      <main id="conteudo" className="min-w-0 flex-1 overflow-x-clip pb-[calc(112px+env(safe-area-inset-bottom))] md:px-4 md:pb-10 md:pt-2">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.32 }}
          >
            <Suspense fallback={<Carregando />}>
              <Routes location={location}>
                <Route path="/" element={<Hoje />} />
                <Route path="/plano" element={<Plano />} />
                <Route path="/leituras" element={<Leituras />} />
                <Route path="/progresso" element={<Progresso />} />
                <Route path="/ajustes" element={<Ajustes />} />
                <Route path="*" element={<NaoAchei />} />
              </Routes>
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>
      <TabBar />
    </div>
  );
}

function Carregando() {
  return (
    <div className="mx-auto grid max-w-[1180px] gap-4 pt-4" aria-busy="true" aria-label="Carregando">
      <div className="esqueleto h-12 w-2/3" />
      <div className="esqueleto h-[74px]" />
      <div className="esqueleto h-[340px] rounded-[28px]" />
    </div>
  );
}

export function Splash() {
  return (
    <div className="grid min-h-dvh place-items-center" aria-busy="true" aria-label="Abrindo o Maná">
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', bounce: 0, duration: 0.6 }}>
        <Wordmark className="text-[44px]" />
      </motion.div>
    </div>
  );
}
