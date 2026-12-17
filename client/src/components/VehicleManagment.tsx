
import { useEffect, useState, type FormEvent } from 'react';
import { Plus, RefreshCw, Search, X } from 'lucide-react';

import api from '../api/axios';

interface Vehicle {
  _id: string;
  registrationNumber: string;
  vehicleType: string;
  make: string;
  model: string;
  color?: string;
  owner: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
  } | string;
}

interface UserOption {
  _id: string;
  name: string;
  email: string;
  phone?: string;
}

interface VehicleManagementProps {
  onVehicleCreated: () => void;
}

const VehicleManagement = ({
  onVehicleCreated,
}: VehicleManagementProps) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [users, setUsers] = useState<UserOption[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    registrationNumber: '',
    vehicleType: 'motorcycle',
    make: '',
    model: '',
    color: '',
    owner: '',
  });

  const fetchData = async () => {
    setLoading(true);
    setError('');

    try {
      const [vehicleResponse, userResponse] = await Promise.all([
        api.get('/vehicles'),
        api.get('/users'),
      ]);

      setVehicles(vehicleResponse.data.vehicles || []);
      setUsers(userResponse.data.users || []);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Unable to load vehicle information.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateField = (
    field: keyof typeof form,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!form.owner) {
      setError('Please select a vehicle owner.');
      return;
    }

    setSubmitting(true);

    try {
      await api.post('/vehicles', {
        ...form,
        registrationNumber: form.registrationNumber
          .trim()
          .toUpperCase()
          .replace(/\s+/g, ''),
        make: form.make.trim(),
        model: form.model.trim(),
        color: form.color.trim(),
      });

      setSuccess('Vehicle registered successfully.');

      setForm({
        registrationNumber: '',
        vehicleType: 'motorcycle',
        make: '',
        model: '',
        color: '',
        owner: '',
      });

      setShowForm(false);

      await fetchData();
      onVehicleCreated();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Unable to register vehicle. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const filteredVehicles = vehicles.filter((vehicle) => {
    const ownerName =
      typeof vehicle.owner === 'object'
        ? vehicle.owner?.name || ''
        : '';

    const searchText = [
      vehicle.registrationNumber,
      vehicle.make,
      vehicle.model,
      vehicle.vehicleType,
      ownerName,
    ]
      .join(' ')
      .toLowerCase();

    return searchText.includes(search.toLowerCase());
  });

  return (
    <section className="vehicle-management">
      <div className="vehicle-toolbar">
        <div className="vehicle-search">
          <Search size={17} />
          <input
            type="text"
            placeholder="Search registration, model or owner..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="vehicle-toolbar-actions">
          <button
            className="vehicle-secondary-button"
            onClick={fetchData}
            disabled={loading}
            type="button"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="vehicle-primary-button"
            onClick={() => {
              setShowForm(!showForm);
              setError('');
              setSuccess('');
            }}
            type="button"
          >
            {showForm ? <X size={17} /> : <Plus size={17} />}
            {showForm ? 'Close Form' : 'Register Vehicle'}
          </button>
        </div>
      </div>

      {error && (
        <div className="vehicle-message error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="vehicle-message success" role="status">
          {success}
        </div>
      )}

      {showForm && (
        <div className="vehicle-form-card">
          <div className="vehicle-form-heading">
            <div>
              <h3>Register a vehicle</h3>
              <p>Enter the vehicle and owner information.</p>
            </div>
          </div>

          {users.length === 0 ? (
            <div className="vehicle-message error">
              No active normal-user accounts were found.
              Register a user account before adding a vehicle.
            </div>
          ) : (
            <form
              className="vehicle-form"
              onSubmit={handleSubmit}
            >
              <div className="vehicle-form-grid">
                <div className="vehicle-field">
                  <label htmlFor="registrationNumber">
                    Registration Number *
                  </label>
                  <input
                    id="registrationNumber"
                    value={form.registrationNumber}
                    onChange={(event) =>
                      updateField(
                        'registrationNumber',
                        event.target.value
                      )
                    }
                    placeholder="e.g. CH01AB1234"
                    required
                  />
                </div>

                <div className="vehicle-field">
                  <label htmlFor="vehicleType">
                    Vehicle Type *
                  </label>
                  <select
                    id="vehicleType"
                    value={form.vehicleType}
                    onChange={(event) =>
                      updateField('vehicleType', event.target.value)
                    }
                    required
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

                <div className="vehicle-field">
                  <label htmlFor="make">Manufacturer *</label>
                  <input
                    id="make"
                    value={form.make}
                    onChange={(event) =>
                      updateField('make', event.target.value)
                    }
                    placeholder="e.g. Honda"
                    required
                  />
                </div>

                <div className="vehicle-field">
                  <label htmlFor="model">Model *</label>
                  <input
                    id="model"
                    value={form.model}
                    onChange={(event) =>
                      updateField('model', event.target.value)
                    }
                    placeholder="e.g. Shine"
                    required
                  />
                </div>

                <div className="vehicle-field">
                  <label htmlFor="color">Color</label>
                  <input
                    id="color"
                    value={form.color}
                    onChange={(event) =>
                      updateField('color', event.target.value)
                    }
                    placeholder="e.g. Black"
                  />
                </div>

                <div className="vehicle-field">
                  <label htmlFor="owner">Vehicle Owner *</label>
                  <select
                    id="owner"
                    value={form.owner}
                    onChange={(event) =>
                      updateField('owner', event.target.value)
                    }
                    required
                  >
                    <option value="">Select an owner</option>

                    {users.map((user) => (
                      <option key={user._id} value={user._id}>
                        {user.name} ({user.email})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="vehicle-form-actions">
                <button
                  type="button"
                  className="vehicle-secondary-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="vehicle-primary-button"
                  disabled={submitting}
                >
                  {submitting ? 'Registering...' : 'Save Vehicle'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      <div className="vehicle-list-heading">
        <div>
          <h3>Vehicle Records</h3>
          <p>
            {vehicles.length} registered vehicle
            {vehicles.length === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="dashboard-loading">
          Loading vehicle records...
        </div>
      ) : (
        <div className="dashboard-table-wrapper">
          <table className="dashboard-table vehicle-table">
            <thead>
              <tr>
                <th>Registration Number</th>
                <th>Vehicle</th>
                <th>Type</th>
                <th>Owner</th>
                <th>Owner Email</th>
              </tr>
            </thead>

            <tbody>
              {filteredVehicles.map((vehicle) => {
                const owner =
                  typeof vehicle.owner === 'object'
                    ? vehicle.owner
                    : null;

                return (
                  <tr key={vehicle._id}>
                    <td>
                      <span className="plate">{vehicle.registrationNumber}</span>
                    </td>

                    <td>
                      {vehicle.make} {vehicle.model}
                    </td>

                    <td>
                      <span className="vehicle-type-label">
                        {vehicle.vehicleType}
                      </span>
                    </td>

                    <td>{owner?.name || '—'}</td>
                    <td>{owner?.email || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {!filteredVehicles.length && (
            <div className="empty-state">
              {vehicles.length
                ? 'No vehicles match your search.'
                : 'No registered vehicles found.'}
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default VehicleManagement;
