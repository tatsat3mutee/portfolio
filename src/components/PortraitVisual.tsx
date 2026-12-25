import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

/** Living Portrait: a clip made with the tool itself. It loads and plays only while the card is on screen. */
export function PortraitVisual() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v || reduce) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.2 });
    io.observe(v);
    return () => io.disconnect();
  }, [reduce]);

  return (
    <div className="vis vis-portrait">
      <video ref={ref} src="/portrait/card.mp4" poster="/portrait/card.jpg" muted loop playsInline preload="none" aria-label="A portrait made of text characters that forms, blinks and moves in the wind" />
    </div>
  );
}
