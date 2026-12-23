import {
  useState,
  type ChangeEvent,
  type FormEvent,
  type InputHTMLAttributes,
} from 'react';
import { Search } from 'lucide-react';

import api from '../api/axios';
import {
  formatAmount,
  formatDate,
  normalizeRegistration,
  violationLabel,
  violationOptions,
  type OfficerChallan,
} from '../lib/challans';

/** A Date as the local time string that date and datetime-local inputs expect. */
const toLocalInput = (date: Date) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);

const emptyForm = () => ({
  registrationNumber: '',
  vehicleType: 'motorcycle',
  driverName: '',
  driverPhone: '',
  licenseNumber: '',
  violationType: 'over_speeding',
  location: '',
  violationDate: toLocalInput(new Date()),
  fineAmount: '',
  dueDate: '',
  description: '',
});

export const IssueChallanForm = ({
  onIssued,
}: {
  onIssued: () => void;
}) => {
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (
    e: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const response = await api.post('/challans', {
        ...form,
        fineAmount: Number(form.fineAmount),
        violationDate: new Date(form.violationDate).toISOString(),
        // A challan stays payable until the end of its due date.
        dueDate: form.dueDate
          ? new Date(`${form.dueDate}T23:59:59`).toISOString()
          : undefined,
      });

      const { challanNumber, registrationNumber } = response.data.challan;
      setSuccess(`Challan ${challanNumber} issued to ${registrationNumber}.`);
      setForm(emptyForm());
      onIssued();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Unable to issue challan. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const input = (
    name: keyof ReturnType<typeof emptyForm>,
    label: string,
    props: InputHTMLAttributes<HTMLInputElement> = {}
  ) => (
    <div className="management-field">
      <label htmlFor={`challan-${name}`}>{label}</label>
      <input
        id={`challan-${name}`}
        name={name}
        value={form[name]}
        onChange={handleChange}
        {...props}
      />
    </div>
  );

  return (
    <div className="management-form-card">
      <div className="management-card-heading">
        <h3>Issue a Challan</h3>
        <p>Enter the details of the vehicle and driver you have stopped.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="management-form-grid">
          {input('registrationNumber', 'Vehicle Number', {
            placeholder: 'e.g. PB10AB1234',
            autoCapitalize: 'characters',
            maxLength: 16,
            required: true,
          })}

          <div className="management-field">
            <label htmlFor="challan-vehicleType">Vehicle Type</label>
            <select
              id="challan-vehicleType"
              name="vehicleType"
              value={form.vehicleType}
              onChange={handleChange}
            >
              <option value="motorcycle">Motorcycle</option>
              <option value="scooter">Scooter</option>
              <option value="car">Car</option>
              <option value="truck">Truck</option>
              <option value="bus">Bus</option>
              <option value="auto">Auto</option>
              <option value="other">Other</option>
            </select>
          </div>

          {input('driverName', "Driver's Name", { maxLength: 100, required: true })}
          {input('driverPhone', 'Mobile Number', {
            type: 'tel',
            maxLength: 20,
            required: true,
          })}
          {input('licenseNumber', 'Licence Number (Optional)', { maxLength: 30 })}

          <div className="management-field">
            <label htmlFor="challan-violationType">Violation</label>
            <select
              id="challan-violationType"
              name="violationType"
              value={form.violationType}
              onChange={handleChange}
            >
              {violationOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {input('location', 'Location', { maxLength: 200, required: true })}
          {input('violationDate', 'Date and Time', {
            type: 'datetime-local',
            required: true,
          })}
          {input('fineAmount', 'Fine Amount (₹)', {
            type: 'number',
            min: 1,
            step: 1,
            required: true,
          })}
          {input('dueDate', 'Due Date (Optional)', {
            type: 'date',
            min: toLocalInput(new Date()).slice(0, 10),
          })}

          <div className="management-field management-field-full">
            <label htmlFor="challan-description">Notes (Optional)</label>
            <textarea
              id="challan-description"
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              maxLength={1000}
            />
          </div>
        </div>

        {error && <div className="management-message error" role="alert">{error}</div>}
        {success && <div className="management-message success" role="status">{success}</div>}

        <button
          type="submit"
          className="management-submit-button"
          disabled={submitting}
        >
          {submitting ? 'Issuing...' : 'Issue Challan'}
        </button>
      </form>
    </div>
  );
};

export const ChallanRecords = ({
  challans,
  onPaid,
}: {
  challans: OfficerChallan[];
  onPaid: () => void;
}) => {
  const [search, setSearch] = useState('');
  const [payingId, setPayingId] = useState('');
  const [error, setError] = useState('');

  const handleMarkPaid = async (challanId: string) => {
    if (!window.confirm('Are you sure you want to mark this challan as paid?')) {
      return;
    }

    setError('');
    setPayingId(challanId);

    try {
      await api.patch(`/challans/${challanId}/pay`);
      onPaid();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Unable to update payment status.'
      );
    } finally {
      setPayingId('');
    }
  };

  const query = normalizeRegistration(search);
  const matches = challans.filter((challan) =>
    (challan.registrationNumber ?? '').includes(query)
  );

  return (
    <div className="challan-management">
      <div className="vehicle-search">
        <Search size={17} />
        <input
          type="text"
          aria-label="Search by vehicle number"
          placeholder="Search by vehicle number..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <div className="management-list-card">
        <div className="management-card-heading">
          <h3>Challan Records</h3>
          <p>{matches.length} challan record(s) found</p>
        </div>

        {error && <div className="management-message error" role="alert">{error}</div>}

        {matches.length === 0 ? (
          <div className="management-empty">
            {challans.length
              ? 'No challans match that vehicle number.'
              : 'No challans have been issued yet.'}
          </div>
        ) : (
          <div className="management-table-wrapper">
            <table className="management-table">
              <thead>
                <tr>
                  <th>Challan Number</th>
                  <th>Vehicle</th>
                  <th>Driver</th>
                  <th>Violation</th>
                  <th>Fine</th>
                  <th>Issued On</th>
                  <th>Due Date</th>
                  <th>Payment</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {matches.map((challan) => (
                  <tr key={challan._id}>
                    <td>{challan.challanNumber}</td>
                    <td>
                      <span className="plate">{challan.registrationNumber}</span>
                    </td>
                    <td>{challan.driverName}</td>
                    <td>
                      {violationLabel(challan.violationType)} — {challan.location}
                    </td>
                    <td>{formatAmount(challan.fineAmount)}</td>
                    <td>{formatDate(challan.issuedAt)}</td>
                    <td>{formatDate(challan.dueDate)}</td>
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
                          {payingId === challan._id ? 'Updating...' : 'Mark Paid'}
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
