import { useRef, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import {
  FRAME_ASPECT,
  FRAME_COUNT,
  GROUND,
  loadBikeFrames,
  paintBike,
} from '../lib/bikeFrames';
import { CAR_SEQUENCE, TRUCK_SEQUENCE } from '../lib/sequences';
import TurntableHero, { type TurntableHeroHandle } from './TurntableHero';
import LookupForm from './LookupForm';
import './MotorcycleHero.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const CHAPTERS = ['Record', 'Issue', 'Settle'];

/** Chapter copy fades up from below and out toward the top, so it reads as one continuous move. */
const enter = { autoAlpha: 0, y: 36, filter: 'blur(6px)' };
const shown = { autoAlpha: 1, y: 0, filter: 'blur(0px)' };
const leave = { autoAlpha: 0, y: -36, filter: 'blur(6px)' };

export default function MotorcycleHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const carRef = useRef<TurntableHeroHandle | null>(null);
  const truckRef = useRef<TurntableHeroHandle | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const canvas = canvasRef.current;
      if (!section || !canvas) return;

      const { frames, firstFrame } = loadBikeFrames();
      // Each vehicle makes one full turn in its own chapter. `overall` is the whole timeline.
      const state = { progress: 0, car: 0, truck: 0, overall: 0, swap: 0, swapTruck: 0 };
      const carEl = section.querySelector<HTMLElement>('.hero-car');
      const truckEl = section.querySelector<HTMLElement>('.hero-truck');
      let disposed = false;

      const angleEl = section.querySelector<HTMLElement>('[data-angle]');
      const indexEl = section.querySelector<HTMLElement>('[data-index]');
      const nameEl = section.querySelector<HTMLElement>('[data-name]');
      const ticks = section.querySelectorAll<HTMLElement>('[data-tick]');

      let lastChapter = -1;

      const render = () => {
        const cw = canvas.clientWidth;
        const ch = canvas.clientHeight;
        if (!cw || !ch) return;

        const compact = cw < 760;
        const width = compact
          ? Math.min(cw * 1.02, ch * 0.4 * FRAME_ASPECT)
          : Math.min(cw * 0.52, ch * 0.66 * FRAME_ASPECT, 860);
        const drawH = width / FRAME_ASPECT;

        // Stand the bike on the road strip: its contact shadow sits at the ground line.
        const ground = ch * (compact ? 0.86 : 0.855);
        const cy = (ground - drawH * GROUND + drawH / 2) / ch;

        // The car frames are 16:9 and the car fills about half of each. Its centre sits at
        // 0.48 of the frame and its wheels at 0.82 of the frame height.
        if (carEl) {
          const carW = compact
            ? cw * 1.3
            : Math.min(cw * 0.66, ch * 0.8 * (16 / 9), 1300);
          const carH = carW * (9 / 16);
          carEl.style.width = `${carW}px`;
          carEl.style.left = `${cw * (compact ? 0.5 : 0.69) - carW * 0.48}px`;
          // Wheels land between 0.77 and 0.86 of the frame height depending on the angle.
          // Line the average up with the bike's tyres, a little above the shared ground line.
          carEl.style.top = `${ch * (compact ? 0.82 : 0.795) - carH * 0.81}px`;
        }

        // The bus is the longest of the three, so it is sized from its own frames. The pivot it
        // turns on sits at 0.515 of the frame width, its tyres around 0.93 of the height.
        if (truckEl) {
          const aspect = TRUCK_SEQUENCE.frameWidth / TRUCK_SEQUENCE.frameHeight;
          const truckW = compact ? cw * 1.04 : Math.min(cw * 0.58, ch * 0.5 * aspect, 1100);
          truckEl.style.width = `${truckW}px`;
          truckEl.style.left = `${cw * (compact ? 0.5 : 0.71) - truckW * 0.515}px`;
          truckEl.style.top = `${ch * (compact ? 0.83 : 0.81) - (truckW / aspect) * 0.93}px`;
        }

        paintBike(canvas, frames, {
          cx: compact ? 0.5 : 0.69,
          cy,
          width,
          position: state.progress * (FRAME_COUNT - 1),
        });

        // Match and move: the vehicles share one ground line and travel as a single motion.
        // The outgoing one drives off left as the next arrives from the right, with a
        // little motion blur at the fastest point.
        const { swap, swapTruck } = state;
        const travel = cw * 0.85;
        const ease = (t: number) => {
          const c = Math.min(1, Math.max(0, t));
          return c * c * (3 - 2 * c);
        };
        // `arrive` and `leave` run from 0 to 1 as the vehicle comes in and goes out.
        const place = (el: HTMLElement, arrive: number, leave: number) => {
          const moving = leave > 0 ? leave : arrive < 1 ? arrive : 0;
          const blur = Math.sin(Math.PI * moving) * 8;
          el.style.opacity = String(ease((arrive - 0.3) / 0.5) * (1 - ease((leave - 0.2) / 0.5)));
          el.style.transform = `translateX(${(1 - arrive - leave) * travel}px)`;
          el.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none';
          el.style.visibility = arrive > 0 && leave < 1 ? 'visible' : 'hidden';
        };

        place(canvas, 1, swap);
        if (carEl) place(carEl, swap, swapTruck);
        if (truckEl) place(truckEl, swapTruck, 0);

        const chapter = state.overall < 0.29 ? 0 : state.overall < 0.64 ? 1 : 2;
        const turn = [state.progress, state.car, state.truck][chapter];
        if (angleEl) {
          angleEl.textContent = `${String(Math.round(turn * 360)).padStart(3, '0')}°`;
        }
        if (chapter !== lastChapter) {
          lastChapter = chapter;
          if (indexEl) indexEl.textContent = `0${chapter + 1}`;
          if (nameEl) nameEl.textContent = CHAPTERS[chapter];
          ticks.forEach((tick, i) => tick.toggleAttribute('data-on', i <= chapter));
        }
      };

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const chapters = gsap.utils.toArray<HTMLElement>('.hero-chapter', section);
        const [one, two, three] = chapters;

        // Chapter one is visible on load, the others wait for their moment.
        gsap.set([two, three], enter);

        const timeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '+=300%',
            pin: true,
            scrub: 0.3,
            anticipatePin: 1,
          },
        });

        // Each turn also repaints, so a vehicle and its frame never fall out of step.
        const showCar = () => {
          carRef.current?.setProgress(state.car);
          render();
        };
        const showTruck = () => {
          truckRef.current?.setProgress(state.truck);
          render();
        };

        timeline
          // Chapter 01: the bike makes its full turn.
          .to(state, { progress: 1, duration: 0.23, onUpdate: render }, 0)
          // Hand over, bike out and car in as one move.
          .to(state, { swap: 1, duration: 0.12, ease: 'power2.inOut', onUpdate: render }, 0.23)
          // Chapter 02: the car makes its full turn.
          .to(state, { car: 1, duration: 0.23, onUpdate: showCar }, 0.35)
          // Car out, bus in.
          .to(state, { swapTruck: 1, duration: 0.12, ease: 'power2.inOut', onUpdate: render }, 0.58)
          // Chapter 03: the bus makes its full turn.
          .to(state, { truck: 1, duration: 0.3, onUpdate: showTruck }, 0.7)
          .to(state, { overall: 1, duration: 1, onUpdate: render }, 0)
          .fromTo('.hero-ghost', { xPercent: 8 }, { xPercent: -8, duration: 1 }, 0)
          .fromTo('.hero-dashes', { xPercent: 0 }, { xPercent: -50, duration: 1 }, 0)
          .to(one, { ...leave, duration: 0.07 }, 0.18)
          .to(two, { ...shown, duration: 0.07 }, 0.29)
          .to(two, { ...leave, duration: 0.07 }, 0.54)
          .to(three, { ...shown, duration: 0.07 }, 0.65)
          .to('.hero-scroll', { autoAlpha: 0, duration: 0.05 }, 0.04);

        window.addEventListener('resize', render);
        return () => window.removeEventListener('resize', render);
      });

      mm.add('(prefers-reduced-motion: reduce)', () => {
        // No pinning or scrubbing: a still angle and the first chapter only.
        state.progress = 0.3;
        window.addEventListener('resize', render);
        return () => window.removeEventListener('resize', render);
      });

      firstFrame.then(() => {
        if (disposed) return;
        canvas.classList.add('is-ready');
        render();
      });

      // Frames keep streaming in behind the first one; repaint as the scrub catches up.
      const repaint = window.setInterval(render, 400);
      const stop = window.setTimeout(() => window.clearInterval(repaint), 8000);

      return () => {
        disposed = true;
        window.clearInterval(repaint);
        window.clearTimeout(stop);
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} className="hero" id="top">
      <div className="hero-ghost" aria-hidden="true">
        CHALLAN
      </div>

      <div className="hero-chapters">
        <div className="hero-chapter hero-chapter-one">
          <p className="hero-eyebrow mono hero-rise" style={{ '--i': 0 } as CSSProperties}>
            <span className="hero-eyebrow-dot" />
            Traffic violation &amp; challan management
          </p>
          <h1 className="hero-rise" style={{ '--i': 1 } as CSSProperties}>
            Every rule.
            <br />
            <em>On record.</em>
          </h1>
          <p className="hero-lede hero-rise" style={{ '--i': 2 } as CSSProperties}>
            Stopped on the road? Enter your vehicle number to see every paid
            and unpaid challan. No account needed.
          </p>
          <div className="hero-actions hero-rise" style={{ '--i': 3 } as CSSProperties}>
            <LookupForm />
          </div>
        </div>

        <div className="hero-chapter">
          <p className="hero-eyebrow mono">
            <span className="hero-eyebrow-dot" />
            02 · Issue
          </p>
          <h2>
            One stop,
            <br />
            one <em>challan.</em>
          </h2>
          <p className="hero-lede">
            The officer enters the vehicle number, the violation and the fine.
            The challan is filed under that number straight away.
          </p>
        </div>

        <div className="hero-chapter">
          <p className="hero-eyebrow mono">
            <span className="hero-eyebrow-dot" />
            03 · Settle
          </p>
          <h2>
            Follow it until
            <br />
            it&rsquo;s <em>cleared.</em>
          </h2>
          <p className="hero-lede">
            Pending and paid challans stay on the vehicle&rsquo;s record,
            with the amount due always in view.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-ink" to="/check">
              Check a vehicle <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </div>

      <div className="hero-road" aria-hidden="true">
        <div className="hero-dashes" />
      </div>

      <TurntableHero
        sequence={CAR_SEQUENCE}
        className="hero-car"
        scroll={false}
        controlRef={carRef}
        preloadDelay={1500}
        label="A car turning through a full rotation as you scroll"
      />

      <TurntableHero
        sequence={TRUCK_SEQUENCE}
        className="hero-truck"
        scroll={false}
        controlRef={truckRef}
        preloadDelay={2500}
        label="A bus turning through a full rotation as you scroll"
      />

      <canvas
        ref={canvasRef}
        className="hero-canvas"
        role="img"
        aria-label="A motorcycle turning through a full rotation as you scroll"
      />

      <div className="hero-hud on-ink">
        <div className="hero-scroll mono">
          <span className="hero-scroll-line" />
          Scroll
        </div>

        <div className="hero-counter mono" aria-live="off">
          <span data-index>01</span>
          <span className="hero-counter-of">/ 03</span>
          <span className="hero-counter-name" data-name>
            Record
          </span>
          <span className="hero-ticks" aria-hidden="true">
            <i data-tick data-on />
            <i data-tick />
            <i data-tick />
          </span>
        </div>

        <div className="hero-angle mono">
          Angle <span data-angle>000°</span>
        </div>
      </div>
    </section>
  );
}
