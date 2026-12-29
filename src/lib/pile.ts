/** A heap of round things: they fall, stack up and can be picked up and thrown. */

export interface PileBall {
  el: HTMLElement;
  /** Size relative to the others. The pile scales everything to fit the screen. */
  size: number;
}

interface Body {
  el: HTMLElement;
  size: number;
  r: number;
  mass: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
}

interface Point {
  x: number;
  y: number;
}

export interface PileOptions {
  /** The box the pile lives in. */
  root: HTMLElement;
  /** Text the pile must not settle on top of. */
  keepClear: HTMLElement;
  /** Sits along the bottom of the box. The pile rests on it. */
  floor: HTMLElement;
  balls: PileBall[];
}

export class Pile {
  private readonly root: HTMLElement;
  private readonly keepClear: HTMLElement;
  private readonly floorEl: HTMLElement;
  private readonly bodies: Body[];
  private readonly stillness = matchMedia('(prefers-reduced-motion: reduce)');
  private readonly resize: ResizeObserver;
  private readonly abort = new AbortController();
  private held: { body: Body; x: number; y: number; dx: number; dy: number; from: Point } | null = null;
  private dragged = false;
  private frame = 0;
  private w = 0;
  private h = 0;
  private floor = 0;
  private clearBottom = 0;
  private clearRight = 0;

  constructor({ root, keepClear, floor, balls }: PileOptions) {
    this.root = root;
    this.keepClear = keepClear;
    this.floorEl = floor;
    this.bodies = balls.map(({ el, size }) => ({ el, size, r: 0, mass: 0, x: 0, y: 0, vx: 0, vy: 0, angle: 0 }));

    // Draw the settled pile first, so the page is complete even if the animation never runs.
    if (this.drop()) {
      this.settle();
      if (!this.stillness.matches) {
        this.frame = requestAnimationFrame(() => {
          this.drop();
          this.wake();
        });
      }
    }

    this.resize = new ResizeObserver(() => {
      const changed = root.clientWidth !== this.w || root.clientHeight !== this.h;
      if (changed && this.drop()) {
        cancelAnimationFrame(this.frame);
        this.settle();
      }
    });
    this.resize.observe(root);
    void document.fonts.ready.then(() => this.measure());

    const { signal } = this.abort;
    const release = () => {
      this.held = null;
    };
    addEventListener('pointermove', (e) => this.move(e), { signal });
    addEventListener('pointerup', release, { signal });
    addEventListener('pointercancel', release, { signal });
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.resize.disconnect();
    this.abort.abort();
  }

  grab(index: number, e: { clientX: number; clientY: number }) {
    const body = this.bodies[index];
    if (!body) return;
    const from = this.toLocal(e);
    this.dragged = false;
    this.held = { body, x: body.x, y: body.y, dx: body.x - from.x, dy: body.y - from.y, from };
    if (!this.stillness.matches) this.wake();
  }

  /** True if the last press moved the ball, so the click that follows shouldn't open its link. */
  get wasDragged() {
    return this.dragged;
  }

  hop(index: number) {
    const body = this.bodies[index];
    if (!body || this.stillness.matches) return;
    body.vy = -15;
    body.vx = index % 2 ? 2 : -2;
    this.wake();
  }

  private move(e: PointerEvent) {
    const { held } = this;
    if (!held) return;
    const p = this.toLocal(e);
    if (Math.hypot(p.x - held.from.x, p.y - held.from.y) > 6) this.dragged = true;
    held.x = p.x + held.dx;
    held.y = p.y + held.dy;
    if (this.stillness.matches) {
      this.step();
      this.draw();
    }
  }

  private toLocal(e: { clientX: number; clientY: number }): Point {
    const box = this.root.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  }

  private measure() {
    const box = this.root.getBoundingClientRect();
    const text = this.keepClear.getBoundingClientRect();
    this.clearBottom = text.bottom - box.top + 14;
    this.clearRight = text.right - box.left;
    this.floor = this.floorEl.getBoundingClientRect().top - box.top;
  }

