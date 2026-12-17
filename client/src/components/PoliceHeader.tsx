
import { Bell, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface PoliceHeaderProps {
  title: string;
  description: string;
}

const PoliceHeader = ({
  title,
  description,
}: PoliceHeaderProps) => {
  const { user } = useAuth();

  return (
    <header className="police-header">
      <div className="header-page-info">
        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      <div className="header-user">
        <div className="header-notification" title="Notifications">
          <Bell size={19} />
        </div>

        <div className="header-user-details">
          <strong>{user?.name || 'Police Officer'}</strong>
          <span>Police Officer</span>
        </div>

        <div className="header-avatar">
          <ShieldCheck size={20} />
        </div>
      </div>
    </header>
  );
};

export default PoliceHeader;
