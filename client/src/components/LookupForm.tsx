import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';

import { normalizeRegistration } from '../lib/challans';
import './LookupForm.css';

/** The only thing a vehicle owner has to do: type the number plate. */
const LookupForm = ({ initialValue = '' }: { initialValue?: string }) => {
  const navigate = useNavigate();
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const registration = normalizeRegistration(value);

    if (registration.length < 4 || registration.length > 12) {
      setError('Enter a full vehicle number, for example PB10AB1234.');
      return;
    }

    setError('');
    navigate(`/check/${registration}`);
  };

  return (
    <form className="lookup-form" onSubmit={handleSubmit} noValidate>
      <div className="lookup-row">
        <input
          type="text"
          aria-label="Vehicle number"
          placeholder="Vehicle number"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          maxLength={16}
        />
        <button type="submit" className="btn btn-ink">
          Check challans <Search size={17} />
        </button>
      </div>
      {error && (
        <p className="lookup-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
};

export default LookupForm;
