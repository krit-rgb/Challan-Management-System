
import { useEffect, useState } from 'react';
import api from '../api/axios';

interface Vehicle {
  _id: string;
  registrationNumber: string;
  make: string;
  model: string;
}

interface Violation {
  _id: string;
  vehicle: Vehicle | string;
  violationType: string;
  location: string;
  violationDate: string;
  status: 'pending' | 'challan_issued';
}

interface Challan {
  _id: string;
  challanNumber: string;
  violation: Violation | string;
  vehicle: Vehicle | string;
  fineAmount: number;
  paymentStatus: 'pending' | 'paid';
  issuedAt: string;
  dueDate?: string;
  paidAt?: string;
}

interface ChallanManagementProps {
  onChallanCreated: () => void;
}

const formatViolation = (value: string) =>
  value.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());

const ChallanManagement = ({
  onChallanCreated,
}: ChallanManagementProps) => {
  const [violations, setViolations] = useState<Violation[]>([]);
  const [challans, setChallans] = useState<Challan[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [payingId, setPayingId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    violation: '',
    fineAmount: '',
    dueDate: '',
  });

  const fetchData = async () => {
    try {
      setError('');

      const [violationResponse, challanResponse] = await Promise.all([
        api.get('/violations'),
        api.get('/challans'),
      ]);

      setViolations(violationResponse.data.violations || []);
      setChallans(challanResponse.data.challans || []);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Unable to load challan records.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const getVehicleNumber = (vehicle: Vehicle | string) => {
    if (typeof vehicle === 'string') return 'Vehicle unavailable';
    return vehicle.registrationNumber;
  };

  const getViolationDetails = (violation: Violation | string) => {
    if (typeof violation === 'string') return 'Violation details unavailable';

    return `${formatViolation(violation.violationType)} — ${violation.location}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      await api.post('/challans', {
        violation: form.violation,
        fineAmount: Number(form.fineAmount),
        ...(form.dueDate
          ? { dueDate: new Date(form.dueDate).toISOString() }
          : {}),
      });

      setSuccess('Challan issued successfully.');

      setForm({
        violation: '',
        fineAmount: '',
        dueDate: '',
      });

      await fetchData();
      onChallanCreated();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Unable to issue challan. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkPaid = async (challanId: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to mark this challan as paid?'
    );

    if (!confirmed) return;

    setError('');
    setSuccess('');
    setPayingId(challanId);

    try {
      await api.patch(`/challans/${challanId}/pay`);

      setSuccess('Challan payment status updated successfully.');

      await fetchData();
      onChallanCreated();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Unable to update payment status.'
      );
    } finally {
      setPayingId('');
    }
  };

  const pendingViolations = violations.filter(
    (violation) => violation.status === 'pending'
  );

  if (loading) {
    return <div className="management-loading">Loading challan records...</div>;
  }

  return (
    <div className="challan-management">
      <div className="management-form-card">
        <div className="management-card-heading">
          <h3>Issue a Challan</h3>
          <p>Select a pending violation and enter its fine amount.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="management-form-grid">
            <div className="management-field">
              <label htmlFor="challan-violation">Pending Violation</label>

              <select
                id="challan-violation"
                name="violation"
                value={form.violation}
                onChange={handleChange}
                required
              >
                <option value="">Select a violation</option>

                {pendingViolations.map((violation) => (
                  <option key={violation._id} value={violation._id}>
                    {getVehicleNumber(violation.vehicle)} —{' '}
                    {formatViolation(violation.violationType)} —{' '}
                    {violation.location}
                  </option>
                ))}
              </select>
            </div>

            <div className="management-field">
              <label htmlFor="challan-fine">Fine Amount (₹)</label>

              <input
                id="challan-fine"
                type="number"
                name="fineAmount"
                min="1"
                step="1"
                placeholder="Enter fine amount"
                value={form.fineAmount}
                onChange={handleChange}
                required
              />
            </div>

            <div className="management-field">
              <label htmlFor="challan-due-date">
                Due Date (Optional)
              </label>

              <input
                id="challan-due-date"
                type="date"
                name="dueDate"
                value={form.dueDate}
                onChange={handleChange}
              />
            </div>
          </div>

          {error && <div className="management-message error">{error}</div>}
          {success && <div className="management-message success">{success}</div>}

          <button
            type="submit"
            className="management-submit-button"
            disabled={submitting || pendingViolations.length === 0}
          >
            {submitting ? 'Issuing...' : 'Issue Challan'}
          </button>

          {pendingViolations.length === 0 && (
            <p className="management-hint">
              There are no pending violations available for challan generation.
            </p>
          )}
        </form>
      </div>

      <div className="management-list-card">
        <div className="management-card-heading">
          <h3>Challan Records</h3>
          <p>{challans.length} challan record(s) found</p>
        </div>

        {challans.length === 0 ? (
          <div className="management-empty">
            No challans have been issued yet.
          </div>
        ) : (
          <div className="management-table-wrapper">
            <table className="management-table">
              <thead>
                <tr>
                  <th>Challan Number</th>
                  <th>Vehicle</th>
                  <th>Violation</th>
                  <th>Fine</th>
                  <th>Issued On</th>
                  <th>Due Date</th>
                  <th>Payment</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {challans.map((challan) => (
                  <tr key={challan._id}>
                    <td>{challan.challanNumber}</td>
                    <td>
                      <span className="plate">
                        {getVehicleNumber(challan.vehicle)}
                      </span>
                    </td>
                    <td>{getViolationDetails(challan.violation)}</td>
                    <td>₹{challan.fineAmount.toLocaleString('en-IN')}</td>
                    <td>
                      {new Date(challan.issuedAt).toLocaleDateString('en-IN')}
                    </td>
                    <td>
                      {challan.dueDate
                        ? new Date(challan.dueDate).toLocaleDateString('en-IN')
                        : '—'}
                    </td>
                    <td>
                      <span
                        className={`management-status ${
                          challan.paymentStatus === 'paid'
                            ? 'status-issued'
                            : 'status-pending'
                        }`}
                      >
                        {challan.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
                      </span>
                    </td>
                    <td>
                      {challan.paymentStatus === 'pending' ? (
                        <button
                          type="button"
                          className="challan-paid-button"
                          onClick={() => handleMarkPaid(challan._id)}
                          disabled={payingId === challan._id}
                        >
                          {payingId === challan._id
                            ? 'Updating...'
                            : 'Mark Paid'}
                        </button>
                      ) : (
                        <span className="paid-label">Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChallanManagement;