  /** Size everything to the screen and line it up above, ready to fall. False if there's no room yet. */
  private drop(): boolean {
    const w = this.root.clientWidth;
    const h = this.root.clientHeight;
    if (w < 100 || h < 200) return false;
    this.w = w;
    this.h = h;
    this.measure();

    const area = this.bodies.reduce((sum, b) => sum + b.size * b.size * 0.785, 0);
    const scale = Math.min(1.25, Math.sqrt((w * h * 0.25 * 0.8) / area));
    this.bodies.forEach((b, i) => {
      b.r = (b.size * scale) / 2;
      b.mass = b.r * b.r;
      b.el.style.width = b.el.style.height = `${b.r * 2}px`;
      b.x = b.r + ((i * 0.381966) % 1) * (w - 2 * b.r);
      b.y = -b.r - i * h * 0.11;
      b.vx = (((i * 7) % 5) - 2) * 0.6;
      b.vy = 0;
      b.angle = ((i * 47) % 50) - 25;
    });
    return true;
  }

  /** Move everything on by one frame. Returns how fast the liveliest ball is going. */
  private step(): number {
    const { bodies, held } = this;

    for (const b of bodies) {
      if (held?.body === b) {
        b.vx = (held.x - b.x) * 0.35;
        b.vy = (held.y - b.y) * 0.35;
      } else {
        b.vy += 0.75;
        b.vx *= 0.992;
      }
      b.x += b.vx;
      b.y += b.vy;
    }

    for (let pass = 0; pass < 6; pass++) {
      bodies.forEach((p, i) => {
        for (const q of bodies.slice(i + 1)) this.collide(p, q);
      });
      for (const b of bodies) this.contain(b);
    }

    // anything that lands on the text slides off it
    for (const b of bodies) {
      const onText = b.y > this.clearBottom && b.y - b.r < this.clearBottom && b.x - b.r < this.clearRight;
      if (onText && held?.body !== b) {
        b.vx += 0.9;
        b.x += 0.6;
      }
    }

    let fastest = 0;
    for (const b of bodies) {
      b.angle += (b.vx / b.r) * 57.3;
      fastest = Math.max(fastest, Math.abs(b.vx) + Math.abs(b.vy));
    }
    return fastest;
  }

  private collide(p: Body, q: Body) {
    let dx = q.x - p.x;
    let dy = q.y - p.y;
    const distance = Math.hypot(dx, dy) || 0.01;
    const overlap = p.r + q.r - distance;
    if (overlap <= 0) return;
    dx /= distance;
    dy /= distance;
    const total = p.mass + q.mass;
    p.x -= (dx * overlap * q.mass) / total;
    p.y -= (dy * overlap * q.mass) / total;
    q.x += (dx * overlap * p.mass) / total;
    q.y += (dy * overlap * p.mass) / total;

    const closing = (q.vx - p.vx) * dx + (q.vy - p.vy) * dy;
    if (closing >= 0) return;
    const impulse = (-(closing < -2 ? 1.22 : 1) * closing) / total;
    p.vx -= dx * impulse * q.mass;
    p.vy -= dy * impulse * q.mass;
    q.vx += dx * impulse * p.mass;
    q.vy += dy * impulse * p.mass;
  }

  private contain(b: Body) {
    if (b.x < b.r) {
      b.x = b.r;
      b.vx = Math.abs(b.vx) * 0.4;
    }
    if (b.x > this.w - b.r) {
      b.x = this.w - b.r;
      b.vx = -Math.abs(b.vx) * 0.4;
    }
    if (b.y > this.floor - b.r) {
      b.y = this.floor - b.r;
      if (b.vy > 0) b.vy = b.vy > 2.5 ? -b.vy * 0.28 : 0;
      b.vx *= 0.985;
    }
  }

  private draw() {
    for (const b of this.bodies) {
      b.el.style.transform = `translate(${(b.x - b.r).toFixed(1)}px, ${(b.y - b.r).toFixed(1)}px) rotate(${b.angle.toFixed(1)}deg)`;
    }
  }

  private settle() {
    for (let i = 0; i < 900; i++) this.step();
    this.draw();
  }

  /** Animate until everything has been still for a while, then stop. */
  private wake() {
    cancelAnimationFrame(this.frame);
    let calm = 0;
    let last = 0;
    const tick = (now: number) => {
      if (now - last > 13) {
        last = now;
        calm = this.step() < 1 ? calm + 1 : 0;
        this.draw();
      }
      if (calm < 50 || this.held) this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }
}
