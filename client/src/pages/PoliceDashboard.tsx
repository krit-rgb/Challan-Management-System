import VehicleManagement from '../components/VehicleManagment';
import { useEffect, useState } from 'react';
import {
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
              <button
                onClick={fetchDashboardData}
                style={{ marginLeft: 12 }}
              >
                Retry
              </button>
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
                className="sidebar-link"
                onClick={fetchDashboardData}
                disabled={loading}
              >
                <RefreshCw size={15} />
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="dashboard-loading">
                Loading dashboard information...
              </div>
            ) : (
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
