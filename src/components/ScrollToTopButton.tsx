import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { useSmoothScroll } from '../context/SmoothScrollContext';

export function ScrollToTopButton() {
  const { scrollY } = useScroll();
  const { scrollToTop } = useSmoothScroll();
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > 360;
    if (next !== visibleRef.current) {
      visibleRef.current = next;
      setVisible(next);
    }
  });

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={() => scrollToTop(false)}
          aria-label="Scroll back to top"
          initial={{ opacity: 0, y: 12, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.94 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="syn-glass fixed right-4 bottom-5 z-30 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-violet-500/30 text-slate-200 transition-colors hover:border-violet-400/70 hover:text-white cursor-pointer sm:right-6 sm:bottom-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
