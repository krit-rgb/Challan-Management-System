import VehicleManagement from '../components/VehicleManagment';
import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CarFront,
  AlertTriangle,
  FileText,
  IndianRupee,
  RefreshCw,
} from 'lucide-react';
import ViolationManagement from '../components/ViolationManagement';
import api from '../api/axios';
import PoliceSidebar from '../components/PoliceSidebar';
import PoliceHeader from '../components/PoliceHeader';
import ChallanManagement from '../components/ChallanManagement';
import BikeStage from '../components/BikeStage';
import './PoliceDashboard.css';

interface Vehicle {
  _id: string;
  registrationNumber: string;
  vehicleType: string;
  make: string;
  model: string;
}

interface Violation {
  _id: string;
  violationType: string;
  location: string;
  violationDate: string;
  status: string;
  vehicle?: Vehicle;
}

interface Challan {
  _id: string;
  challanNumber: string;
  fineAmount: number;
  paymentStatus: string;
  issuedAt: string;
  vehicle?: Vehicle;
}

const PoliceDashboard = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [violations, setViolations] = useState<Violation[]>([]);
  const [challans, setChallans] = useState<Challan[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeSection, setActiveSection] = useState('overview');

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');

    try {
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
        'Unable to load dashboard data. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Keep the sidebar in step with the section currently on screen.
  useEffect(() => {
    const sections = ['overview', 'vehicles', 'violations', 'challans']
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries.find((entry) => entry.isIntersecting);
        if (current) setActiveSection(current.target.id);
      },
      { rootMargin: '-20% 0px -65% 0px' },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const navigateToSection = (section: string) => {
    setActiveSection(section);

    document.getElementById(section)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };


  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const pendingChallans = challans.filter(
    (challan) => challan.paymentStatus === 'pending'
  );

  const awaitingChallan = violations.filter(
    (violation) => violation.status === 'pending'
  ).length;

  const pendingAmount = pendingChallans.reduce(
    (total, challan) => total + challan.fineAmount,
    0
  );

  return (
    <div className="police-layout">
      <PoliceSidebar
        activeSection={activeSection}
        onNavigate={navigateToSection}
      />

      <main className="police-main">
        <div className="police-content">
          <PoliceHeader
            title="Police Dashboard"
            description="Overview of vehicles, violations and challan records."
          />

          {error && (
            <div className="dashboard-error">
              {error}
              <button onClick={fetchDashboardData}>Retry</button>
            </div>
          )}

          <section
            id="overview"
            className="dashboard-section"
          >
            <div className="dashboard-section-heading">
              <div>
                <h2>Overview</h2>
                <p>Summary of traffic management records</p>
              </div>

              <button
                className="dashboard-refresh"
                onClick={fetchDashboardData}
                disabled={loading}
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="dashboard-loading">
                Loading dashboard information...
              </div>
            ) : (
              <>
              <div className="overview-banner on-ink">
                <div className="overview-banner-glow" aria-hidden="true" />

                <div className="overview-banner-copy">
                  <p className="mono">Waiting for a challan</p>
                  <div className="overview-count">
                    <strong>{awaitingChallan}</strong>
                    <span>
                      {awaitingChallan === 1 ? 'violation has' : 'violations have'}{' '}
                      no challan yet
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-signal btn-sm"
                    onClick={() => navigateToSection('challans')}
                  >
                    Go to challans <ArrowUpRight size={18} />
                  </button>
                </div>

                <div className="overview-banner-stage">
                  <BikeStage speed={9} startFrame={88} scale={1} cy={0.5} shadow="rgba(0, 0, 0, 0.6)" />
                </div>
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-card-top">
                    <span className="stat-icon blue">
                      <CarFront size={21} />
                    </span>
                  </div>
                  <div className="stat-label">Registered Vehicles</div>
                  <div className="stat-value">{vehicles.length}</div>
                </div>

                <div className="stat-card">
                  <div className="stat-card-top">
                    <span className="stat-icon orange">
                      <AlertTriangle size={21} />
                    </span>
                  </div>
                  <div className="stat-label">Total Violations</div>
                  <div className="stat-value">{violations.length}</div>
                </div>

                <div className="stat-card">
                  <div className="stat-card-top">
                    <span className="stat-icon green">
                      <FileText size={21} />
                    </span>
                  </div>
                  <div className="stat-label">Total Challans</div>
                  <div className="stat-value">{challans.length}</div>
                </div>

                <div className="stat-card">
                  <div className="stat-card-top">
                    <span className="stat-icon red">
                      <IndianRupee size={21} />
                    </span>
                  </div>
                  <div className="stat-label">Pending Fine Amount</div>
                  <div className="stat-value">
                    {formatAmount(pendingAmount)}
                  </div>
                </div>
              </div>
              </>
            )}
          </section>

    <section
  id="vehicles"
  className="dashboard-section"
>
  <div className="dashboard-section-heading">
    <div>
      <h2>Vehicle Management</h2>
      <p>Register and manage vehicle records</p>
    </div>
  </div>

  <VehicleManagement
    onVehicleCreated={fetchDashboardData}
  />
</section>
            <section id="violations" className="dashboard-section">
  <div className="dashboard-section-heading">
    <div>
      <h2>Violation Management</h2>
      <p>Record and manage traffic violations</p>
    </div>
  </div>

  <ViolationManagement onViolationCreated={fetchDashboardData} />
</section>

          <section id="challans" className="dashboard-section">
  <div className="dashboard-section-heading">
    <div>
      <h2>Challan Management</h2>
      <p>Issue challans and manage payment records</p>
    </div>
  </div>

  <ChallanManagement onChallanCreated={fetchDashboardData} />
</section>

        </div>
      </main>
    </div>
  );
};

export default PoliceDashboard;
