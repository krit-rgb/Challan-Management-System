
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import api from '../api/axios';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'police' | 'user';
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    phone?: string
  ) => Promise<void>;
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
        setUser(normalizeUser(response.data.user));
        setToken(savedToken);
      } catch {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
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

  const register = async (
    name: string,
    email: string,
    password: string,
    phone?: string
  ) => {
    const response = await api.post('/auth/register', {
      name,
      email,
      password,
      phone,
    });

    const { token: newToken, user: registeredUser } = response.data;

    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(normalizeUser(registeredUser));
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
        register,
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
