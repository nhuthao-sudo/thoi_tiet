import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ThemeToggle } from '@/components/ThemeToggle';
import toast, { Toaster } from 'react-hot-toast';
import { 
  Users, Newspaper, Settings, LogOut, Search, Trash2, Plus, Edit, 
  Shield, Activity, Bell, Save, Server, Globe, Lock, 
  RefreshCcw, AlertTriangle, Check, Database, X, Image, UserX, LogOutIcon, Upload
} from 'lucide-react';

// Types
interface User {
  id: number;
  name: string;
  email: string;
  role: 'User' | 'Admin';
  status: 'Active' | 'Blocked';
  joinDate: string;
  password?: string;
}

interface News {
  id: number;
  title: string;
  date: string;
  views: number;
  category: string;
  summary?: string;
  author?: string;
  hot?: boolean;
  image?: string;
}

interface Notification {
  id: number;
  text: string;
  time: string;
  read: boolean;
  type: 'alert' | 'info' | 'success' | 'warning';
}

interface SystemConfig {
  appName: string;
  defaultCity: string;
  apiKey: string;
  maintenanceMode: boolean;
  allowRegistration: boolean;
  cacheDuration: number;
}

// Helper function to get app base URL
const getAppBaseUrl = () => {
  if (typeof window !== 'undefined') {
    const { protocol, hostname, port } = window.location;
    const basePort = port ? `:${port}` : '';
    return `${protocol}//${hostname}${basePort}`;
  }
  return '';
};

// LocalStorage keys
const STORAGE_KEYS = {
  USERS: 'admin_users',
  NEWS: 'admin_news',
  NOTIFICATIONS: 'admin_notifications',
  CONFIG: 'admin_config',
  USER_TOKEN: 'weather_pro_token',
  USER_ROLE: 'user_role',
  USER_EMAIL: 'user_email',
  USER_NAME: 'user_name',
  UPLOADED_IMAGES: 'uploaded_images', // Thêm key mới để lưu ảnh upload
};

// Notification helper functions
const getTimeAgo = (dateString: string): string => {
  if (dateString === "Vừa xong") return dateString;
  
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Vừa xong";
  if (diffMins < 60) return `${diffMins} phút trước`;
  if (diffHours < 24) return `${diffHours} giờ trước`;
  if (diffDays < 7) return `${diffDays} ngày trước`;
  
  return date.toLocaleDateString('vi-VN');
};

// Toast configuration
const toastConfig = {
  success: {
    icon: '✅',
    style: {
      background: '#10b981',
      color: 'white',
    },
  },
  error: {
    icon: '❌',
    style: {
      background: '#ef4444',
      color: 'white',
    },
  },
  info: {
    icon: 'ℹ️',
    style: {
      background: '#3b82f6',
      color: 'white',
    },
  },
  warning: {
    icon: '⚠️',
    style: {
      background: '#f59e0b',
      color: 'white',
    },
  },
};

