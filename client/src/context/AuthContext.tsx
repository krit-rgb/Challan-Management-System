
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import api, { SESSION_EXPIRED } from '../api/axios';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'police';
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);
const normalizeUser = (data: any): User => {
  const userData = data.user ?? data;

  return {
    id: userData.id ?? userData._id,
    name: userData.name,
    email: userData.email,
    phone: userData.phone,
    role: userData.role,
  };
};

export const AuthProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(
    localStorage.getItem('token')
  );
  const [loading, setLoading] = useState(true);

  // Restore the logged-in user when the application opens.
  useEffect(() => {
    const restoreSession = async () => {
      const savedToken = localStorage.getItem('token');

      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get('/auth/me');
        const restored = normalizeUser(response.data.user);

        // Drop sessions left over from the old vehicle-owner accounts.
        if (restored.role !== 'police') {
          localStorage.removeItem('token');
          throw new Error('Not an officer session');
        }

        setUser(restored);
        setToken(savedToken);
      } catch {
        // A rejected token is cleared by the API client. Anything else, such as
        // the server being unreachable, keeps it so a reload can restore it.
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  useEffect(() => {
    const endSession = () => {
      setToken(null);
      setUser(null);
    };

    window.addEventListener(SESSION_EXPIRED, endSession);
    return () => window.removeEventListener(SESSION_EXPIRED, endSession);
  }, []);

  const login = async (email: string, password: string) => {
    const response = await api.post('/auth/login', {
      email,
      password,
    });

    const { token: newToken, user: loggedInUser } = response.data;

    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(normalizeUser(loggedInUser));
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used inside an AuthProvider'
    );
  }

  return context;
};
