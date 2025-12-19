import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

interface AuthContextType {
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Tên chìa khóa thống nhất
const KEY = 'weather_pro_token';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Kiểm tra chìa khóa khi vừa vào web
    if (localStorage.getItem(KEY)) setIsAuthenticated(true);
  }, []);

  const login = () => {
    localStorage.setItem(KEY, 'true');
    setIsAuthenticated(true);
  };

  const logout = () => {
    // 1. Xóa chìa khóa
    localStorage.removeItem(KEY);
    setIsAuthenticated(false);
    
    // 2. QUAN TRỌNG: Ép trình duyệt tải lại trang về Login
    // Sửa dứt điểm lỗi "đứng yên"
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth error');
  return context;
};