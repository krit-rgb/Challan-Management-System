
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import BikeStage from '../components/BikeStage';
import BrandMark from '../components/BrandMark';
import './UserDashboard.css';

interface Vehicle {
  _id: string;
  registrationNumber: string;
  vehicleType: string;
  make: string;
  model: string;
  color?: string;
  createdAt?: string;
}

interface Violation {
  _id: string;
  vehicle: Vehicle | string;
  violationType: string;
  location: string;
  violationDate: string;
  description?: string;
  status: 'pending' | 'challan_issued';
}

interface Challan {
  _id: string;
  challanNumber: string;
  vehicle: Vehicle | string;
  violation: Violation | string;
  fineAmount: number;
  paymentStatus: 'pending' | 'paid';
  issuedAt: string;
  dueDate?: string;
  paidAt?: string;
}

const formatLabel = (value: string) =>
  value.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());

const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString('en-IN') : '—';

const getVehicleNumber = (vehicle: Vehicle | string) =>
  typeof vehicle === 'string'
    ? 'Vehicle details unavailable'
    : vehicle.registrationNumber;

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [violations, setViolations] = useState<Violation[]>([]);
  const [challans, setChallans] = useState<Challan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = useCallback(async () => {
    try {
      setError('');

      const [vehicleResponse, violationResponse, challanResponse] =
        await Promise.all([
          api.get('/vehicles'),
          api.get('/violations'),
          api.get('/challans'),
        ]);

      setVehicles(vehicleResponse.data.vehicles || []);
      setViolations(violationResponse.data.violations || []);
      setChallans(challanResponse.data.challans || []);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Unable to load your dashboard. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const pendingFine = challans
    .filter((challan) => challan.paymentStatus === 'pending')
    .reduce((total, challan) => total + challan.fineAmount, 0);

  if (loading) {
    return (
      <div className="user-dashboard-loading">
        Loading your dashboard...
      </div>
    );
  }

  return (
    <div className="user-dashboard">
      <header className="user-topbar">
        <div className="user-brand">
          <BrandMark size={40} />
          <div>
            <h2>Traffic Management</h2>
            <p>Vehicle Owner Portal</p>
          </div>
        </div>

        <div className="user-topbar-right">
          <div className="user-profile">
            <div className="user-avatar">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <strong>{user?.name || 'Vehicle Owner'}</strong>
              <span>Vehicle Owner</span>
            </div>
          </div>

          <button className="user-logout-button" onClick={handleLogout}>
            Log Out
          </button>
        </div>
      </header>

      <main className="user-dashboard-content">
        <section className="user-welcome on-ink">
          <div className="user-welcome-glow" aria-hidden="true" />

          <div className="user-welcome-copy">
            <p className="user-eyebrow">Your account</p>
            <h1>Welcome, {user?.name || 'User'}</h1>
            <p>
              View your registered vehicles, traffic violations and challan
              records in one place.
            </p>

            <button
              className="user-refresh-button"
              onClick={fetchDashboardData}
            >
              Refresh records
            </button>
          </div>

          <div className="user-welcome-stage">
            <BikeStage speed={9} startFrame={88} scale={1} cy={0.5} shadow="rgba(0, 0, 0, 0.6)" />
          </div>
        </section>

        {error && (
          <div className="user-error-message">
            {error}
            <button onClick={fetchDashboardData}>Retry</button>
          </div>
        )}

        <section className="user-stat-grid">
          <div className="user-stat-card">
            <span>Registered Vehicles</span>
            <strong>{vehicles.length}</strong>
            <small>Vehicles linked to your account</small>
          </div>

          <div className="user-stat-card">
            <span>Total Violations</span>
            <strong>{violations.length}</strong>
            <small>Your recorded traffic violations</small>
          </div>

          <div className="user-stat-card">
            <span>Total Challans</span>
            <strong>{challans.length}</strong>
            <small>Challans issued against your vehicles</small>
          </div>

          <div className="user-stat-card user-stat-highlight">
            <span>Pending Fine Amount</span>
            <strong>₹{pendingFine.toLocaleString('en-IN')}</strong>
            <small>Based on pending challan records</small>
          </div>
        </section>

        <section className="user-data-section">
          <div className="user-section-heading">
            <div>
              <h2>My Vehicles</h2>
              <p>Your registered vehicle records</p>
            </div>
            <span>{vehicles.length} vehicle(s)</span>
          </div>

          {vehicles.length === 0 ? (
            <div className="user-empty-state">
              No vehicles are currently linked to your account.
            </div>
          ) : (
            <div className="user-table-wrapper">
              <table className="user-table">
                <thead>
                  <tr>
                    <th>Registration Number</th>
                    <th>Vehicle</th>
                    <th>Type</th>
                    <th>Colour</th>
                  </tr>
                </thead>
                <tbody>
                  {vehicles.map((vehicle) => (
                    <tr key={vehicle._id}>
                      <td><span className="plate">{vehicle.registrationNumber}</span></td>
                      <td>{vehicle.make} {vehicle.model}</td>
                      <td>{formatLabel(vehicle.vehicleType)}</td>
                      <td>{vehicle.color || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="user-data-section">
          <div className="user-section-heading">
            <div>
              <h2>My Violation History</h2>
              <p>Traffic violations recorded against your vehicles</p>
            </div>
            <span>{violations.length} record(s)</span>
          </div>

          {violations.length === 0 ? (
            <div className="user-empty-state">
              No traffic violations have been recorded against your vehicles.
            </div>
          ) : (
            <div className="user-table-wrapper">
              <table className="user-table">
                <thead>
                  <tr>
                    <th>Vehicle</th>
                    <th>Violation</th>
                    <th>Location</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {violations.map((violation) => (
                    <tr key={violation._id}>
                      <td><span className="plate">{getVehicleNumber(violation.vehicle)}</span></td>
                      <td>{formatLabel(violation.violationType)}</td>
                      <td>{violation.location}</td>
                      <td>{formatDate(violation.violationDate)}</td>
                      <td>
                        <span className={`user-status ${
                          violation.status === 'pending'
                            ? 'user-status-pending'
                            : 'user-status-issued'
                        }`}>
                          {violation.status === 'pending'
                            ? 'Pending Challan'
                            : 'Challan Issued'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="user-data-section">
          <div className="user-section-heading">
            <div>
              <h2>My Challans</h2>
              <p>Fine and payment records for your vehicles</p>
            </div>
            <span>{challans.length} record(s)</span>
          </div>

          {challans.length === 0 ? (
            <div className="user-empty-state">
              No challans have been issued against your vehicles.
            </div>
          ) : (
            <div className="user-table-wrapper">
              <table className="user-table">
                <thead>
                  <tr>
                    <th>Challan Number</th>
                    <th>Vehicle</th>
                    <th>Fine Amount</th>
                    <th>Issued On</th>
                    <th>Due Date</th>
                    <th>Payment Status</th>
                  </tr>
                </thead>
                <tbody>
                  {challans.map((challan) => (
                    <tr key={challan._id}>
                      <td><strong className="mono">{challan.challanNumber}</strong></td>
                      <td><span className="plate">{getVehicleNumber(challan.vehicle)}</span></td>
                      <td>₹{challan.fineAmount.toLocaleString('en-IN')}</td>
                      <td>{formatDate(challan.issuedAt)}</td>
                      <td>{formatDate(challan.dueDate)}</td>
                      <td>
                        <span className={`user-status ${
                          challan.paymentStatus === 'paid'
                            ? 'user-status-paid'
                            : 'user-status-pending'
                        }`}>
                          {challan.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="user-dashboard-footer">
          Traffic Violation & Challan Management System
        </footer>
      </main>
    </div>
  );
};

export default UserDashboard;
