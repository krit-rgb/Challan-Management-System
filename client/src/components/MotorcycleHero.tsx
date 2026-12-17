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

  useGSAP(
    () => {
      const section = sectionRef.current;
      const canvas = canvasRef.current;
      if (!section || !canvas) return;

      const { frames, firstFrame } = loadBikeFrames();
      const state = { progress: 0 };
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
          ? Math.min(cw * 1.02, ch * 0.5 * FRAME_ASPECT)
          : Math.min(cw * 0.52, ch * 0.66 * FRAME_ASPECT, 860);
        const drawH = width / FRAME_ASPECT;

        // Stand the bike on the road strip: its contact shadow sits at the ground line.
        const ground = ch * (compact ? 0.86 : 0.855);
        const cy = (ground - drawH * GROUND + drawH / 2) / ch;

        paintBike(canvas, frames, {
          cx: compact ? 0.5 : 0.69,
          cy,
          width,
          position: state.progress * (FRAME_COUNT - 1),
        });

        const chapter = state.progress < 0.33 ? 0 : state.progress < 0.68 ? 1 : 2;
        if (angleEl) {
          angleEl.textContent = `${String(Math.round(state.progress * 360)).padStart(3, '0')}°`;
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
            end: '+=320%',
            pin: true,
            scrub: 0.45,
            anticipatePin: 1,
          },
        });

        timeline
          .to(state, { progress: 1, duration: 1, onUpdate: render }, 0)
          .fromTo('.hero-ghost', { xPercent: 8 }, { xPercent: -8, duration: 1 }, 0)
          .fromTo('.hero-dashes', { xPercent: 0 }, { xPercent: -50, duration: 1 }, 0)
          .to(one, { ...leave, duration: 0.07 }, 0.25)
          .to(two, { ...shown, duration: 0.07 }, 0.36)
          .to(two, { ...leave, duration: 0.07 }, 0.61)
          .to(three, { ...shown, duration: 0.07 }, 0.72)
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
            Register vehicles, record violations and issue challans in one
            place, with separate portals for officers and owners.
          </p>
          <div className="hero-actions hero-rise" style={{ '--i': 3 } as CSSProperties}>
            <Link className="btn btn-ink" to="/login">
              Officer sign in <ArrowUpRight size={18} />
            </Link>
            <Link className="btn btn-ghost" to="/register">
              Owner registration
            </Link>
          </div>
        </div>

        <div className="hero-chapter">
          <p className="hero-eyebrow mono">
            <span className="hero-eyebrow-dot" />
            02 · Issue
          </p>
          <h2>
            Turn a violation
            <br />
            into a <em>challan.</em>
          </h2>
          <p className="hero-lede">
            Set the fine and the due date. Every challan stays linked to the
            vehicle and the violation it came from.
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
            Pending and paid challans stay visible to officers and owners,
            with the total pending fine always in view.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-ink" to="/login">
              Open the portal <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </div>

      <div className="hero-road" aria-hidden="true">
        <div className="hero-dashes" />
      </div>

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
