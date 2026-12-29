import { useEffect, useId, useRef, useState } from 'react';
import { objectMarkup } from '../data/objects';
import { pile } from '../data/pile';
import { Pile as PileEngine } from '../lib/pile';
import styles from './Pile.module.css';

/**
 * The heap of round things on the home page. It needs three elements around it:
 * [data-pile-root], [data-pile-clear] and [data-pile-floor]. Pointing at a menu link
 * with [data-pile-hop="/path"] makes that app's object jump.
 */
export default function Pile() {
  const uid = useId().replace(/\W/g, '');
  const balls = useRef<(HTMLElement | null)[]>([]);
  const engine = useRef<PileEngine | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-pile-root]');
    const keepClear = document.querySelector<HTMLElement>('[data-pile-clear]');
    const floor = document.querySelector<HTMLElement>('[data-pile-floor]');
    if (!root || !keepClear || !floor) return;

    const running = new PileEngine({
      root,
      keepClear,
      floor,
      balls: pile.flatMap(({ size }, i) => {
        const el = balls.current[i];
        return el ? [{ el, size }] : [];
      }),
    });
    engine.current = running;
    setReady(true);

    const listeners = new AbortController();
    for (const link of document.querySelectorAll<HTMLElement>('[data-pile-hop]')) {
      const index = pile.findIndex(({ app }) => app?.path === link.dataset.pileHop);
      link.addEventListener('mouseenter', () => running.hop(index), { signal: listeners.signal });
    }

    return () => {
      listeners.abort();
      running.destroy();
      engine.current = null;
    };
  }, []);

  return pile.map(({ object, app }, i) => {
    const shared = {
      ref: (el: HTMLElement | null) => {
        balls.current[i] = el;
      },
      className: ready ? styles.ball : `${styles.ball} ${styles.waiting}`,
      draggable: false,
      onPointerDown: (e: React.PointerEvent) => engine.current?.grab(i, e),
    };
    const drawing = (
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        dangerouslySetInnerHTML={{ __html: objectMarkup(object, `${uid}${i}`) }}
      />
    );

    return app ? (
      <a
        key={i}
        {...shared}
        href={app.path}
        aria-label={app.name}
        title={app.name}
        onClick={(e) => {
          if (engine.current?.wasDragged) e.preventDefault();
        }}
      >
        {drawing}
      </a>
    ) : (
      <div key={i} {...shared} aria-hidden="true">
        {drawing}
      </div>
    );
  });
}
