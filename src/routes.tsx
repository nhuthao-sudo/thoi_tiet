import { 
  createRouter, 
  createRoute, 
  createRootRoute, 
  Outlet, 
  redirect 
} from '@tanstack/react-router';

// --- IMPORT TẤT CẢ CÁC TRANG ---
import { Dashboard } from '@/pages/Dashboard';
import { Login } from '@/pages/Login';
import { WeatherMap } from '@/pages/WeatherMap';
import { News } from '@/pages/News';
import { Profile } from '@/pages/Profile';
import { Admin } from '@/pages/Admin'; 
import { Alerts } from '@/pages/Alerts'; // <--- 1. IMPORT TRANG ALERTS



// 1. Root Route (Khung sườn chính)
const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

// --- HÀM BẢO VỆ (Middleware) ---
// Nếu chưa có token thì đá về trang Login ngay
const authCheck = () => {
  if (!localStorage.getItem('weather_pro_token')) {
    throw redirect({ to: '/login' });
  }
};

// 2. Định nghĩa các Route con

// -> Trang chủ (Dashboard)
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: Dashboard,
  beforeLoad: authCheck, 
});

// -> Trang Đăng nhập
const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: Login,
  beforeLoad: () => {
    if (localStorage.getItem('weather_pro_token')) {
      throw redirect({ to: '/' });
    }
  }
});

// -> Trang Chất lượng không khí (Giữ nguyên logic cũ của bạn)
const airQualityRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/air-quality',
  beforeLoad: authCheck,
  validateSearch: (search: Record<string, unknown>) => ({
    lat: Number(search.lat || 0),
    lon: Number(search.lon || 0),
    city: String(search.city || ''),
  }),
});

// -> Trang Bản đồ
const weatherMapRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/map',
  component: WeatherMap,
  beforeLoad: authCheck,
});

// -> Trang Tin tức
const newsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/news',
  component: News,
  beforeLoad: authCheck,
});

// -> Trang Hồ sơ
const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/profile',
  component: Profile,
  beforeLoad: authCheck,
});

// -> Trang Cảnh báo (MỚI THÊM)
const alertsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/alerts',
  component: Alerts,
  beforeLoad: authCheck, // Yêu cầu đăng nhập
});

// -> Trang Quản trị (Admin)
const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  component: Admin,
  beforeLoad: authCheck, 
});

// 3. Gom tất cả vào Cây Route
const routeTree = rootRoute.addChildren([
  indexRoute,       // /
  loginRoute,       // /login
  airQualityRoute,  // /air-quality
  weatherMapRoute,  // /map
  newsRoute,        // /news
  profileRoute,     // /profile
  adminRoute,       // /admin
  alertsRoute       // /alerts (Mới thêm vào đây)
]);

// 4. Tạo Router
export const router = createRouter({ routeTree });

// 5. Khai báo kiểu dữ liệu cho TypeScript
declare module '@tanstack/react-router' {
  interface Register { router: typeof router; }
}