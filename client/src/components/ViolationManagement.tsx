
import { useEffect, useState } from 'react';
import api from '../api/axios';

interface Vehicle {
  _id: string;
  registrationNumber: string;
  make: string;
  model: string;
  vehicleType: string;
}

interface Violation {
  _id: string;
  vehicle: Vehicle | string;
  violationType: string;
  location: string;
  violationDate: string;
  description?: string;
  status: 'pending' | 'challan_issued';
  recordedBy?: {
    name: string;
  };
}

const violationOptions = [
  { value: 'over_speeding', label: 'Over Speeding' },
  { value: 'signal_jumping', label: 'Signal Jumping' },
  { value: 'no_helmet', label: 'Riding Without Helmet' },
  { value: 'no_seat_belt', label: 'Not Wearing Seat Belt' },
  { value: 'wrong_side_driving', label: 'Wrong Side Driving' },
  { value: 'illegal_parking', label: 'Illegal Parking' },
  { value: 'driving_without_license', label: 'Driving Without License' },
  { value: 'driving_without_insurance', label: 'Driving Without Insurance' },
  { value: 'other', label: 'Other Violation' },
];

interface ViolationManagementProps {
  onViolationCreated: () => void;
}

const ViolationManagement = ({
  onViolationCreated,
}: ViolationManagementProps) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [violations, setViolations] = useState<Violation[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    vehicle: '',
    violationType: 'over_speeding',
    location: '',
    violationDate: '',
    description: '',
  });

  const fetchData = async () => {
    try {
      setError('');

      const [vehicleResponse, violationResponse] = await Promise.all([
        api.get('/vehicles'),
        api.get('/violations'),
      ]);

      setVehicles(vehicleResponse.data.vehicles || []);
      setViolations(violationResponse.data.violations || []);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Unable to load vehicle and violation records.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      await api.post('/violations', {
        ...form,
        description: form.description.trim(),
        location: form.location.trim(),
        violationDate: new Date(form.violationDate).toISOString(),
      });

      setSuccess('Violation recorded successfully.');

      setForm({
        vehicle: '',
        violationType: 'over_speeding',
        location: '',
        violationDate: '',
        description: '',
      });

      await fetchData();
      onViolationCreated();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Unable to record violation. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getVehicleNumber = (vehicle: Vehicle | string) => {
    if (typeof vehicle === 'string') {
      return 'Vehicle details unavailable';
    }

    return vehicle.registrationNumber;
  };

  const getViolationLabel = (value: string) => {
    return (
      violationOptions.find((option) => option.value === value)?.label ||
      value.replace(/_/g, ' ')
    );
  };

  if (loading) {
    return <div className="management-loading">Loading violation records...</div>;
  }

  return (
    <div className="violation-management">
      <div className="management-form-card">
        <div className="management-card-heading">
          <h3>Record a Violation</h3>
          <p>Enter the details of the traffic violation.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="management-form-grid">
            <div className="management-field">
              <label htmlFor="violation-vehicle">Vehicle</label>
              <select
                id="violation-vehicle"
                name="vehicle"
                value={form.vehicle}
                onChange={handleChange}
                required
              >
                <option value="">Select a registered vehicle</option>
                {vehicles.map((vehicle) => (
                  <option key={vehicle._id} value={vehicle._id}>
                    {vehicle.registrationNumber} — {vehicle.make} {vehicle.model}
                  </option>
                ))}
              </select>
            </div>

            <div className="management-field">
              <label htmlFor="violation-type">Violation Type</label>
              <select
                id="violation-type"
                name="violationType"
                value={form.violationType}
                onChange={handleChange}
                required
              >
                {violationOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="management-field">
              <label htmlFor="violation-location">Location</label>
              <input
                id="violation-location"
                type="text"
                name="location"
                placeholder="Enter violation location"
                value={form.location}
                onChange={handleChange}
                required
              />
            </div>

            <div className="management-field">
              <label htmlFor="violation-date">Violation Date and Time</label>
              <input
                id="violation-date"
                type="datetime-local"
                name="violationDate"
                value={form.violationDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="management-field management-field-full">
              <label htmlFor="violation-description">
                Description (Optional)
              </label>
              <textarea
                id="violation-description"
                name="description"
                placeholder="Add any additional details..."
                value={form.description}
                onChange={handleChange}
                rows={3}
                maxLength={1000}
              />
            </div>
          </div>

          {error && <div className="management-message error">{error}</div>}
          {success && <div className="management-message success">{success}</div>}

          <button
            type="submit"
            className="management-submit-button"
            disabled={submitting || vehicles.length === 0}
          >
            {submitting ? 'Recording...' : 'Record Violation'}
          </button>

          {vehicles.length === 0 && (
            <p className="management-hint">
              Register a vehicle before recording a violation.
            </p>
          )}
        </form>
      </div>

      <div className="management-list-card">
        <div className="management-card-heading">
          <h3>Recorded Violations</h3>
          <p>{violations.length} violation record(s) found</p>
        </div>

        {violations.length === 0 ? (
          <div className="management-empty">
            No violations have been recorded yet.
          </div>
        ) : (
          <div className="management-table-wrapper">
            <table className="management-table">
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
                    <td>
                      <span className="plate">
                        {getVehicleNumber(violation.vehicle)}
                      </span>
                    </td>
                    <td>{getViolationLabel(violation.violationType)}</td>
                    <td>{violation.location}</td>
                    <td>
                      {new Date(violation.violationDate).toLocaleString('en-IN')}
                    </td>
                    <td>
                      <span
                        className={`management-status ${
                          violation.status === 'pending'
                            ? 'status-pending'
                            : 'status-issued'
                        }`}
                      >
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
      </div>
    </div>
  );
};

export default ViolationManagement;
