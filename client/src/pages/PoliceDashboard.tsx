import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FileText,
  IndianRupee,
  RefreshCw,
} from 'lucide-react';
import api from '../api/axios';
import PoliceSidebar from '../components/PoliceSidebar';
import PoliceHeader from '../components/PoliceHeader';
import {
  ChallanRecords,
  IssueChallanForm,
} from '../components/ChallanManagement';
import BikeStage from '../components/BikeStage';
import { formatAmount, totalFine, type OfficerChallan } from '../lib/challans';
import './PoliceDashboard.css';

const PoliceDashboard = () => {
  const [challans, setChallans] = useState<OfficerChallan[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeSection, setActiveSection] = useState('overview');

  // Later refreshes keep the current records on screen while they load.
  const fetchDashboardData = async () => {
    setError('');

    try {
      const response = await api.get('/challans');
      setChallans(response.data.challans || []);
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
    const sections = ['overview', 'issue', 'challans']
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


  const pendingCount = challans.filter(
    (challan) => challan.paymentStatus === 'pending'
  ).length;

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
            description="Issue challans and follow their payment."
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
                <p>Summary of challan records</p>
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
                  <p className="mono">Awaiting payment</p>
                  <div className="overview-count">
                    <strong>{pendingCount}</strong>
                    <span>
                      {pendingCount === 1 ? 'challan is' : 'challans are'}{' '}
                      still unpaid
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-signal btn-sm"
                    onClick={() => navigateToSection('issue')}
                  >
                    Issue a challan <ArrowUpRight size={18} />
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
                      <FileText size={21} />
                    </span>
                  </div>
                  <div className="stat-label">Total Challans</div>
                  <div className="stat-value">{challans.length}</div>
                </div>

                <div className="stat-card">
                  <div className="stat-card-top">
                    <span className="stat-icon orange">
                      <Clock size={21} />
                    </span>
                  </div>
                  <div className="stat-label">Pending Challans</div>
                  <div className="stat-value">{pendingCount}</div>
                </div>

                <div className="stat-card">
                  <div className="stat-card-top">
                    <span className="stat-icon green">
                      <CheckCircle2 size={21} />
                    </span>
                  </div>
                  <div className="stat-label">Fines Collected</div>
                  <div className="stat-value">{formatAmount(totalFine(challans, 'paid'))}</div>
                </div>

                <div className="stat-card">
                  <div className="stat-card-top">
                    <span className="stat-icon red">
                      <IndianRupee size={21} />
                    </span>
                  </div>
                  <div className="stat-label">Pending Fine Amount</div>
                  <div className="stat-value">{formatAmount(totalFine(challans, 'pending'))}</div>
                </div>
              </div>
              </>
            )}
          </section>

          <section id="issue" className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <h2>New Challan</h2>
                <p>Fill this in at the roadside</p>
              </div>
            </div>

            <IssueChallanForm onIssued={fetchDashboardData} />
          </section>

          <section id="challans" className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <h2>All Challans</h2>
                <p>Search records and update payments</p>
              </div>
            </div>

            <ChallanRecords challans={challans} onPaid={fetchDashboardData} />
          </section>

        </div>
      </main>
    </div>
  );
};

export default PoliceDashboard;
