import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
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
import TurntableStage from '../components/TurntableStage';
import BrandMark from '../components/BrandMark';
import LookupForm from '../components/LookupForm';
import { CAR_SEQUENCE, TRUCK_SEQUENCE } from '../lib/sequences';
import './Landing.css';

const PROCESS = [
  {
    title: 'Stopped on the road',
    text: 'The officer notes the vehicle number and the driver\u2019s details. Nothing has to be registered beforehand.',
  },
  {
    title: 'Challan issued',
    text: 'Violation, place, time and fine go in one form, filed under the vehicle number.',
  },
  {
    title: 'Check by number',
    text: 'Enter the vehicle number and the code sent to your phone to see every challan.',
  },
  {
    title: 'Settle the payment',
    text: 'The officer marks the challan as paid, and the vehicle record updates.',
  },
];

const OFFICER_POINTS = [
  'Issue a challan in a single form',
  'Search records by vehicle number',
  'Update payment status',
  'Watch pending and collected totals',
];

const OWNER_POINTS = [
  'No registration or sign-in',
  'Verify with a code on your phone',
  'See paid and unpaid challans',
  'Know the total fine you still owe',
];

const SAFEGUARDS = [
  { icon: Lock, title: 'Hashed passwords', text: 'Passwords are stored with bcrypt, never in plain text.' },
  { icon: KeyRound, title: 'Token sessions', text: 'Every officer request is authenticated with a signed JWT.' },
  { icon: UserRoundCheck, title: 'Officer-only actions', text: 'Only officers can issue challans or change payment status.' },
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

type Vehicle = 'bike' | 'car' | 'truck';
const VEHICLES: Vehicle[] = ['bike', 'car', 'truck'];
const VEHICLE_NAMES: Record<Vehicle, string> = { bike: 'Motorcycle', car: 'Car', truck: 'Bus' };

const Landing = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [vehicle, setVehicle] = useState<Vehicle>('bike');
  // A vehicle's frames are only fetched once someone asks for it.
  const [mounted, setMounted] = useState<Vehicle[]>(['bike']);

  const showVehicle = (step: 1 | -1) => {
    const next = VEHICLES[(VEHICLES.indexOf(vehicle) + step + VEHICLES.length) % VEHICLES.length];
    setMounted((current) => (current.includes(next) ? current : [...current, next]));
    setVehicle(next);
  };

  // The hidden vehicles wait on either side: the next one to the right, the previous to the left.
  const slotProps = (slot: Vehicle) => {
    const offset =
      (VEHICLES.indexOf(slot) - VEHICLES.indexOf(vehicle) + VEHICLES.length) % VEHICLES.length;
    return {
      className: 'security-slot',
      'data-slot': slot,
      'data-side': offset === 1 ? 'next' : offset === 2 ? 'previous' : undefined,
      'aria-hidden': slot !== vehicle,
      inert: slot !== vehicle,
    };
  };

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
            <Link className="btn btn-ink btn-sm" to="/check">
              Check challans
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
                The working desk: issue challans at the roadside and follow them
                until they are paid.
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
              <h3>Challan lookup</h3>
              <p>
                A read-only history, unlocked by a code sent to the phone on record.
                Driver and officer details are never shown.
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
                <Link className="btn btn-ink" to="/check">
                  Check a vehicle <ArrowUpRight size={18} />
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="section security on-ink" id="security" data-vehicle={vehicle}>
        <div className="security-glow" aria-hidden="true" />
        <div className="security-glow security-glow-car" aria-hidden="true" />
        <div className="security-glow security-glow-truck" aria-hidden="true" />

        <div className="section-inner security-inner">
          <div className="security-copy">
            <div data-reveal>
              <p className="mono section-label">( 03 ) Security</p>
              <h2 className="section-title">
                Personal details.
                <br />
                <span className="accent">Kept private.</span>
              </h2>
              <p className="security-lede">
                A vehicle lookup returns only the challans. Names, phone and
                licence numbers are held back by the server.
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

          <div className="security-stage" data-reveal data-vehicle={vehicle}>
            <div {...slotProps('bike')}>
              <BikeStage speed={10} startFrame={88} scale={1} cy={0.5} shadow="rgba(0, 0, 0, 0.55)" />
            </div>
            {mounted.includes('car') && (
              <div {...slotProps('car')}>
                <TurntableStage sequence={CAR_SEQUENCE} label="3D render of a car" />
              </div>
            )}
            {mounted.includes('truck') && (
              <div {...slotProps('truck')}>
                <TurntableStage sequence={TRUCK_SEQUENCE} label="3D render of a bus" scale={0.92} />
              </div>
            )}

            <button type="button" className="stage-arrow stage-arrow-prev" onClick={() => showVehicle(-1)} aria-label="Previous vehicle">
              <ArrowLeft size={20} />
            </button>
            <button type="button" className="stage-arrow stage-arrow-next" onClick={() => showVehicle(1)} aria-label="Next vehicle">
              <ArrowRight size={20} />
            </button>

            <p className="mono security-hint">
              <span aria-live="polite">{VEHICLE_NAMES[vehicle]}</span>
              {' · '}Drag to turn
            </p>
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
            <LookupForm />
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
