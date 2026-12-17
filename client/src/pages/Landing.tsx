import { useEffect, useRef, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  KeyRound,
  Lock,
  ShieldCheck,
  UserRoundCheck,
} from 'lucide-react';

import MotorcycleHero from '../components/MotorcycleHero';
import BikeStage from '../components/BikeStage';
import BrandMark from '../components/BrandMark';
import './Landing.css';

const PROCESS = [
  {
    title: 'Register the vehicle',
    text: 'Officers register each vehicle against its owner, so every record starts from a known registration number.',
  },
  {
    title: 'Record the violation',
    text: 'Log the type of violation, where it happened and when, against the vehicle involved.',
  },
  {
    title: 'Issue the challan',
    text: 'Set the fine amount and a due date. The violation moves from pending to challan issued.',
  },
  {
    title: 'Settle the payment',
    text: 'Officers mark the challan as paid, and owners see the update on their own dashboard.',
  },
];

const OFFICER_POINTS = [
  'Register vehicles against their owners',
  'Record and review traffic violations',
  'Issue challans with a fine and due date',
  'Update payment status and watch the totals',
];

const OWNER_POINTS = [
  'See every vehicle linked to your account',
  'Read your full violation history',
  'Check pending and paid challans',
  'Know the total fine you still owe',
];

const SAFEGUARDS = [
  { icon: Lock, title: 'Hashed passwords', text: 'Passwords are stored with bcrypt, never in plain text.' },
  { icon: KeyRound, title: 'Token sessions', text: 'Every request is authenticated with a signed JWT.' },
  { icon: UserRoundCheck, title: 'Role-based access', text: 'Officer and owner routes are separate and enforced.' },
  { icon: ShieldCheck, title: 'Controlled officer accounts', text: 'Officers are created through a backend script, not public sign-up.' },
];

const STATUS_LOOP = [
  'Pending challan',
  'Challan issued',
  'Paid',
  'Pending challan',
  'Challan issued',
  'Paid',
];

const delay = (index: number) => ({ '--i': index }) as CSSProperties;

const Landing = () => {
  const rootRef = useRef<HTMLDivElement>(null);

  // Reveal sections once as they scroll into view.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const targets = root.querySelectorAll<HTMLElement>('[data-reveal]');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18, rootMargin: '0px 0px -6% 0px' },
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="landing" ref={rootRef}>
      <header className="site-nav">
        <div className="site-nav-inner">
          <a className="brand" href="#top" aria-label="Traffic Management, back to top">
            <BrandMark />
            <span>Traffic Management</span>
          </a>

          <nav className="site-nav-links" aria-label="Primary">
            <a href="#process">Process</a>
            <a href="#portals">Portals</a>
            <a href="#security">Security</a>
          </nav>

          <div className="site-nav-actions">
            <Link className="site-nav-signin" to="/login">
              Sign in
            </Link>
            <Link className="btn btn-ink btn-sm" to="/register">
              Register
            </Link>
          </div>
        </div>
      </header>

      <MotorcycleHero />

      <section className="section process" id="process">
        <div className="section-inner">
          <div className="section-head" data-reveal>
            <p className="mono section-label">( 01 ) Process</p>
            <h2 className="section-title">
              From stop
              <br />
              to settled.
            </h2>
          </div>

          <ol className="process-list">
            {PROCESS.map((step, index) => (
              <li
                key={step.title}
                className="process-row"
                data-reveal
                style={delay(index)}
              >
                <span className="process-index mono">
                  0{index + 1}
                  <span className="process-total"> / 04</span>
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section portals" id="portals">
        <div className="section-inner">
          <div className="section-head" data-reveal>
            <p className="mono section-label">( 02 ) Portals</p>
            <h2 className="section-title">
              One system.
              <br />
              Two views.
            </h2>
          </div>

          <div className="portal-grid">
            <article className="portal portal-officer on-ink" data-reveal style={delay(0)}>
              <span className="portal-tag mono">
                <ShieldCheck size={15} strokeWidth={2} /> For officers
              </span>
              <h3>Police portal</h3>
              <p>
                The working desk: vehicles, violations and challans, with live
                totals for everything still pending.
              </p>
              <ul>
                {OFFICER_POINTS.map((point) => (
                  <li key={point}>
                    <Check size={18} strokeWidth={2} />
                    {point}
                  </li>
                ))}
              </ul>
              <Link className="btn btn-signal" to="/login">
                Officer sign in <ArrowUpRight size={18} />
              </Link>
            </article>

            <article className="portal portal-owner" data-reveal style={delay(1)}>
              <span className="portal-tag mono">
                <BadgeCheck size={15} strokeWidth={2} /> For vehicle owners
              </span>
              <h3>Owner portal</h3>
              <p>
                A clear, read-only view of your own vehicles, violations and
                challans. Nothing else is visible to you.
              </p>
              <ul>
                {OWNER_POINTS.map((point) => (
                  <li key={point}>
                    <Check size={18} strokeWidth={2} />
                    {point}
                  </li>
                ))}
              </ul>
              <div className="portal-actions">
                <Link className="btn btn-ink" to="/register">
                  Create an account <ArrowUpRight size={18} />
                </Link>
                <Link className="btn btn-ghost" to="/login">
                  Sign in
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="section security on-ink" id="security">
        <div className="security-glow" aria-hidden="true" />

        <div className="section-inner security-inner">
          <div className="security-copy">
            <div data-reveal>
              <p className="mono section-label">( 03 ) Security</p>
              <h2 className="section-title">
                Your records.
                <br />
                <span className="accent">Only yours.</span>
              </h2>
              <p className="security-lede">
                Owners only ever receive the records tied to their own account.
                The filtering happens on the server, not in the browser.
              </p>
            </div>

            <ul className="safeguards">
              {SAFEGUARDS.map(({ icon: Icon, title, text }, index) => (
                <li key={title} data-reveal style={delay(index)}>
                  <Icon size={22} strokeWidth={1.5} />
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="security-stage" data-reveal>
            <BikeStage speed={10} startFrame={88} scale={1} cy={0.5} shadow="rgba(0, 0, 0, 0.55)" />
            <p className="mono security-hint">Drag to turn</p>
          </div>
        </div>

        <div className="status-marquee on-ink" aria-hidden="true">
          <div className="status-track">
            {[...STATUS_LOOP, ...STATUS_LOOP].map((label, index) => (
              <span key={index} className="mono">
                {label}
                <i />
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="section closing">
        <div className="section-inner" data-reveal>
          <p className="mono section-label">( 04 ) Get started</p>
          <h2 className="closing-title">
            Clear the <em>record.</em>
          </h2>
          <div className="closing-actions">
            <Link className="btn btn-ink" to="/login">
              Sign in <ArrowUpRight size={18} />
            </Link>
            <Link className="btn btn-ghost" to="/register">
              Create an owner account
            </Link>
          </div>
        </div>
      </section>

      <footer className="site-footer on-ink">
        <div className="site-footer-inner">
          <div className="brand">
            <BrandMark />
            <span>Traffic Management</span>
          </div>
          <p className="mono">Traffic Violation &amp; Challan Management System</p>
          <p className="mono">© 2026 · Capstone project</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
