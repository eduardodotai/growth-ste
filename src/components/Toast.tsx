import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, CircleAlert, Info } from 'lucide-react';
import { useStudy } from '@/store/study';

export function Toaster() {
  const toast = useStudy((s) => s.toast);
  const hide = useStudy((s) => s.hideToast);
  const undo = useStudy((s) => s.undo);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(hide, toast.undo ? 6000 : 3200);
    return () => clearTimeout(t);
  }, [toast, hide]);
  const Icon = toast?.tone === 'erro' ? CircleAlert : toast?.tone === 'info' ? Info : Check;
  return (
    <div className="pointer-events-none fixed inset-x-0 z-40 flex justify-center px-4" style={{ bottom: 'calc(96px + env(safe-area-inset-bottom))' }} aria-live="polite" role="status">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className="pointer-events-auto flex max-w-[440px] items-center gap-3 rounded-full py-2 pl-3 pr-2 text-[14.5px] font-medium text-white"
            style={{ background: '#17161B', boxShadow: 'var(--sombra-flutua)' }}
            initial={{ y: 24, opacity: 0, scale: 0.96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 16, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.35 }}
          >
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full" style={{ background: toast.tone === 'erro' ? '#5A2A1B' : 'rgb(200 188 244 / 0.22)', color: toast.tone === 'erro' ? '#F6B593' : '#D8CEFA' }}><Icon size={15} /></span>
            <span className="corpo min-w-0 py-1 leading-snug">{toast.text}</span>
            {toast.undo ? (
              <button type="button" onClick={() => { undo(); }} className="ml-1 min-h-9 shrink-0 rounded-full px-3.5 text-[14px] font-semibold" style={{ background: '#C8BCF4', color: '#17161B' }}>Desfazer</button>
            ) : <span className="w-2" />}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
