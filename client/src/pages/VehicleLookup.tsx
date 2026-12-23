import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import api from '../api/axios';
import BrandMark from '../components/BrandMark';
import LookupForm from '../components/LookupForm';
import {
  formatAmount,
  formatDate,
  normalizeRegistration,
  totalFine,
  violationLabel,
  type Challan,
} from '../lib/challans';
import './VehicleLookup.css';

interface Result {
  registration: string;
  challans: Challan[];
  error: string;
}

const VehicleLookup = () => {
  const registration = normalizeRegistration(
    useParams().registrationNumber ?? ''
  );
  const [result, setResult] = useState<Result | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!registration) return;

    // Ignore a slow reply for a number the visitor has already moved on from.
    let stale = false;

    api
      .get(`/challans/lookup/${registration}`)
      .then((response) => {
        if (stale) return;
        setResult({
          registration,
          challans: response.data.challans || [],
          error: '',
        });
      })
      .catch((err) => {
        if (stale) return;
        setResult({
          registration,
          challans: [],
          error:
            err.response?.data?.message ||
            'Unable to check this vehicle. Please try again.',
        });
      });

    return () => {
      stale = true;
    };
  }, [registration, attempt]);

  const current = result?.registration === registration ? result : null;
  const challans = current?.challans ?? [];
  const pendingCount = challans.filter(
    (challan) => challan.paymentStatus === 'pending'
  ).length;
  const paidCount = challans.length - pendingCount;

  return (
    <div className="user-dashboard">
      <header className="user-topbar">
        <Link to="/" className="user-brand">
          <BrandMark size={40} />
          <div>
            <h2>Traffic Management</h2>
            <p>Check your challans</p>
          </div>
        </Link>

        <Link to="/login" className="btn btn-ghost btn-sm">
          Officer sign in
        </Link>
      </header>

      <main className="user-dashboard-content">
        <section className="user-data-section">
          <div className="user-section-heading">
            <div>
              <h2>Check a vehicle</h2>
              <p>Enter a vehicle number, no account needed.</p>
            </div>
          </div>
          <LookupForm key={registration} initialValue={registration} />
        </section>

        {registration && !current && (
          <div className="management-loading" role="status">
            Checking {registration}...
          </div>
        )}

        {current?.error && (
          <div className="user-error-message" role="alert">
            {current.error}
            <button
              onClick={() => {
                setResult(null);
                setAttempt(attempt + 1);
              }}
            >
              Retry
            </button>
          </div>
        )}

        {current && !current.error && (
          <>
            <section className="user-stat-grid" aria-live="polite">
              <div className="user-stat-card user-stat-highlight">
                <span>Amount Due</span>
                <strong>{formatAmount(totalFine(challans, 'pending'))}</strong>
                <small>
                  {pendingCount} unpaid challan{pendingCount === 1 ? '' : 's'}
                </small>
              </div>

              <div className="user-stat-card">
                <span>Amount Paid</span>
                <strong>{formatAmount(totalFine(challans, 'paid'))}</strong>
                <small>
                  {paidCount} paid challan{paidCount === 1 ? '' : 's'}
                </small>
              </div>
            </section>

            <section className="user-data-section">
              <div className="user-section-heading">
                <div>
                  <h2>Challan History</h2>
                  <p>
                    <span className="plate">{registration}</span>
                  </p>
                </div>
                <span>{challans.length} record(s)</span>
              </div>

              {challans.length === 0 ? (
                <div className="user-empty-state">
                  No challans found for this vehicle number.
                </div>
              ) : (
                <div className="user-table-wrapper">
                  <table className="user-table">
                    <thead>
                      <tr>
                        <th>Challan Number</th>
                        <th>Violation</th>
                        <th>Location</th>
                        <th>Date</th>
                        <th>Fine</th>
                        <th>Due Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {challans.map((challan) => (
                        <tr key={challan._id}>
                          <td><strong className="mono">{challan.challanNumber}</strong></td>
                          <td>{violationLabel(challan.violationType)}</td>
                          <td>{challan.location}</td>
                          <td>{formatDate(challan.violationDate)}</td>
                          <td>{formatAmount(challan.fineAmount)}</td>
                          <td>{formatDate(challan.dueDate)}</td>
                          <td>
                            <span
                              className={`user-status ${
                                challan.paymentStatus === 'paid'
                                  ? 'user-status-paid'
                                  : 'user-status-pending'
                              }`}
                            >
                              {challan.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        <footer className="user-dashboard-footer">
          Traffic Violation & Challan Management System
        </footer>
      </main>
    </div>
  );
};

export default VehicleLookup;
