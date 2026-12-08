import { createContext, useContext, useState } from 'react';

// AuthContext stores the logged-in customer, the JWT token and the role.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Read any previously saved session from localStorage (so a refresh keeps you logged in).
  const [customer, setCustomer] = useState(() => {
    const saved = localStorage.getItem('swiftparcel_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState(() => localStorage.getItem('swiftparcel_token') || '');

  const role = customer ? customer.role : null;

  function login(userData, jwtToken) {
    setCustomer(userData);
    setToken(jwtToken);
    localStorage.setItem('swiftparcel_user', JSON.stringify(userData));
    localStorage.setItem('swiftparcel_token', jwtToken);
  }

  function logout() {
    setCustomer(null);
    setToken('');
    localStorage.removeItem('swiftparcel_user');
    localStorage.removeItem('swiftparcel_token');
  }

  // Used after the Account page saves a profile change, so the navbar
  // and the rest of the app immediately show the new details.
  function updateUser(userData) {
    setCustomer(userData);
    localStorage.setItem('swiftparcel_user', JSON.stringify(userData));
  }

  const value = { customer, token, role, login, logout, updateUser };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Small custom hook so components can write: const { token } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