export const Admin = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('users');
  const [mounted, setMounted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [appBaseUrl, setAppBaseUrl] = useState('');

  // --- MODAL STATES ---
  const [showUserModal, setShowUserModal] = useState(false);
  const [showNewsModal, setShowNewsModal] = useState(false);
  const [showEditNewsModal, setShowEditNewsModal] = useState(false);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  
  // --- CONFIRMATION MODALS ---
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showDeleteUserConfirm, setShowDeleteUserConfirm] = useState<User | null>(null);
  const [showDeleteNewsConfirm, setShowDeleteNewsConfirm] = useState<News | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showClearCacheConfirm, setShowClearCacheConfirm] = useState(false);
  const [showResetNewsConfirm, setShowResetNewsConfirm] = useState(false);
  
  // Form states
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'User' as 'User' | 'Admin',
    status: 'Active' as 'Active' | 'Blocked'
  });
  
  const [newNews, setNewNews] = useState({
    title: '',
    category: 'Thời tiết',
    summary: '',
    author: '',
    image: '',
    hot: false
  });
  
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingNews, setEditingNews] = useState<News | null>(null);

  // --- QUẢN LÝ THÔNG BÁO (NOTIFICATION STATE) ---
  const [showNotif, setShowNotif] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((notif: Notification) => ({
          ...notif,
          time: getTimeAgo(notif.time)
        }));
      } catch (error) {
        console.error('Lỗi khi đọc notifications từ localStorage:', error);
      }
    }
    return [
      { id: 1, text: "Server quá tải CPU 90%", time: "5 phút trước", read: false, type: 'alert' },
      { id: 2, text: "User mới: NguyenVanA", time: "10 phút trước", read: false, type: 'info' },
      { id: 3, text: "Đã sao lưu dữ liệu", time: "1 giờ trước", read: true, type: 'success' },
      { id: 4, text: "Cập nhật API thời tiết", time: "Yesterday", read: true, type: 'info' },
      { id: 5, text: "Hệ thống hoạt động ổn định", time: "2 giờ trước", read: false, type: 'success' },
      { id: 6, text: "Cảnh báo: Sắp hết dung lượng lưu trữ", time: "6 giờ trước", read: false, type: 'warning' },
    ];
  });
  const notifRef = useRef<HTMLDivElement>(null);

  // --- HÀM LẤY DANH SÁCH USERS TỪ LOCALSTORAGE ---
  const getUsersFromStorage = useCallback(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USERS);
      const users = saved ? JSON.parse(saved) : [];
      
      const hasAdmin = users.some((u: User) => u.email === 'admin@weather.com');
      if (!hasAdmin) {
        const adminUser: User = { 
          id: 1, 
          name: 'Administrator', 
          email: 'admin@weather.com', 
          role: 'Admin', 
          status: 'Active', 
          joinDate: '10/10/2024',
          password: 'admin123'
        };
        users.unshift(adminUser);
      }
      
      const hasDemoUser = users.some((u: User) => u.email === 'user@gmail.com');
      if (!hasDemoUser) {
        const demoUser: User = { 
          id: 2, 
          name: 'Nguyễn Văn A', 
          email: 'user@gmail.com', 
          role: 'User', 
          status: 'Active', 
          joinDate: '20/11/2024',
          password: '123456'
        };
        users.push(demoUser);
      }
      
      return users;
    } catch (error) {
      console.error('Lỗi khi đọc users từ localStorage:', error);
      return [
        { id: 1, name: 'Administrator', email: 'admin@weather.com', role: 'Admin', status: 'Active', joinDate: '10/10/2024' },
        { id: 2, name: 'Nguyễn Văn A', email: 'user@gmail.com', role: 'User', status: 'Active', joinDate: '20/11/2024' },
      ];
    }
  }, []);

  // --- DỮ LIỆU USER & NEWS ---
  const [users, setUsers] = useState<User[]>(() => {
    return getUsersFromStorage();
  });

  const [news, setNews] = useState<News[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.NEWS);
    return saved ? JSON.parse(saved) : [
      { 
        id: 1, 
        title: 'Siêu bão cấp 12 sắp đổ bộ', 
        date: '10/12/2025', 
        views: 1200, 
        category: 'Bão lũ',
        summary: 'Cơn bão mạnh nhất trong 20 năm qua đang tiến vào vùng biển Đông, dự kiến sẽ ảnh hưởng trực tiếp đến các tỉnh miền Trung trong 48 giờ tới.',
        author: 'Phòng Khí tượng Thủy văn',
        hot: true,
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1000&auto=format&fit=crop'
      },
      { 
        id: 2, 
        title: 'Hà Nội đón đợt không khí lạnh tăng cường, nhiệt độ giảm sâu', 
        date: '09/12/2025', 
        views: 850, 
        category: 'Không khí lạnh',
        summary: 'Người dân thủ đô cần chuẩn bị áo ấm khi nhiệt độ dự kiến xuống dưới 12 độ C vào ban đêm trong đợt rét đậm này.',
        author: 'Nguyễn Văn A',
        hot: false,
        image: 'https://images.unsplash.com/photo-1485433592409-9018bf0856bf?q=80&w=1000&auto=format&fit=crop'
      },
      { 
        id: 3, 
        title: 'Miền Nam bước vào mùa khô, nguy cơ cháy rừng cao', 
        date: '12/12/2025', 
        views: 1356, 
        category: 'Khí hậu',
        summary: 'Các tỉnh Tây Nguyên và Nam Bộ đối mặt với nguy cơ cháy rừng ở mức cực kỳ nguy hiểm do độ ẩm giảm sâu dưới 40%.',
        author: 'Trần Thị B',
        hot: true,
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1000&auto=format&fit=crop'
      },
      { 
        id: 4, 
        title: 'Nắng nóng bất thường tại miền Bắc giữa mùa đông', 
        date: '08/12/2025', 
        views: 920, 
        category: 'Thời tiết',
        summary: 'Nhiệt độ tại Hà Nội bất ngờ tăng lên 28 độ C vào giữa tháng 12, ghi nhận mức cao kỷ lục trong 10 năm qua.',
        author: 'Lê Văn C',
        hot: false,
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1000&auto=format&fit=crop'
      },
      { 
        id: 5, 
        title: 'Mưa lớn diện rộng tại các tỉnh Trung Bộ', 
        date: '07/12/2025', 
        views: 760, 
        category: 'Mưa lũ',
        summary: 'Dự báo mưa từ 100-200mm tại các tỉnh từ Thừa Thiên Huế đến Khánh Hòa trong 24 giờ tới, nguy cơ ngập lụt cục bộ.',
        author: 'Phòng Dự báo Khí tượng',
        hot: false,
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1000&auto=format&fit=crop'
      },
    ];
  });

  // --- STATE CẤU HÌNH ---
  const [config, setConfig] = useState<SystemConfig>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CONFIG);
    return saved ? JSON.parse(saved) : {
      appName: 'Weather Pro',
      defaultCity: 'Hanoi',
      apiKey: '**************************',
      maintenanceMode: false,
      allowRegistration: true,
      cacheDuration: 15
    };
  });

  // Hàm lưu dữ liệu vào localStorage
  const saveToLocalStorage = useCallback((key: string, data: any) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error(`Lỗi khi lưu vào localStorage (${key}):`, error);
      toast.error('Lỗi khi lưu dữ liệu vào localStorage');
    }
  }, []);

  // Hàm lưu tất cả dữ liệu
  const saveAllData = useCallback(() => {
    saveToLocalStorage(STORAGE_KEYS.USERS, users);
    saveToLocalStorage(STORAGE_KEYS.NEWS, news);
    saveToLocalStorage(STORAGE_KEYS.NOTIFICATIONS, notifications);
    saveToLocalStorage(STORAGE_KEYS.CONFIG, config);
  }, [users, news, notifications, config, saveToLocalStorage]);

  // Đóng menu khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotif(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Tự động lưu khi có thay đổi
  useEffect(() => {
    if (mounted) {
      saveAllData();
    }
  }, [users, news, notifications, config, mounted, saveAllData]);

  // Khởi động component
  useEffect(() => {
    setMounted(true);
    const role = localStorage.getItem(STORAGE_KEYS.USER_ROLE);
    const token = localStorage.getItem(STORAGE_KEYS.USER_TOKEN);
    
    // Kiểm tra quyền admin
    if (role !== 'ADMIN' || !token) {
      toast.error("Bạn không có quyền truy cập trang Admin!");
      setTimeout(() => {
        window.location.href = '/login';
      }, 1000);
      return;
    }
    
    const loadedUsers = getUsersFromStorage();
    setUsers(loadedUsers);
    setAppBaseUrl(getAppBaseUrl());
    
    // Thêm notification chào mừng
    const welcomeNotification: Notification = {
      id: Date.now(),
      text: "Chào mừng đến với trang quản trị!",
      time: "Vừa xong",
      read: false,
      type: 'info'
    };
    setNotifications(prev => [welcomeNotification, ...prev]);
    
    // Hiển thị toast chào mừng
    toast.success('Chào mừng quản trị viên!', {
      icon: '👋',
      duration: 3000,
    });
    
    // Update notification times
    const interval = setInterval(() => {
      setNotifications(prev =>
        prev.map(notif => ({
          ...notif,
          time: getTimeAgo(notif.time)
        }))
      );
    }, 60000);
    
    return () => clearInterval(interval);
  }, [getUsersFromStorage]);

  const unreadCount = notifications.filter(n => !n.read).length;
  
  const markAllRead = useCallback(() => {
    const updatedNotifications = notifications.map(n => ({...n, read: true}));
    setNotifications(updatedNotifications);
    saveToLocalStorage(STORAGE_KEYS.NOTIFICATIONS, updatedNotifications);
    toast.success('Đã đánh dấu tất cả thông báo là đã đọc');
  }, [notifications, saveToLocalStorage]);
  
  const clearAll = useCallback(() => { 
    // Sử dụng modal confirm thay vì alert
    setShowLogoutConfirm(false);
    if(notifications.length === 0) {
      toast.error('Không có thông báo để xóa');
      return;
    }
    
    const confirmClear = () => {
      setNotifications([]);
      saveToLocalStorage(STORAGE_KEYS.NOTIFICATIONS, []);
      toast.success('Đã xóa tất cả thông báo');
    };
    
    // Hiển thị custom confirm
    toast.custom((t) => (
      <div className="glass-card rounded-2xl p-6 max-w-md">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-gradient-to-br from-red-500/20 to-red-600/20 rounded-full">
            <Trash2 size={24} className="text-red-400"/>
          </div>
          <div>
            <h3 className="font-bold text-xl text-white">Xóa thông báo?</h3>
            <p className="text-sm text-slate-400">Bạn sẽ xóa {notifications.length} thông báo</p>
          </div>
        </div>
        <p className="text-slate-300 mb-6">Thao tác này không thể hoàn tác. Tất cả thông báo sẽ bị xóa vĩnh viễn.</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={() => toast.dismiss(t.id)}
            className="px-4 py-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
          >
            Hủy
          </button>
          <button
            onClick={() => {
              confirmClear();
              toast.dismiss(t.id);
            }}
            className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 rounded-lg font-medium text-white transition-all"
          >
            Xóa tất cả
          </button>
        </div>
      </div>
    ), {
      duration: Infinity,
    });
  }, [notifications, saveToLocalStorage]);

  const markAsRead = useCallback((id: number) => {
    setNotifications(prev =>
      prev.map(n =>
        n.id === id ? { ...n, read: true } : n
      )
    );
  }, []);

  const handleLogout = () => { 
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    localStorage.removeItem(STORAGE_KEYS.USER_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER_ROLE);
    localStorage.removeItem(STORAGE_KEYS.USER_EMAIL);
    localStorage.removeItem(STORAGE_KEYS.USER_NAME);
    
    toast.loading('Đang đăng xuất...');
    setTimeout(() => {
      toast.dismiss();
      window.location.href = '/login';
    }, 500);
  };
  
  // --- USER FUNCTIONS ---
  const handleDeleteUser = useCallback((user: User) => { 
    setShowDeleteUserConfirm(user);
  }, []);

  const confirmDeleteUser = useCallback(() => {
    if (!showDeleteUserConfirm) return;
    
    const userToDelete = showDeleteUserConfirm;
    
    if (userToDelete.email === 'admin@weather.com') {
      toast.error("Không thể xóa tài khoản Admin chính!");
      setShowDeleteUserConfirm(null);
      return;
    }
    
    const updatedUsers = users.filter(u => u.id !== userToDelete.id);
    setUsers(updatedUsers);
    setShowDeleteUserConfirm(null);
    
    // Thêm thông báo
    const newNotification: Notification = {
      id: Date.now(),
      text: `Đã xóa user: ${userToDelete.name}`,
      time: new Date().toISOString(),
      read: false,
      type: 'info'
    };
    const updatedNotifications = [newNotification, ...notifications];
    setNotifications(updatedNotifications);
    
    // Hiển thị toast
    toast.success(`Đã xóa user "${userToDelete.name}" thành công`, {
      icon: '🗑️',
      duration: 3000,
    });
  }, [showDeleteUserConfirm, users, notifications]);

  const handleAddNewUser = () => {
    setNewUser({
      name: '',
      email: '',
      role: 'User',
      status: 'Active'
    });
    setShowUserModal(true);
  };

  const handleSubmitNewUser = useCallback(() => {
    if (!newUser.name.trim() || !newUser.email.trim()) {
      toast.error("Vui lòng nhập đầy đủ thông tin!");
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newUser.email.trim())) {
      toast.error("Email không hợp lệ!");
      return;
    }
    
    const emailExists = users.some(u => u.email === newUser.email.trim());
    if (emailExists) {
      toast.error("Email này đã được đăng ký! Vui lòng sử dụng email khác.");
      return;
    }

    const user: User = { 
      id: Date.now(), 
      name: newUser.name.trim(), 
      email: newUser.email.trim(), 
      role: newUser.role, 
      status: newUser.status, 
      joinDate: new Date().toLocaleDateString('vi-VN'),
      password: '123456'
    };
    
    const updatedUsers = [...users, user];
    setUsers(updatedUsers);
    setShowUserModal(false);
    setNewUser({ name: '', email: '', role: 'User', status: 'Active' });
    
    // Thêm thông báo
    const newNotification: Notification = {
      id: Date.now(),
      text: `User mới: ${user.name} đã được thêm`,
      time: new Date().toISOString(),
      read: false,
      type: 'info'
    };
    const updatedNotifications = [newNotification, ...notifications];
    setNotifications(updatedNotifications);
    
    // Hiển thị toast
    toast.success(
      <div>
        <div className="font-bold">✅ Đã thêm user thành công!</div>
        <div className="text-sm">Tên: {user.name}</div>
        <div className="text-sm">Email: {user.email}</div>
        <div className="text-sm mt-1">Mật khẩu mặc định: <span className="font-bold">123456</span></div>
      </div>,
      {
        duration: 5000,
        icon: '👤',
      }
    );
  }, [newUser, users, notifications]);

  const handleUpdateUser = useCallback((id: number) => {
    const user = users.find(u => u.id === id);
    if (user) {
      setEditingUser({...user});
      setShowEditUserModal(true);
    }
  }, [users]);

  const handleSubmitUpdateUser = useCallback(() => {
    if (editingUser) {
      if (!editingUser.name.trim() || !editingUser.email.trim()) {
        toast.error("Vui lòng nhập đầy đủ thông tin!");
        return;
      }
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(editingUser.email.trim())) {
        toast.error("Email không hợp lệ!");
        return;
      }
      
      const emailExists = users.some(u => 
        u.email === editingUser.email.trim() && u.id !== editingUser.id
      );
      if (emailExists) {
        toast.error("Email này đã được sử dụng bởi user khác!");
        return;
      }

      const updatedUsers = users.map(u => 
        u.id === editingUser.id ? editingUser : u
      );
      setUsers(updatedUsers);
      setShowEditUserModal(false);
      setEditingUser(null);
      
      // Thêm thông báo
      const newNotification: Notification = {
        id: Date.now(),
        text: `Đã cập nhật user: ${editingUser.name}`,
        time: new Date().toISOString(),
        read: false,
        type: 'success'
      };
      const updatedNotifications = [newNotification, ...notifications];
      setNotifications(updatedNotifications);
      
      // Hiển thị toast
      toast.success(`Đã cập nhật user "${editingUser.name}" thành công`, {
        icon: '✏️',
        duration: 3000,
      });
    }
  }, [editingUser, users, notifications]);

  // --- NEWS FUNCTIONS ---
  const handleDeleteNews = useCallback((newsItem: News) => {
    setShowDeleteNewsConfirm(newsItem);
  }, []);

  const confirmDeleteNews = useCallback(() => {
    if (!showDeleteNewsConfirm) return;
    
    const newsItem = showDeleteNewsConfirm;
    const updatedNews = news.filter(n => n.id !== newsItem.id);
    setNews(updatedNews);
    setShowDeleteNewsConfirm(null);
    
    // Thêm thông báo
    const newNotification: Notification = {
      id: Date.now(),
      text: `Đã xóa tin: ${newsItem.title}`,
      time: new Date().toISOString(),
      read: false,
      type: 'info'
    };
    setNotifications(prev => [newNotification, ...prev]);
    
    // Hiển thị toast
    toast.success(`Đã xóa tin "${newsItem.title}" thành công`, {
      icon: '🗑️',
      duration: 3000,
    });
  }, [showDeleteNewsConfirm, news]);

  const handleAddNewNews = () => {
    setNewNews({
      title: '',
      category: 'Thời tiết',
      summary: '',
      author: '',
      image: '',
      hot: false
    });
    setShowNewsModal(true);
  };

  // Hàm upload ảnh
  const handleImageUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>, isEditMode = false) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Kiểm tra kích thước file (tối đa 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Kích thước ảnh quá lớn. Vui lòng chọn ảnh nhỏ hơn 5MB');
      return;
    }

    // Kiểm tra định dạng file
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error('Chỉ chấp nhận file ảnh (JPEG, PNG, JPG, GIF, WEBP)');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const imageDataUrl = e.target?.result as string;
      
      if (isEditMode && editingNews) {
        setEditingNews({...editingNews, image: imageDataUrl});
      } else {
        setNewNews({...newNews, image: imageDataUrl});
      }
      
      // Lưu ảnh vào localStorage
      const uploadedImages = JSON.parse(localStorage.getItem(STORAGE_KEYS.UPLOADED_IMAGES) || '[]');
      uploadedImages.push({
        id: Date.now(),
        dataUrl: imageDataUrl,
        filename: file.name,
        uploadDate: new Date().toISOString()
      });
      saveToLocalStorage(STORAGE_KEYS.UPLOADED_IMAGES, uploadedImages);
      
      toast.success(`Đã upload ảnh: ${file.name}`);
    };
    reader.onerror = () => {
      toast.error('Lỗi khi đọc file ảnh');
    };
    reader.readAsDataURL(file);
  }, [newNews, editingNews, saveToLocalStorage]);

  const handleSubmitNewNews = useCallback(() => {
    if (!newNews.title.trim()) {
      toast.error("Vui lòng nhập tiêu đề tin!");
      return;
    }

    const newsItem: News = {
      id: Date.now(),
      title: newNews.title,
      date: new Date().toLocaleDateString('vi-VN'),
      views: 0,
      category: newNews.category,
      summary: newNews.summary,
      author: newNews.author || 'Administrator',
      image: newNews.image || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1000&auto=format&fit=crop',
      hot: newNews.hot
    };
    const updatedNews = [...news, newsItem];
    setNews(updatedNews);
    setShowNewsModal(false);
    setNewNews({ 
      title: '', 
      category: 'Thời tiết', 
      summary: '', 
      author: '', 
      image: '',
      hot: false 
    });
    
    // Thêm thông báo
    const newNotification: Notification = {
      id: Date.now(),
      text: `Đã đăng tin mới: ${newsItem.title}`,
      time: new Date().toISOString(),
      read: false,
      type: 'success'
    };
    setNotifications(prev => [newNotification, ...prev]);
    
    // Hiển thị toast
    toast.success(
      <div>
        <div className="font-bold">📰 Đã đăng tin thành công!</div>
        <div className="text-sm">Tiêu đề: {newsItem.title}</div>
        <div className="text-sm">Danh mục: {newsItem.category}</div>
        {newsItem.hot && <div className="text-sm text-red-400 font-bold">🔥 Tin nóng</div>}
      </div>,
      {
        duration: 4000,
        icon: '📝',
      }
    );
  }, [newNews, news]);

  const handleUpdateNews = useCallback((id: number) => {
    const newsItem = news.find(n => n.id === id);
    if (newsItem) {
      setEditingNews({...newsItem});
      setShowEditNewsModal(true);
    }
  }, [news]);

  const handleSubmitUpdateNews = useCallback(() => {
    if (editingNews) {
      if (!editingNews.title.trim()) {
        toast.error("Vui lòng nhập tiêu đề tin!");
        return;
      }

      const updatedNews = news.map(n => 
        n.id === editingNews.id ? editingNews : n
      );
      setNews(updatedNews);
      setShowEditNewsModal(false);
      setEditingNews(null);
      
      // Thêm thông báo
      const newNotification: Notification = {
        id: Date.now(),
        text: `Đã cập nhật tin: ${editingNews.title}`,
        time: new Date().toISOString(),
        read: false,
        type: 'success'
      };
      setNotifications(prev => [newNotification, ...prev]);
      
      // Hiển thị toast
      toast.success(`Đã cập nhật tin "${editingNews.title}" thành công`, {
        icon: '✏️',
        duration: 3000,
      });
    }
  }, [editingNews, news]);
  
  const handleSaveConfig = useCallback(() => {
    setIsSaving(true);
    saveToLocalStorage(STORAGE_KEYS.CONFIG, config);
    
    // Thêm thông báo
    const newNotification: Notification = {
      id: Date.now(),
      text: "Đã lưu cấu hình hệ thống",
      time: new Date().toISOString(),
      read: false,
      type: 'success'
    };
    setNotifications(prev => [newNotification, ...prev]);
    
    // Hiển thị toast
    toast.promise(
      new Promise((resolve) => {
        setTimeout(() => {
          setIsSaving(false);
          resolve(true);
        }, 500);
      }),
      {
        loading: 'Đang lưu cấu hình...',
        success: (
          <div>
            <div className="font-bold">✅ Đã lưu cấu hình thành công!</div>
            <div className="text-sm">Cấu hình hệ thống đã được cập nhật</div>
          </div>
        ),
        error: 'Lỗi khi lưu cấu hình!',
      }
    );
  }, [config, saveToLocalStorage]);

  const handleClearCache = useCallback(() => {
    setShowClearCacheConfirm(true);
  }, []);

  const confirmClearCache = useCallback(() => {
    localStorage.removeItem('weather_cache');
    setShowClearCacheConfirm(false);
    
    // Thêm thông báo
    const newNotification: Notification = {
      id: Date.now(),
      text: "Đã xóa cache dữ liệu thời tiết",
      time: new Date().toISOString(),
      read: false,
      type: 'success'
    };
    setNotifications(prev => [newNotification, ...prev]);
    
    // Hiển thị toast
    toast.success(
      <div>
        <div className="font-bold">🧹 Đã xóa cache thành công!</div>
        <div className="text-sm">Dữ liệu cache thời tiết đã được làm mới</div>
      </div>,
      {
        duration: 4000,
        icon: '🔄',
      }
    );
  }, []);

  const handleResetData = useCallback(() => {
    setShowResetConfirm(true);
  }, []);

  const confirmResetData = useCallback(() => {
    const defaultUsers: User[] = [
      { 
        id: 1, 
        name: 'Administrator', 
        email: 'admin@weather.com', 
        role: 'Admin', 
        status: 'Active', 
        joinDate: '10/10/2024',
        password: 'admin123'
      },
      { 
        id: 2, 
        name: 'Nguyễn Văn A', 
        email: 'user@gmail.com', 
        role: 'User', 
        status: 'Active', 
        joinDate: '20/11/2024',
        password: '123456'
      },
    ];
    setUsers(defaultUsers);
    
    const defaultNews: News[] = [
      { 
        id: 1, 
        title: 'Siêu bão cấp 12 sắp đổ bộ', 
        date: '10/12/2025', 
        views: 1200, 
        category: 'Bão lũ',
        summary: 'Cơn bão mạnh nhất trong 20 năm qua đang tiến vào vùng biển Đông, dự kiến sẽ ảnh hưởng trực tiếp đến các tỉnh miền Trung trong 48 giờ tới.',
        author: 'Phòng Khí tượng Thủy văn',
        hot: true,
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1000&auto=format&fit=crop'
      },
      { 
        id: 2, 
        title: 'Hà Nội đón đợt không khí lạnh tăng cường, nhiệt độ giảm sâu', 
        date: '09/12/2025', 
        views: 850, 
        category: 'Không khí lạnh',
        summary: 'Người dân thủ đô cần chuẩn bị áo ấm khi nhiệt độ dự kiến xuống dưới 12 độ C vào ban đêm trong đợt rét đậm này.',
        author: 'Nguyễn Văn A',
        hot: false,
        image: 'https://images.unsplash.com/photo-1485433592409-9018bf0856bf?q=80&w=1000&auto=format&fit=crop'
      },
    ];
    setNews(defaultNews);
    
    setShowResetConfirm(false);
    
    // Thêm thông báo
    const newNotification: Notification = {
      id: Date.now(),
      text: "Đã reset dữ liệu về mặc định",
      time: new Date().toISOString(),
      read: false,
      type: 'success'
    };
    setNotifications(prev => [newNotification, ...prev]);
    
    // Hiển thị toast
    toast.success(
      <div>
        <div className="font-bold">🔄 Đã reset dữ liệu thành công!</div>
        <div className="text-sm">Tất cả dữ liệu đã được khôi phục về mặc định</div>
      </div>,
      {
        duration: 4000,
        icon: '📊',
      }
    );
  }, []);

  const confirmResetNews = useCallback(() => {
    const defaultNews: News[] = [
      { 
        id: 1, 
        title: 'Siêu bão cấp 12 sắp đổ bộ', 
        date: '10/12/2025', 
        views: 1200, 
        category: 'Bão lũ',
        summary: 'Cơn bão mạnh nhất trong 20 năm qua đang tiến vào vùng biển Đông, dự kiến sẽ ảnh hưởng trực tiếp đến các tỉnh miền Trung trong 48 giờ tới.',
        author: 'Phòng Khí tượng Thủy văn',
        hot: true,
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1000&auto=format&fit=crop'
      },
      { 
        id: 2, 
        title: 'Hà Nội đón đợt không khí lạnh tăng cường, nhiệt độ giảm sâu', 
        date: '09/12/2025', 
        views: 850, 
        category: 'Không khí lạnh',
        summary: 'Người dân thủ đô cần chuẩn bị áo ấm khi nhiệt độ dự kiến xuống dưới 12 độ C vào ban đêm trong đợt rét đậm này.',
        author: 'Nguyễn Văn A',
        hot: false,
        image: 'https://images.unsplash.com/photo-1485433592409-9018bf0856bf?q=80&w=1000&auto=format&fit=crop'
      },
    ];
    setNews(defaultNews);
    setShowResetNewsConfirm(false);
    toast.success('Đã reset tin tức về mặc định');
  }, []);

  // Modal component
  const Modal = useCallback(({ isOpen, onClose, title, children }: { 
    isOpen: boolean; 
    onClose: () => void; 
    title: string; 
    children: React.ReactNode;
  }) => {
    if (!isOpen) return null;
    
    return (
      <div 
        className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn"
        onClick={onClose}
      >
        <div 
          className="glass-card rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto animate-slideUp"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white">{title}</h3>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors"
                aria-label="Đóng"
              >
                <X size={20} />
              </button>
            </div>
            {children}
          </div>
        </div>
      </div>
    );
  }, []);

  // Confirmation Modal component
  const ConfirmationModal = useCallback(({ 
    isOpen, 
    onClose, 
    onConfirm,
    title,
    message,
    confirmText = "Xác nhận",
    cancelText = "Hủy",
    type = "warning",
    icon: Icon = AlertTriangle
  }: { 
    isOpen: boolean; 
    onClose: () => void; 
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    type?: 'warning' | 'danger' | 'info' | 'success';
    icon?: React.ComponentType<{ size: number; className?: string }>;
  }) => {
    if (!isOpen) return null;
    
    const typeStyles = {
      warning: 'from-orange-500/20 to-orange-600/20 text-orange-400',
      danger: 'from-red-500/20 to-red-600/20 text-red-400',
      info: 'from-blue-500/20 to-blue-600/20 text-blue-400',
      success: 'from-green-500/20 to-green-600/20 text-green-400',
    };
    
    const buttonStyles = {
      warning: 'bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-500 hover:to-orange-600',
      danger: 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600',
      info: 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600',
      success: 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-500 hover:to-green-600',
    };
    
    return (
      <div 
        className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn"
        onClick={onClose}
      >
        <div 
          className="glass-card rounded-2xl w-full max-w-md animate-slideUp"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className={`p-4 bg-gradient-to-br ${typeStyles[type]} rounded-xl`}>
                <Icon size={28} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">{title}</h3>
                <p className="text-sm text-slate-400 mt-1">Xác nhận hành động</p>
              </div>
            </div>
            
            <div className="mb-8">
              <p className="text-slate-300">{message}</p>
              <div className="mt-4 p-3 bg-gradient-to-r from-white/5 to-transparent rounded-lg border border-white/5">
                <p className="text-xs text-slate-400">⚠️ Thao tác này có thể không thể hoàn tác</p>
              </div>
            </div>
            
            <div className="flex justify-end gap-3">
              <button 
                onClick={onClose}
                className="px-5 py-2.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors font-medium"
              >
                {cancelText}
              </button>
              <button 
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
                className={`px-5 py-2.5 text-white rounded-lg font-medium transition-all ${buttonStyles[type]}`}
              >
                {confirmText}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }, []);

  // Danh sách hình ảnh mẫu
  const sampleImages = [
    { value: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1000&auto=format&fit=crop', label: 'Bão' },
    { value: 'https://images.unsplash.com/photo-1485433592409-9018bf0856bf?q=80&w=1000&auto=format&fit=crop', label: 'Lạnh' },
    { value: 'https://images.unsplash.com/photo-1504370805625-d32c54b16100?q=80&w=1000&auto=format&fit=crop', label: 'Nắng' },
    { value: 'https://images.unsplash.com/photo-1430760903787-8d177e63f8b8?q=80&w=1000&auto=format&fit=crop', label: 'Mưa' },
    { value: 'https://images.unsplash.com/photo-1584267385494-9fdd9a71ad75?q=80&w=1000&auto=format&fit=crop', label: 'Ô nhiễm' },
    { value: 'https://images.unsplash.com/photo-1547407139-3c921a66005c?q=80&w=1000&auto=format&fit=crop', label: 'Trời quang' },
  ];

  // Lấy danh sách ảnh đã upload
  const getUploadedImages = useCallback(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.UPLOADED_IMAGES);
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Lỗi khi đọc uploaded images từ localStorage:', error);
      return [];
    }
  }, []);

  // Notification type icons
  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'alert': return <AlertTriangle size={14} className="text-red-400" />;
      case 'warning': return <AlertTriangle size={14} className="text-yellow-400" />;
      case 'success': return <Check size={14} className="text-green-400" />;
      case 'info': return <Bell size={14} className="text-blue-400" />;
      default: return <Bell size={14} className="text-gray-400" />;
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden font-sans flex">
      {/* Toast Container - ĐẶT Ở GÓC DƯỚI BÊN PHẢI */}
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1e293b',
            color: '#fff',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            padding: '16px',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)',
            minWidth: '300px',
            maxWidth: '400px',
          },
          success: {
            icon: '✅',
            style: {
              background: 'linear-gradient(135deg, #10b981, #059669)',
            },
          },
          error: {
            icon: '❌',
            style: {
              background: 'linear-gradient(135deg, #ef4444, #dc2626)',
            },
          },
          loading: {
            style: {
              background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
            },
          },
        }}
        containerStyle={{
          bottom: 20,
          right: 20,
        }}
      />
      
      <div className="absolute inset-0 bg-aurora z-0"></div>

      {/* CONFIRMATION MODALS */}
      {/* Logout Confirmation */}
      <ConfirmationModal
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={confirmLogout}
        title="Xác nhận đăng xuất"
        message="Bạn có chắc chắn muốn đăng xuất khỏi trang Admin? Bạn sẽ cần đăng nhập lại để tiếp tục quản lý hệ thống."
        confirmText="Đăng xuất"
        icon={LogOutIcon}
        type="warning"
      />

      {/* Delete User Confirmation */}
      {showDeleteUserConfirm && (
        <ConfirmationModal
          isOpen={!!showDeleteUserConfirm}
          onClose={() => setShowDeleteUserConfirm(null)}
          onConfirm={confirmDeleteUser}
          title="Xóa người dùng"
          message={`Bạn có chắc chắn muốn xóa user "${showDeleteUserConfirm.name}"? Tất cả dữ liệu liên quan đến user này sẽ bị xóa vĩnh viễn.`}
          confirmText="Xóa người dùng"
          icon={UserX}
          type="danger"
        />
      )}

      {/* Delete News Confirmation */}
      {showDeleteNewsConfirm && (
        <ConfirmationModal
          isOpen={!!showDeleteNewsConfirm}
          onClose={() => setShowDeleteNewsConfirm(null)}
          onConfirm={confirmDeleteNews}
          title="Xóa tin tức"
          message={`Bạn có chắc chắn muốn xóa tin "${showDeleteNewsConfirm.title}"? Bài viết này sẽ bị xóa vĩnh viễn và không thể khôi phục.`}
          confirmText="Xóa tin"
          icon={Trash2}
          type="danger"
        />
      )}

      {/* Reset Data Confirmation */}
      <ConfirmationModal
        isOpen={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        onConfirm={confirmResetData}
        title="Reset toàn bộ dữ liệu"
        message="Thao tác này sẽ xóa tất cả users (trừ admin), xóa tất cả tin tức và reset về dữ liệu mặc định. Bạn có chắc chắn muốn tiếp tục?"
        confirmText="Reset dữ liệu"
        icon={Database}
        type="danger"
      />

      {/* Clear Cache Confirmation */}
      <ConfirmationModal
        isOpen={showClearCacheConfirm}
        onClose={() => setShowClearCacheConfirm(false)}
        onConfirm={confirmClearCache}
        title="Xóa cache dữ liệu"
        message="Bạn có chắc chắn muốn xóa toàn bộ cache thời tiết? Thao tác này sẽ xóa dữ liệu tạm thời và ứng dụng sẽ phải tải lại dữ liệu từ API."
        confirmText="Xóa cache"
        icon={RefreshCcw}
        type="warning"
      />

      {/* Reset News Confirmation */}
      <ConfirmationModal
        isOpen={showResetNewsConfirm}
        onClose={() => setShowResetNewsConfirm(false)}
        onConfirm={confirmResetNews}
        title="Reset tin tức"
        message="Bạn có muốn reset tin tức về mặc định? Thao tác này sẽ xóa tất cả tin hiện tại và thay bằng tin mẫu."
        confirmText="Reset tin tức"
        icon={Newspaper}
        type="warning"
      />

      {/* MODALS */}
      {/* Add User Modal */}
      <Modal 
        isOpen={showUserModal} 
        onClose={() => setShowUserModal(false)} 
        title="Thêm User Mới"
      >
        <div className="space-y-4">
          <div>
            <label className="text-sm text-slate-300 mb-1 block">Tên User <span className="text-red-400">*</span></label>
            <input 
              type="text" 
              value={newUser.name}
              onChange={(e) => setNewUser({...newUser, name: e.target.value})}
              className="glass-input w-full p-3 rounded-xl"
              placeholder="Nhập tên user..."
              autoFocus
            />
          </div>
          <div>
            <label className="text-sm text-slate-300 mb-1 block">Email <span className="text-red-400">*</span></label>
            <input 
              type="email" 
              value={newUser.email}
              onChange={(e) => setNewUser({...newUser, email: e.target.value})}
              className="glass-input w-full p-3 rounded-xl"
              placeholder="user@example.com"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-slate-300 mb-1 block">Vai trò</label>
              <select 
                value={newUser.role}
                onChange={(e) => setNewUser({...newUser, role: e.target.value as 'User' | 'Admin'})}
                className="glass-input w-full p-3 rounded-xl text-black"
              >
                <option value="User" className="text-black">User</option>
                <option value="Admin" className="text-black">Admin</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-slate-300 mb-1 block">Trạng thái</label>
              <select 
                value={newUser.status}
                onChange={(e) => setNewUser({...newUser, status: e.target.value as 'Active' | 'Blocked'})}
                className="glass-input w-full p-3 rounded-xl text-black"
              >
                <option value="Active" className="text-black">Active</option>
                <option value="Blocked" className="text-black">Blocked</option>
              </select>
            </div>
          </div>
          {/* <div className="text-xs text-slate-400 p-3 bg-black/20 rounded-lg">
            <p><strong>📝 Lưu ý:</strong> User mới sẽ có mật khẩu mặc định: <code className="bg-black/40 px-1 py-0.5 rounded">123456</code></p>
            <p className="mt-1"><strong>⚠️ Cảnh báo:</strong> Email phải là duy nhất trong hệ thống.</p>
          </div> */}
          <div className="flex justify-end gap-2 mt-6">
            <button 
              onClick={() => setShowUserModal(false)}
              className="px-4 py-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
            >
              Hủy
            </button>
            <button 
              onClick={handleSubmitNewUser}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              disabled={!newUser.name.trim() || !newUser.email.trim()}
            >
              Thêm User
            </button>
          </div>
        </div>
      </Modal>

      {/* Edit User Modal */}
      <Modal 
        isOpen={showEditUserModal} 
        onClose={() => setShowEditUserModal(false)} 
        title="Chỉnh sửa User"
      >
        {editingUser && (
          <div className="space-y-4">
            <div>
              <label className="text-sm text-slate-300 mb-1 block">Tên User <span className="text-red-400">*</span></label>
              <input 
                type="text" 
                value={editingUser.name}
                onChange={(e) => setEditingUser({...editingUser, name: e.target.value})}
                className="glass-input w-full p-3 rounded-xl"
                placeholder="Nhập tên user..."
                autoFocus
              />
            </div>
            <div>
              <label className="text-sm text-slate-300 mb-1 block">Email <span className="text-red-400">*</span></label>
              <input 
                type="email" 
                value={editingUser.email}
                onChange={(e) => setEditingUser({...editingUser, email: e.target.value})}
                className="glass-input w-full p-3 rounded-xl"
                placeholder="user@example.com"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-slate-300 mb-1 block">Vai trò</label>
                <select 
                  value={editingUser.role}
                  onChange={(e) => setEditingUser({...editingUser, role: e.target.value as 'User' | 'Admin'})}
                  className="glass-input w-full p-3 rounded-xl text-black"
                >
                  <option value="User" className="text-black">User</option>
                  <option value="Admin" className="text-black">Admin</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-slate-300 mb-1 block">Trạng thái</label>
                <select 
                  value={editingUser.status}
                  onChange={(e) => setEditingUser({...editingUser, status: e.target.value as 'Active' | 'Blocked'})}
                  className="glass-input w-full p-3 rounded-xl text-black"
                >
                  <option value="Active" className="text-black">Active</option>
                  <option value="Blocked" className="text-black">Blocked</option>
                </select>
              </div>
            </div>
            <div className="text-xs text-slate-400 p-3 bg-black/20 rounded-lg">
              <div className="grid grid-cols-2 gap-2">
                <p><strong>ID:</strong> <code className="bg-black/40 px-1 py-0.5 rounded">#{editingUser.id}</code></p>
                <p><strong>Ngày tham gia:</strong> {editingUser.joinDate}</p>
              </div>
              {editingUser.email === 'admin@weather.com' && (
                <p className="mt-2 text-amber-400"><strong>⚠️ Đây là tài khoản Admin chính</strong></p>
              )}
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button 
                onClick={() => setShowEditUserModal(false)}
                className="px-4 py-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
              >
                Hủy
              </button>
              <button 
                onClick={handleSubmitUpdateUser}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                disabled={!editingUser.name.trim() || !editingUser.email.trim()}
              >
                Cập nhật
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add News Modal */}
      <Modal 
        isOpen={showNewsModal} 
        onClose={() => setShowNewsModal(false)} 
        title="Đăng Bài Mới"
      >
        <div className="space-y-4">
          <div>
            <label className="text-sm text-slate-300 mb-1 block">Tiêu đề <span className="text-red-400">*</span></label>
            <input 
              type="text" 
              value={newNews.title}
              onChange={(e) => setNewNews({...newNews, title: e.target.value})}
              className="glass-input w-full p-3 rounded-xl"
              placeholder="Nhập tiêu đề tin..."
              autoFocus
            />
          </div>
          
          <div>
            <label className="text-sm text-black mb-1 block">Danh mục</label>
            <select
              value={newNews.category}
              onChange={(e) => setNewNews({...newNews, category: e.target.value})}
              className="glass-input w-full p-3 rounded-xl text-black"
            >
              <option value="Thời tiết" className="text-black">Thời tiết</option>
              <option value="Bão lũ" className="text-black">Bão lũ</option>
              <option value="Không khí lạnh" className="text-black">Không khí lạnh</option>
              <option value="Khí hậu" className="text-black">Khí hậu</option>
              <option value="Mưa lũ" className="text-black">Mưa lũ</option>
              <option value="Nắng nóng" className="text-black">Nắng nóng</option>
              <option value="Dự báo" className="text-black">Dự báo</option>
              <option value="Cảnh báo" className="text-black">Cảnh báo</option>
            </select>
          </div>
          
          <div>
            <label className="text-sm text-slate-300 mb-1 block">Hình ảnh</label>
            <div className="space-y-4">
              {/* URL Input */}
              <div className="relative">
                <input 
                  type="text" 
                  value={newNews.image}
                  onChange={(e) => setNewNews({...newNews, image: e.target.value})}
                  className="glass-input w-full p-3 rounded-xl pl-10"
                  placeholder="https://... hoặc upload từ máy tính"
                />
                <Image size={16} className="absolute left-3 top-3.5 text-slate-400"/>
              </div>
              
              {/* Upload từ máy tính */}
              <div className="relative">
                <input 
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, false)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  id="image-upload"
                />
                <div className="glass-input w-full p-3 rounded-xl border-2 border-dashed border-blue-500/30 hover:border-blue-500/50 transition-colors cursor-pointer bg-gradient-to-r from-blue-500/5 to-transparent">
                  <div className="flex items-center justify-center gap-2">
                    <Upload size={18} className="text-blue-400"/>
                    <span className="text-blue-400 font-medium">Upload ảnh từ máy tính</span>
                  </div>
                  <p className="text-xs text-slate-400 text-center mt-1">Kéo thả hoặc click để chọn file (JPG, PNG, GIF, WEBP, tối đa 5MB)</p>
                </div>
              </div>
            </div>
            
            <div className="mt-2">
              <p className="text-xs text-slate-400 mb-2">Chọn hình ảnh mẫu:</p>
              <div className="grid grid-cols-3 gap-2">
                {sampleImages.map((img, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setNewNews({...newNews, image: img.value})}
                    className={`relative h-16 rounded-lg overflow-hidden border-2 transition-all ${newNews.image === img.value ? 'border-cyan-500 ring-2 ring-cyan-500/30' : 'border-white/10 hover:border-white/30'}`}
                  >
                    <img 
                      src={img.value} 
                      alt={img.label}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/40 hover:bg-black/20 transition-colors flex items-center justify-center">
                      <span className="text-xs text-white font-medium">{img.label}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            
            {/* Hiển thị ảnh đã upload trước đó */}
            {(() => {
              const uploadedImages = getUploadedImages();
              if (uploadedImages.length > 0) {
                return (
                  <div className="mt-2">
                    <p className="text-xs text-slate-400 mb-2">Ảnh đã upload trước đó:</p>
                    <div className="grid grid-cols-3 gap-2">
                      {uploadedImages.slice(-6).reverse().map((img: any) => (
                        <button
                          key={img.id}
                          type="button"
                          onClick={() => setNewNews({...newNews, image: img.dataUrl})}
                          className={`relative h-16 rounded-lg overflow-hidden border-2 transition-all ${newNews.image === img.dataUrl ? 'border-green-500 ring-2 ring-green-500/30' : 'border-white/10 hover:border-white/30'}`}
                          title={img.filename}
                        >
                          <img 
                            src={img.dataUrl} 
                            alt={img.filename}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-black/40 hover:bg-black/20 transition-colors flex items-center justify-center">
                            <span className="text-xs text-white font-medium truncate px-1">{img.filename.substring(0, 10)}...</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              }
              return null;
            })()}
            
            {newNews.image && (
              <div className="mt-2">
                <p className="text-xs text-slate-400 mb-2">Xem trước:</p>
                <div className="h-32 rounded-lg overflow-hidden border border-white/10">
                  <img 
                    src={newNews.image} 
                    alt="Preview" 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1000&auto=format&fit=crop';
                      toast.error('Không thể tải hình ảnh, đã sử dụng ảnh mặc định');
                    }}
                  />
                </div>
              </div>
            )}
          </div>
          
          <div>
            <label className="text-sm text-slate-300 mb-1 block">Tóm tắt</label>
            <textarea 
              value={newNews.summary}
              onChange={(e) => setNewNews({...newNews, summary: e.target.value})}
              className="glass-input w-full p-3 rounded-xl"
              placeholder="Nhập tóm tắt tin..."
              rows={3}
            />
          </div>
          
          <div>
            <label className="text-sm text-slate-300 mb-1 block">Tác giả</label>
            <input 
              type="text" 
              value={newNews.author}
              onChange={(e) => setNewNews({...newNews, author: e.target.value})}
              className="glass-input w-full p-3 rounded-xl"
              placeholder="Nhập tên tác giả..."
            />
          </div>
          
          <div className="flex items-center gap-2 p-3 bg-white/5 rounded-lg">
            <input 
              type="checkbox"
              id="hot"
              checked={newNews.hot}
              onChange={(e) => setNewNews({...newNews, hot: e.target.checked})}
              className="w-4 h-4 accent-purple-500"
            />
            <label htmlFor="hot" className="text-sm text-slate-300 cursor-pointer">Đánh dấu là tin nóng</label>
          </div>
          
          <div className="flex justify-end gap-2 mt-6">
            <button 
              onClick={() => setShowNewsModal(false)}
              className="px-4 py-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
            >
              Hủy
            </button>
            <button 
              onClick={handleSubmitNewNews}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              disabled={!newNews.title.trim()}
            >
              Đăng bài
            </button>
          </div>
        </div>
      </Modal>

      {/* Edit News Modal */}
      <Modal 
        isOpen={showEditNewsModal} 
        onClose={() => setShowEditNewsModal(false)} 
        title="Chỉnh sửa Tin tức"
      >
        {editingNews && (
          <div className="space-y-4">
            <div>
              <label className="text-sm text-slate-300 mb-1 block">Tiêu đề <span className="text-red-400">*</span></label>
              <input 
                type="text" 
                value={editingNews.title}
                onChange={(e) => setEditingNews({...editingNews, title: e.target.value})}
                className="glass-input w-full p-3 rounded-xl"
                placeholder="Nhập tiêu đề tin..."
                autoFocus
              />
            </div>
            
            <div>
              <label className="text-sm text-black mb-1 block">Danh mục</label>
              <select
                value={editingNews.category}
                onChange={(e) => setEditingNews({...editingNews, category: e.target.value})}
                className="glass-input w-full p-3 rounded-xl text-black"
              >
                <option value="Thời tiết" className="text-black">Thời tiết</option>
                <option value="Bão lũ" className="text-black">Bão lũ</option>
                <option value="Không khí lạnh" className="text-black">Không khí lạnh</option>
                <option value="Khí hậu" className="text-black">Khí hậu</option>
                <option value="Mưa lũ" className="text-black">Mưa lũ</option>
                <option value="Nắng nóng" className="text-black">Nắng nóng</option>
                <option value="Dự báo" className="text-black">Dự báo</option>
                <option value="Cảnh báo" className="text-black">Cảnh báo</option>
              </select>
            </div>
            
            <div>
              <label className="text-sm text-slate-300 mb-1 block">Hình ảnh</label>
              <div className="space-y-4">
                {/* URL Input */}
                <div className="relative">
                  <input 
                    type="text" 
                    value={editingNews.image || ''}
                    onChange={(e) => setEditingNews({...editingNews, image: e.target.value})}
                    className="glass-input w-full p-3 rounded-xl pl-10"
                    placeholder="https://... hoặc upload từ máy tính"
                  />
                  <Image size={16} className="absolute left-3 top-3.5 text-slate-400"/>
                </div>
                
                {/* Upload từ máy tính */}
                <div className="relative">
                  <input 
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, true)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    id="edit-image-upload"
                  />
                  <div className="glass-input w-full p-3 rounded-xl border-2 border-dashed border-blue-500/30 hover:border-blue-500/50 transition-colors cursor-pointer bg-gradient-to-r from-blue-500/5 to-transparent">
                    <div className="flex items-center justify-center gap-2">
                      <Upload size={18} className="text-blue-400"/>
                      <span className="text-blue-400 font-medium">Upload ảnh từ máy tính</span>
                    </div>
                    <p className="text-xs text-slate-400 text-center mt-1">Kéo thả hoặc click để chọn file (JPG, PNG, GIF, WEBP, tối đa 5MB)</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-2">
                <p className="text-xs text-slate-400 mb-2">Chọn hình ảnh mẫu:</p>
                <div className="grid grid-cols-3 gap-2">
                  {sampleImages.map((img, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setEditingNews({...editingNews, image: img.value})}
                      className={`relative h-16 rounded-lg overflow-hidden border-2 transition-all ${editingNews.image === img.value ? 'border-cyan-500 ring-2 ring-cyan-500/30' : 'border-white/10 hover:border-white/30'}`}
                    >
                      <img 
                        src={img.value} 
                        alt={img.label}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-black/40 hover:bg-black/20 transition-colors flex items-center justify-center">
                        <span className="text-xs text-white font-medium">{img.label}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Hiển thị ảnh đã upload trước đó */}
              {(() => {
                const uploadedImages = getUploadedImages();
                if (uploadedImages.length > 0) {
                  return (
                    <div className="mt-2">
                      <p className="text-xs text-slate-400 mb-2">Ảnh đã upload trước đó:</p>
                      <div className="grid grid-cols-3 gap-2">
                        {uploadedImages.slice(-6).reverse().map((img: any) => (
                          <button
                            key={img.id}
                            type="button"
                            onClick={() => setEditingNews({...editingNews, image: img.dataUrl})}
                            className={`relative h-16 rounded-lg overflow-hidden border-2 transition-all ${editingNews.image === img.dataUrl ? 'border-green-500 ring-2 ring-green-500/30' : 'border-white/10 hover:border-white/30'}`}
                            title={img.filename}
                          >
                            <img 
                              src={img.dataUrl} 
                              alt={img.filename}
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                            <div className="absolute inset-0 bg-black/40 hover:bg-black/20 transition-colors flex items-center justify-center">
                              <span className="text-xs text-white font-medium truncate px-1">{img.filename.substring(0, 10)}...</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                }
                return null;
              })()}
              
              {editingNews.image && (
                <div className="mt-2">
                  <p className="text-xs text-slate-400 mb-2">Xem trước:</p>
                  <div className="h-32 rounded-lg overflow-hidden border border-white/10">
                    <img 
                      src={editingNews.image} 
                      alt="Preview" 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1000&auto=format&fit=crop';
                        toast.error('Không thể tải hình ảnh, đã sử dụng ảnh mặc định');
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
            
            <div>
              <label className="text-sm text-slate-300 mb-1 block">Tóm tắt</label>
              <textarea 
                value={editingNews.summary || ''}
                onChange={(e) => setEditingNews({...editingNews, summary: e.target.value})}
                className="glass-input w-full p-3 rounded-xl"
                placeholder="Nhập tóm tắt tin..."
                rows={3}
              />
            </div>
            
            <div>
              <label className="text-sm text-slate-300 mb-1 block">Tác giả</label>
              <input 
                type="text" 
                value={editingNews.author || ''}
                onChange={(e) => setEditingNews({...editingNews, author: e.target.value})}
                className="glass-input w-full p-3 rounded-xl"
                placeholder="Nhập tên tác giả..."
              />
            </div>
            
            <div className="flex items-center gap-2 p-3 bg-white/5 rounded-lg">
              <input 
                type="checkbox"
                id="edit-hot"
                checked={editingNews.hot || false}
                onChange={(e) => setEditingNews({...editingNews, hot: e.target.checked})}
                className="w-4 h-4 accent-purple-500"
              />
              <label htmlFor="edit-hot" className="text-sm text-slate-300 cursor-pointer">Đánh dấu là tin nóng</label>
            </div>
            
            <div className="flex justify-end gap-2 mt-6">
              <button 
                onClick={() => setShowEditNewsModal(false)}
                className="px-4 py-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
              >
                Hủy
              </button>
              <button 
                onClick={handleSubmitUpdateNews}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                disabled={!editingNews.title.trim()}
              >
                Cập nhật
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* SIDEBAR */}
      <div className={`relative z-20 w-72 glass-sidebar flex flex-col h-screen`}>
        <div className="p-8 flex items-center gap-4 border-b border-white/10">
            <div className="p-3 bg-gradient-to-br from-red-600 to-red-700 rounded-xl shadow-lg"><Shield size={28} className="text-white"/></div>
            <div>
              <h1 className="font-bold text-xl text-white">Admin CP</h1>
              <p className="text-xs text-slate-400 mt-1">Weather Pro System</p>
            </div>
        </div>
        <nav className="flex-1 p-4 space-y-2 mt-4">
            <button onClick={() => setActiveTab('users')} className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl transition-all font-medium ${activeTab === 'users' ? 'nav-item-active text-white shadow-lg' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
              <Users size={20}/> 
              <span>Quản lý Users</span>
              {activeTab === 'users' && <div className="ml-auto w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>}
            </button>
            <button onClick={() => setActiveTab('news')} className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl transition-all font-medium ${activeTab === 'news' ? 'nav-item-active text-white shadow-lg' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
              <Newspaper size={20}/> 
              <span>Quản lý News</span>
              {activeTab === 'news' && <div className="ml-auto w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>}
            </button>
            <button onClick={() => setActiveTab('settings')} className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl transition-all font-medium ${activeTab === 'settings' ? 'nav-item-active text-white shadow-lg' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
              <Settings size={20}/> 
              <span>Cấu hình</span>
              {activeTab === 'settings' && <div className="ml-auto w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>}
            </button>
        </nav>
        <div className="p-4 border-t border-white/10">
          <div className="mb-4 p-3 text-sm text-slate-400 bg-gradient-to-r from-white/5 to-transparent rounded-lg">
            <div className="flex justify-between mb-1">
              <span>Tổng users:</span>
              <strong className="text-white">{users.length}</strong>
            </div>
            <div className="flex justify-between">
              <span>Users đăng ký:</span>
              <strong className="text-green-400">{users.filter(u => u.email !== 'admin@weather.com' && u.email !== 'user@gmail.com').length}</strong>
            </div>
            <div className="text-xs mt-2 text-slate-500">
              Base URL: {appBaseUrl || 'Đang tải...'}
            </div>
          </div>
          <button 
            onClick={handleLogout} 
            className="w-full flex items-center justify-center gap-2 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-lg border border-red-500/20 hover:border-red-500/40 transition-all group"
          >
            <LogOut size={16} className="group-hover:animate-pulse"/> 
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 relative z-10 p-8 overflow-y-auto h-screen text-white">
        
        {/* TOP BAR */}
        <div className="flex justify-between items-center mb-8 relative">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                {activeTab === 'users' && 'Quản lý Thành viên'}
                {activeTab === 'news' && 'Quản lý Tin tức'}
                {activeTab === 'settings' && 'Cấu hình Hệ thống'}
            </h2>
            
            <div className="flex items-center gap-4 z-50">
                <ThemeToggle />
                
                {/* --- MENU THÔNG BÁO (DROPDOWN) --- */}
                <div className="relative" ref={notifRef}>
                    <button 
                        onClick={() => setShowNotif(!showNotif)}
                        className={`p-2 rounded-full relative transition-all duration-200 ${showNotif ? 'bg-gradient-to-br from-blue-500/20 to-purple-500/20 ring-2 ring-blue-500/30' : 'bg-white/5 hover:bg-white/10'}`}
                        aria-label="Thông báo"
                    >
                        <Bell size={20}/>
                        {unreadCount > 0 && (
                          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-red-500 rounded-full text-xs font-bold flex items-center justify-center animate-bounce border border-slate-900">
                            {unreadCount > 9 ? '9+' : unreadCount}
                          </span>
                        )}
                    </button>

                    {/* POPUP MENU */}
                    {showNotif && (
                        <div className="absolute right-0 mt-3 w-96 glass-card rounded-2xl shadow-2xl border border-white/10 overflow-hidden animate-fadeIn">
                            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-gradient-to-r from-white/5 to-transparent">
                                <div>
                                  <h3 className="font-bold text-sm">Thông báo hệ thống</h3>
                                  <p className="text-xs text-slate-400">{unreadCount} thông báo chưa đọc</p>
                                </div>
                                <div className="flex gap-1">
                                    <button 
                                      onClick={markAllRead} 
                                      title="Đánh dấu đã đọc hết" 
                                      className="p-2 hover:bg-blue-500/20 text-blue-400 rounded-lg transition-colors"
                                    >
                                      <Check size={16}/>
                                    </button>
                                    <button 
                                      onClick={clearAll} 
                                      title="Xóa tất cả" 
                                      className="p-2 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors"
                                    >
                                      <Trash2 size={16}/>
                                    </button>
                                </div>
                            </div>
                            <div className="max-h-80 overflow-y-auto">
                                {notifications.length === 0 ? (
                                    <div className="p-8 text-center text-slate-400 text-sm">
                                        <Bell size={40} className="mx-auto mb-3 opacity-20"/>
                                        <p>Không có thông báo nào</p>
                                        <p className="text-xs mt-1">Mọi hoạt động sẽ hiển thị ở đây</p>
                                    </div>
                                ) : (
                                    notifications.map(notif => (
                                        <div 
                                          key={notif.id} 
                                          onClick={() => !notif.read && markAsRead(notif.id)}
                                          className={`p-4 border-b border-white/5 hover:bg-white/5 transition-all cursor-pointer ${notif.read ? 'opacity-70' : 'bg-gradient-to-r from-white/5 to-transparent'}`}
                                        >
                                            <div className="flex gap-3">
                                                <div className={`mt-1 p-2 rounded-full ${notif.read ? 'bg-slate-700/50' : 'bg-gradient-to-br'} ${notif.type==='alert'?'from-red-500/20 to-red-600/20':notif.type==='warning'?'from-yellow-500/20 to-yellow-600/20':notif.type==='success'?'from-green-500/20 to-green-600/20':'from-blue-500/20 to-blue-600/20'}`}>
                                                    {getNotificationIcon(notif.type)}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between">
                                                        <p className={`text-sm ${notif.read ? 'font-normal text-slate-300' : 'font-bold text-white'}`}>
                                                            {notif.text}
                                                        </p>
                                                        {!notif.read && (
                                                          <div className="ml-2 w-2 h-2 bg-blue-500 rounded-full animate-pulse flex-shrink-0"></div>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center justify-between mt-2">
                                                        <p className="text-xs text-slate-400">{notif.time}</p>
                                                        <span className={`text-xs px-2 py-0.5 rounded-full ${notif.type==='alert'?'bg-red-500/20 text-red-300':notif.type==='warning'?'bg-yellow-500/20 text-yellow-300':notif.type==='success'?'bg-green-500/20 text-green-300':'bg-blue-500/20 text-blue-300'}`}>
                                                            {notif.type === 'alert' ? 'Cảnh báo' : 
                                                             notif.type === 'warning' ? 'Cảnh báo' : 
                                                             notif.type === 'success' ? 'Thành công' : 'Thông tin'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                            <div className="p-3 text-center border-t border-white/10 bg-gradient-to-r from-white/5 to-transparent">
                                <button 
                                  className="text-sm text-blue-400 hover:text-blue-300 hover:underline transition-colors"
                                  onClick={() => {
                                    setShowNotif(false);
                                    toast.info('Đang mở trang thông báo đầy đủ...');
                                  }}
                                >
                                  Xem tất cả thông báo ({notifications.length})
                                </button>
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-white/5 to-white/10 rounded-full border border-white/10 backdrop-blur-sm">
                    <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center font-bold shadow-lg">A</div>
                    <div>
                      <span className="font-medium">Administrator</span>
                      <p className="text-xs text-slate-400">Admin System</p>
                    </div>
                </div>
            </div>
        </div>

        {/* NỘI DUNG CÁC TAB */}
        {activeTab === 'users' && (
            <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="glass-card p-6 rounded-2xl flex items-center gap-4 border-l-4 border-blue-500 hover:scale-[1.02] transition-transform">
                        <div className="p-3 bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-xl">
                          <Users size={28} className="text-blue-400"/>
                        </div>
                        <div>
                          <p className="text-slate-400 text-sm">Tổng User</p>
                          <h3 className="text-3xl font-bold">{users.length}</h3>
                          <p className="text-xs text-slate-500 mt-1">{users.filter(u => u.role === 'Admin').length} Admin, {users.filter(u => u.role === 'User').length} User</p>
                        </div>
                    </div>
                    <div className="glass-card p-6 rounded-2xl flex items-center gap-4 border-l-4 border-green-500 hover:scale-[1.02] transition-transform">
                        <div className="p-3 bg-gradient-to-br from-green-500/20 to-green-600/20 rounded-xl">
                          <Activity size={28} className="text-green-400"/>
                        </div>
                        <div>
                          <p className="text-slate-400 text-sm">Đang Active</p>
                          <h3 className="text-3xl font-bold">{users.filter(u => u.status === 'Active').length}</h3>
                          <p className="text-xs text-slate-500 mt-1">{Math.round((users.filter(u => u.status === 'Active').length / users.length) * 100)}% tổng số</p>
                        </div>
                    </div>
                    <div className="glass-card p-6 rounded-2xl flex items-center gap-4 border-l-4 border-red-500 hover:scale-[1.02] transition-transform">
                        <div className="p-3 bg-gradient-to-br from-red-500/20 to-red-600/20 rounded-xl">
                          <Shield size={28} className="text-red-400"/>
                        </div>
                        <div>
                          <p className="text-slate-400 text-sm">Bị Blocked</p>
                          <h3 className="text-3xl font-bold">{users.filter(u => u.status === 'Blocked').length}</h3>
                          <p className="text-xs text-slate-500 mt-1">{users.filter(u => u.status === 'Blocked' && u.role === 'Admin').length} Admin bị block</p>
                        </div>
                    </div>
                </div>
                <div className="glass-card rounded-2xl p-6">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                          <h3 className="text-xl font-bold">Danh sách User ({users.length})</h3>
                          <p className="text-sm text-slate-400 mt-1">Quản lý tất cả người dùng trong hệ thống</p>
                        </div>
                        <div className="flex gap-2">
                            <button 
                              onClick={handleResetData} 
                              className="px-4 py-2 border border-orange-500 text-orange-400 rounded-lg hover:bg-orange-500/10 transition-all text-sm flex items-center gap-2"
                            >
                              <RefreshCcw size={14}/> Reset Data
                            </button>
                            <button 
                              onClick={handleAddNewUser} 
                              className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-2 rounded-lg font-bold flex gap-2 hover:from-blue-500 hover:to-blue-600 transition-all shadow-lg"
                            >
                              <Plus size={16}/> Thêm mới
                            </button>
                        </div>
                    </div>
                    <div className="overflow-x-auto rounded-xl border border-white/10">
                      <table className="w-full text-left">
                          <thead className="bg-gradient-to-r from-white/5 to-white/10 text-slate-400">
                              <tr>
                                  <th className="p-4 font-medium">ID</th>
                                  <th className="p-4 font-medium">Tên</th>
                                  <th className="p-4 font-medium">Email</th>
                                  <th className="p-4 font-medium">Vai trò</th>
                                  <th className="p-4 font-medium">Trạng thái</th>
                                  <th className="p-4 font-medium">Ngày tham gia</th>
                                  <th className="p-4 font-medium">Thao tác</th>
                              </tr>
                          </thead>
                          <tbody>
                              {users.map(u => ( 
                                  <tr key={u.id} className="hover:bg-white/5 border-b border-white/5 last:border-0 transition-colors">
                                      <td className="p-4 text-slate-400 text-sm font-mono">#{u.id}</td>
                                      <td className="p-4 font-bold">
                                        <div className="flex items-center gap-2">
                                          <div className="w-8 h-8 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-full flex items-center justify-center text-sm">
                                            {u.name.charAt(0)}
                                          </div>
                                          <div>
                                            <div className="flex items-center gap-2">
                                              {u.name}
                                              {u.email === 'admin@weather.com' && (
                                                <span className="px-2 py-0.5 bg-gradient-to-r from-red-500/20 to-red-600/20 text-red-300 text-xs rounded-full">Admin</span>
                                              )}
                                              {u.email === 'user@gmail.com' && (
                                                <span className="px-2 py-0.5 bg-gradient-to-r from-blue-500/20 to-blue-600/20 text-blue-300 text-xs rounded-full">Demo</span>
                                              )}
                                            </div>
                                            <p className="text-xs text-slate-500 mt-1">ID: {u.id}</p>
                                          </div>
                                        </div>
                                      </td>
                                      <td className="p-4 text-slate-300">{u.email}</td>
                                      <td className="p-4">
                                          <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${u.role==='Admin'?'bg-gradient-to-r from-purple-500/20 to-purple-600/20 text-purple-300':'bg-gradient-to-r from-blue-500/20 to-blue-600/20 text-blue-300'}`}>
                                              {u.role}
                                          </span>
                                      </td>
                                      <td className="p-4">
                                          <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${u.status==='Active'?'bg-gradient-to-r from-green-500/20 to-green-600/20 text-green-300':'bg-gradient-to-r from-red-500/20 to-red-600/20 text-red-300'}`}>
                                              {u.status}
                                          </span>
                                      </td>
                                      <td className="p-4 text-slate-400">{u.joinDate}</td>
                                      <td className="p-4">
                                        <div className="flex gap-2">
                                            <button 
                                              onClick={() => handleUpdateUser(u.id)} 
                                              className="p-2 hover:bg-blue-500/20 rounded-lg text-blue-400 transition-colors" 
                                              title="Sửa"
                                            >
                                                <Edit size={16}/>
                                            </button>
                                            {u.email !== 'admin@weather.com' && (
                                              <button 
                                                onClick={() => handleDeleteUser(u)} 
                                                className="p-2 hover:bg-red-500/20 rounded-lg text-red-400 transition-colors" 
                                                title="Xóa"
                                              >
                                                  <Trash2 size={16}/>
                                              </button>
                                            )}
                                        </div>
                                      </td>
                                  </tr>
                              ))}
                          </tbody>
                      </table>
                    </div>
                    <div className="mt-6 text-sm text-slate-400 p-4 bg-gradient-to-r from-white/5 to-transparent rounded-lg">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <p className="font-bold text-white">Tổng cộng:</p>
                          <p>{users.length} users</p>
                        </div>
                        <div>
                          <p className="font-bold text-white">Admin:</p>
                          <p className="text-purple-300">{users.filter(u => u.role === 'Admin').length} users</p>
                        </div>
                        <div>
                          <p className="font-bold text-white">User:</p>
                          <p className="text-blue-300">{users.filter(u => u.role === 'User').length} users</p>
                        </div>
                        <div>
                          <p className="font-bold text-white">Users đăng ký:</p>
                          <p className="text-green-300">{users.filter(u => u.email !== 'admin@weather.com' && u.email !== 'user@gmail.com').length} users</p>
                        </div>
                      </div>
                    </div>
                </div>
            </div>
        )}

        {activeTab === 'news' && (
            <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="glass-card p-5 rounded-xl flex items-center gap-3 border-l-4 border-blue-500 hover:scale-[1.02] transition-transform">
                        <div className="p-2 bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-lg">
                          <Newspaper size={20} className="text-blue-400"/>
                        </div>
                        <div>
                            <p className="text-sm text-slate-400">Tổng tin</p>
                            <h3 className="text-xl font-bold">{news.length}</h3>
                        </div>
                    </div>
                    <div className="glass-card p-5 rounded-xl flex items-center gap-3 border-l-4 border-red-500 hover:scale-[1.02] transition-transform">
                        <div className="p-2 bg-gradient-to-br from-red-500/20 to-red-600/20 rounded-lg">
                          <div className="text-red-400">🔥</div>
                        </div>
                        <div>
                            <p className="text-sm text-slate-400">Tin nóng</p>
                            <h3 className="text-xl font-bold">{news.filter(n => n.hot).length}</h3>
                        </div>
                    </div>
                    <div className="glass-card p-5 rounded-xl flex items-center gap-3 border-l-4 border-green-500 hover:scale-[1.02] transition-transform">
                        <div className="p-2 bg-gradient-to-br from-green-500/20 to-green-600/20 rounded-lg">
                          <div className="text-green-400">👁️</div>
                        </div>
                        <div>
                            <p className="text-sm text-slate-400">Tổng lượt xem</p>
                            <h3 className="text-xl font-bold">{news.reduce((sum, n) => sum + n.views, 0).toLocaleString()}</h3>
                        </div>
                    </div>
                    <div className="glass-card p-5 rounded-xl flex items-center gap-3 border-l-4 border-purple-500 hover:scale-[1.02] transition-transform">
                        <div className="p-2 bg-gradient-to-br from-purple-500/20 to-purple-600/20 rounded-lg">
                          <div className="text-purple-400">📊</div>
                        </div>
                        <div>
                            <p className="text-sm text-slate-400">Danh mục</p>
                            <h3 className="text-xl font-bold">{[...new Set(news.map(n => n.category))].length}</h3>
                        </div>
                    </div>
                </div>

                <div className="glass-card rounded-2xl p-6">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                          <h3 className="text-xl font-bold">Quản lý Tin tức</h3>
                          <p className="text-sm text-slate-400 mt-1">Quản lý và đăng bài viết về thời tiết</p>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => setShowResetNewsConfirm(true)} className="px-4 py-2 border border-orange-500 text-orange-400 rounded-lg hover:bg-orange-500/10 transition-all text-sm flex items-center gap-2">
                                <RefreshCcw size={14}/> Reset News
                            </button>
                            <button onClick={handleAddNewNews} className="bg-gradient-to-r from-purple-600 to-purple-700 px-4 py-2 rounded-lg font-bold flex gap-2 hover:from-purple-500 hover:to-purple-600 transition-all shadow-lg">
                                <Plus size={16}/> Đăng bài
                            </button>
                        </div>
                    </div>
                    <div className="grid gap-4">
                        {news.map(n => (
                            <div key={n.id} className="flex items-center p-4 bg-gradient-to-r from-white/5 to-transparent rounded-xl border border-white/5 hover:border-white/20 hover:scale-[1.01] transition-all">
                                {n.image && (
                                  <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 mr-4">
                                    <img 
                                      src={n.image} 
                                      alt={n.title}
                                      className="w-full h-full object-cover"
                                      loading="lazy"
                                    />
                                  </div>
                                )}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="font-bold text-lg truncate">{n.title}</h3>
                                        {n.hot && <span className="px-2 py-0.5 bg-gradient-to-r from-red-500/20 to-red-600/20 text-red-300 text-xs rounded-full flex-shrink-0">🔥 Hot</span>}
                                    </div>
                                    {n.summary && (
                                        <p className="text-sm text-slate-400 mb-2 line-clamp-2">{n.summary}</p>
                                    )}
                                    <div className="flex flex-wrap gap-3 text-sm text-slate-400">
                                        <span className="flex items-center gap-1">📅 {n.date}</span>
                                        <span className="flex items-center gap-1">👁️ {n.views.toLocaleString()} views</span>
                                        <span className="text-blue-300 flex items-center gap-1">#{n.category}</span>
                                        {n.author && <span className="text-green-300 flex items-center gap-1">✍️ {n.author}</span>}
                                    </div>
                                </div>
                                <div className="flex gap-2 items-center ml-4 flex-shrink-0">
                                    <button onClick={() => handleUpdateNews(n.id)} className="text-blue-400 p-2 hover:bg-white/10 rounded-lg transition-colors">
                                        <Edit size={18}/>
                                    </button>
                                    <button onClick={() => handleDeleteNews(n)} className="text-red-400 p-2 hover:bg-white/10 rounded-lg transition-colors">
                                        <Trash2 size={18}/>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && (
            <div className="space-y-6 max-w-4xl">
                
                <div className="glass-card p-6 rounded-2xl">
                    <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-blue-300">
                        <Globe size={20}/> Cài đặt chung
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm text-slate-300">Tên ứng dụng</label>
                            <input 
                                type="text" 
                                value={config.appName} 
                                onChange={(e) => setConfig({...config, appName: e.target.value})} 
                                className="glass-input w-full p-3 rounded-xl"
                                placeholder="Weather Pro"
                            />
                            <p className="text-xs text-slate-500">Tên hiển thị trên ứng dụng</p>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm text-slate-300">Thành phố mặc định</label>
                            <input 
                                type="text" 
                                value={config.defaultCity} 
                                onChange={(e) => setConfig({...config, defaultCity: e.target.value})} 
                                className="glass-input w-full p-3 rounded-xl"
                                placeholder="Hanoi"
                            />
                            <p className="text-xs text-slate-500">Thành phố mặc định khi mở ứng dụng</p>
                        </div>
                    </div>
                </div>

                <div className="glass-card p-6 rounded-2xl">
                    <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-purple-300">
                        <Server size={20}/> Cấu hình API & Hệ thống
                    </h3>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm text-slate-300">OpenWeatherMap API Key</label>
                            <div className="relative">
                                <input 
                                    type="password" 
                                    value={config.apiKey} 
                                    onChange={(e) => setConfig({...config, apiKey: e.target.value})}
                                    className="glass-input w-full p-3 rounded-xl pl-10 bg-black/20"
                                    placeholder="Nhập API key..."
                                />
                                <Lock size={16} className="absolute left-3 top-3.5 text-slate-400"/>
                            </div>
                            <div className="flex justify-between text-xs text-slate-500">
                                <p>Key này được dùng để lấy dữ liệu thời tiết thực tế.</p>
                                <button 
                                  type="button"
                                  onClick={() => setConfig({...config, apiKey: 'demo_key_1234567890'})}
                                  className="text-blue-400 hover:text-blue-300"
                                >
                                  Dùng key demo
                                </button>
                            </div>
                        </div>
                        
                        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-white/5 to-transparent rounded-xl border border-white/5 hover:border-white/10 transition-colors">
                            <div>
                                <h4 className="font-bold">Thời gian Cache (phút)</h4>
                                <p className="text-xs text-slate-400">Thời gian lưu trữ dữ liệu trước khi gọi API mới</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button 
                                  onClick={() => setConfig({...config, cacheDuration: Math.max(1, config.cacheDuration - 1)})}
                                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10"
                                >
                                  -
                                </button>
                                <input 
                                    type="number" 
                                    value={config.cacheDuration} 
                                    onChange={(e) => setConfig({...config, cacheDuration: parseInt(e.target.value) || 15})} 
                                    className="glass-input w-20 p-2 text-center rounded-lg"
                                    min="1"
                                    max="60"
                                />
                                <button 
                                  onClick={() => setConfig({...config, cacheDuration: Math.min(60, config.cacheDuration + 1)})}
                                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10"
                                >
                                  +
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="glass-card p-6 rounded-2xl">
                    <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-orange-300">
                        <Shield size={20}/> Bảo mật & Trạng thái
                    </h3>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 hover:bg-white/5 rounded-xl transition-colors">
                            <div className="flex items-center gap-3">
                                <div className={`p-3 rounded-full ${config.maintenanceMode ? 'bg-gradient-to-br from-red-500/20 to-red-600/20 text-red-400' : 'bg-gradient-to-br from-green-500/20 to-green-600/20 text-green-400'}`}>
                                    <AlertTriangle size={20}/>
                                </div>
                                <div>
                                    <h4 className="font-bold">Chế độ Bảo trì</h4>
                                    <p className="text-xs text-slate-400">Chỉ Admin mới có thể truy cập hệ thống</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setConfig({...config, maintenanceMode: !config.maintenanceMode})} 
                                className={`w-14 h-7 rounded-full transition-all relative ${config.maintenanceMode ? 'bg-red-600' : 'bg-slate-600'}`}
                            >
                                <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all ${config.maintenanceMode ? 'left-8' : 'left-1'}`}></div>
                            </button>
                        </div>

                        <div className="flex items-center justify-between p-4 hover:bg-white/5 rounded-xl transition-colors">
                            <div className="flex items-center gap-3">
                                <div className={`p-3 rounded-full ${config.allowRegistration ? 'bg-gradient-to-br from-blue-500/20 to-blue-600/20 text-blue-400' : 'bg-gradient-to-br from-slate-500/20 to-slate-600/20 text-slate-400'}`}>
                                    <Users size={20}/>
                                </div>
                                <div>
                                    <h4 className="font-bold">Cho phép Đăng ký mới</h4>
                                    <p className="text-xs text-slate-400">Người dùng có thể tạo tài khoản mới</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setConfig({...config, allowRegistration: !config.allowRegistration})} 
                                className={`w-14 h-7 rounded-full transition-all relative ${config.allowRegistration ? 'bg-blue-600' : 'bg-slate-600'}`}
                            >
                                <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all ${config.allowRegistration ? 'left-8' : 'left-1'}`}></div>
                            </button>
                        </div>
                    </div>
                </div>

                <div className="glass-card p-6 rounded-2xl border border-red-500/30 bg-gradient-to-r from-red-500/5 to-transparent">
                    <h3 className="text-xl font-bold mb-4 text-red-400 flex items-center gap-2">
                        <Database size={20}/> Vùng nguy hiểm
                    </h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center p-4 hover:bg-red-500/5 rounded-xl border border-red-500/10">
                            <div>
                                <h4 className="font-bold text-red-300">Xóa toàn bộ dữ liệu Cache</h4>
                                <p className="text-sm text-slate-400">Xóa dữ liệu Cache thời tiết và cài đặt tạm thời.</p>
                            </div>
                            <button 
                                onClick={handleClearCache} 
                                className="px-4 py-2 border border-red-500 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition-all flex items-center gap-2"
                            >
                                <RefreshCcw size={16}/> Clear Cache
                            </button>
                        </div>
                        
                        <div className="flex justify-between items-center p-4 hover:bg-red-500/5 rounded-xl border border-red-500/10">
                            <div>
                                <h4 className="font-bold text-red-300">Reset toàn bộ dữ liệu Admin</h4>
                                <p className="text-sm text-slate-400">Xóa tất cả dữ liệu users, news và trở về mặc định.</p>
                            </div>
                            <button 
                                onClick={handleResetData} 
                                className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white rounded-lg transition-all flex items-center gap-2 shadow-lg"
                            >
                                <Trash2 size={16}/> Reset All Data
                            </button>
                        </div>
                    </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-between items-center pt-4">
                    <div className="text-sm text-slate-400">
                        <p>Dữ liệu sẽ tự động lưu vào localStorage khi có thay đổi</p>
                        <p className="text-xs mt-1">Lưu ý: Thay đổi sẽ ảnh hưởng đến toàn bộ hệ thống</p>
                    </div>
                    <button 
                        onClick={handleSaveConfig}
                        disabled={isSaving}
                        className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 rounded-xl font-bold text-white shadow-lg flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
                    >
                        {isSaving ? <RefreshCcw className="animate-spin" size={20}/> : <Save size={20}/>}
                        {isSaving ? 'Đang lưu...' : 'Lưu Thay Đổi'}
                    </button>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};