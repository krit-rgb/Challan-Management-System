
import {
  LayoutDashboard,
  CarFront,
  AlertTriangle,
  FileText,
  LogOut,
  ShieldCheck,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

interface PoliceSidebarProps {
  activeSection: string;
  onNavigate: (section: string) => void;
}

const PoliceSidebar = ({
  activeSection,
  onNavigate,
}: PoliceSidebarProps) => {
  const { logout } = useAuth();

  const navigation = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'vehicles', label: 'Vehicles', icon: CarFront },
    { id: 'violations', label: 'Violations', icon: AlertTriangle },
    { id: 'challans', label: 'Challans', icon: FileText },
  ];

  return (
    <aside className="police-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <ShieldCheck size={23} />
        </div>

        <div>
          <h2>Traffic Management</h2>
          <span>Police Portal</span>
        </div>
      </div>

      <div className="sidebar-label">MAIN MENU</div>

      <nav className="sidebar-navigation">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              className={`sidebar-link ${
                activeSection === item.id ? 'active' : ''
              }`}
              onClick={() => onNavigate(item.id)}
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <button
          className="sidebar-link logout-link"
          onClick={logout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default PoliceSidebar;
