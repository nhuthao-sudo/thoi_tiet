import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CloudSun, Loader2, Cloud, Sun, Snowflake, Wind } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

// LocalStorage keys
const STORAGE_KEYS = {
  USERS: 'admin_users',
  USER_TOKEN: 'weather_pro_token',
  USER_ROLE: 'user_role',
  USER_EMAIL: 'user_email',
  USER_NAME: 'user_name',
};

export const Login = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  // State form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  // Kích hoạt hiệu ứng xuất hiện
  useEffect(() => { setMounted(true); }, []);

  // --- HÀM LẤY DANH SÁCH USERS TỪ LOCALSTORAGE ---
  const getUsersFromStorage = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USERS);
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Lỗi khi đọc users từ localStorage:', error);
      return [];
    }
  };

  // --- HÀM LƯU DANH SÁCH USERS VÀO LOCALSTORAGE ---
  const saveUsersToStorage = (users: any[]) => {
    try {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    } catch (error) {
      console.error('Lỗi khi lưu users vào localStorage:', error);
    }
  };

  // --- HÀM KIỂM TRA EMAIL ĐÃ TỒN TẠI CHƯA ---
  const isEmailExists = (email: string) => {
    const users = getUsersFromStorage();
    return users.some((user: any) => user.email === email);
  };

  // --- XỬ LÝ ĐĂNG NHẬP (TÍCH HỢP ADMIN) ---
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Vui lòng nhập đủ thông tin!");
      return;
    }

    setIsLoading(true);
    
    // Hiển thị toast loading
    const loadingToast = toast.loading('Đang đăng nhập...');
    
    // Giả lập API call
    setTimeout(() => {
      // 1. Kiểm tra nếu là Admin (email admin mặc định)
      if (email === 'admin@weather.com' && password === 'admin123') {
          localStorage.setItem(STORAGE_KEYS.USER_TOKEN, 'admin_token');
          localStorage.setItem(STORAGE_KEYS.USER_ROLE, 'ADMIN');
          localStorage.setItem(STORAGE_KEYS.USER_EMAIL, email);
          localStorage.setItem(STORAGE_KEYS.USER_NAME, 'Administrator');
          
          toast.dismiss(loadingToast);
          toast.success(
            <div>
              <div className="font-bold">✅ Đăng nhập Admin thành công!</div>
              <div className="text-sm">Chào mừng quản trị viên</div>
            </div>,
            {
              duration: 3000,
              icon: '🔐',
            }
          );
          
          setTimeout(() => {
            window.location.href = '/admin';
          }, 1500);
      } 
      // 2. Nếu là User thường - kiểm tra trong danh sách users đã lưu
      else {
          const users = getUsersFromStorage();
          const user = users.find((u: any) => u.email === email);
          
          if (user) {
              // Kiểm tra mật khẩu (trong thực tế phải hash password)
              if (password === user.password) {
                  localStorage.setItem(STORAGE_KEYS.USER_TOKEN, 'user_token');
                  localStorage.setItem(STORAGE_KEYS.USER_ROLE, 'USER');
                  localStorage.setItem(STORAGE_KEYS.USER_EMAIL, email);
                  localStorage.setItem(STORAGE_KEYS.USER_NAME, user.name);
                  
                  toast.dismiss(loadingToast);
                  toast.success(
                    <div>
                      <div className="font-bold">✅ Đăng nhập thành công!</div>
                      <div className="text-sm">Chào mừng {user.name}</div>
                    </div>,
                    {
                      duration: 3000,
                      icon: '👋',
                    }
                  );
                  
                  setTimeout(() => {
                    window.location.href = '/';
                  }, 1500);
              } else {
                  toast.dismiss(loadingToast);
                  toast.error(
                    <div>
                      <div className="font-bold">❌ Sai mật khẩu!</div>
                      <div className="text-sm">Vui lòng kiểm tra lại mật khẩu</div>
                    </div>,
                    {
                      duration: 4000,
                      icon: '🔒',
                    }
                  );
                  setIsLoading(false);
                  return;
              }
          } else {
              toast.dismiss(loadingToast);
              toast.error(
                <div>
                  <div className="font-bold">❌ Email không tồn tại!</div>
                  <div className="text-sm">Vui lòng đăng ký tài khoản trước</div>
                </div>,
                {
                  duration: 4000,
                  icon: '📧',
                }
              );
              setIsLoading(false);
              return;
          }
      }
      setIsLoading(false);
    }, 1500);
  };

  // --- XỬ LÝ ĐĂNG KÝ (MẶC ĐỊNH LÀ USER) ---
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !name) {
      toast.error("Vui lòng nhập đủ thông tin!");
      return;
    }
    
    if (password !== confirmPass) {
      toast.error(
        <div>
          <div className="font-bold">❌ Mật khẩu không khớp!</div>
          <div className="text-sm">Vui lòng kiểm tra lại mật khẩu</div>
        </div>,
        {
          duration: 4000,
          icon: '🔐',
        }
      );
      return;
    }
    
    // Kiểm tra email đã tồn tại chưa
    if (isEmailExists(email)) {
      toast.error(
        <div>
          <div className="font-bold">❌ Email đã được đăng ký!</div>
          <div className="text-sm">Vui lòng sử dụng email khác</div>
        </div>,
        {
          duration: 4000,
          icon: '📧',
        }
      );
      return;
    }

    setIsLoading(true);
    
    // Hiển thị toast loading
    const loadingToast = toast.loading('Đang đăng ký tài khoản...');
    
    setTimeout(() => {
      // Lấy danh sách users hiện tại
      const currentUsers = getUsersFromStorage();
      
      // Tạo user mới
      const newUser = {
        id: Date.now(),
        name: name,
        email: email,
        role: 'User' as const,
        status: 'Active' as const,
        joinDate: new Date().toLocaleDateString('vi-VN'),
        password: password
      };
      
      // Thêm user mới vào danh sách
      const updatedUsers = [...currentUsers, newUser];
      
      // Lưu vào localStorage
      saveUsersToStorage(updatedUsers);
      
      toast.dismiss(loadingToast);
      toast.success(
        <div>
          <div className="font-bold">🎉 Đăng ký thành công!</div>
          <div className="text-sm">Chào mừng {name} đến với Weather Pro</div>
          <div className="text-xs mt-1 text-green-200">Vui lòng đăng nhập với email và mật khẩu vừa tạo</div>
        </div>,
        {
          duration: 5000,
          icon: '✅',
        }
      );
      
      // Reset form
      setEmail('');
      setPassword('');
      setName('');
      setConfirmPass('');
      
      // Chuyển sang tab đăng nhập
      const loginTab = document.querySelector('[data-state="inactive"][value="login"]') as HTMLElement;
      if (loginTab) {
        loginTab.click();
      }
      
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex items-center justify-center font-sans text-white">
      {/* Toast Container - Góc dưới bên phải */}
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
      
      {/* 1. NỀN */}
      <div className="absolute inset-0 bg-aurora z-0"></div>

      {/* 2. TRANG TRÍ BAY LƠ LỬNG */}
      <div className="absolute top-[-50px] right-[-50px] opacity-10 animate-spin-slow z-0">
         <Sun size={300} className="text-yellow-500 blur-xl"/>
      </div>
      <div className="absolute top-20 left-10 opacity-10 animate-float-1 z-0">
         <Cloud size={120} className="text-white"/>
      </div>
      <div className="absolute bottom-40 right-10 opacity-10 animate-float-2 z-0">
         <Cloud size={100} className="text-blue-200"/>
      </div>
      <div className="absolute top-1/2 left-20 opacity-20 animate-bounce z-0" style={{ animationDuration: '3s' }}>
         <Snowflake size={40} className="text-cyan-300"/>
      </div>
      <div className="absolute bottom-20 left-1/3 opacity-20 animate-pulse z-0">
         <Wind size={50} className="text-slate-300"/>
      </div>

      {/* 3. KHUNG LOGIN CHÍNH */}
      <div className={`relative z-10 w-full max-w-md p-6 transition-all duration-1000 transform ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        
        {/* CARD DARK GLASS (Nền tối để chữ nổi bật) */}
        <div className="backdrop-blur-xl bg-slate-900/70 border border-white/10 rounded-3xl shadow-2xl overflow-hidden p-8">
            
            {/* Logo */}
            <div className="flex flex-col items-center mb-8">
                <div className="bg-blue-600 p-4 rounded-full shadow-lg shadow-blue-500/50 mb-4 animate-float-1 border-2 border-white/20">
                    <CloudSun className="w-12 h-12 text-white" />
                </div>
                <h1 className="text-4xl font-extrabold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] tracking-wide">
                    Weather Pro
                </h1>
                <p className="text-blue-200 font-medium text-sm mt-1">Hệ thống giám sát thời tiết</p>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="login" className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-black/40 border border-white/10 rounded-xl p-1 mb-6">
                    <TabsTrigger value="login" className="rounded-lg font-bold data-[state=active]:bg-blue-600 data-[state=active]:text-white transition-all">
                        Đăng nhập
                    </TabsTrigger>
                    <TabsTrigger value="register" className="rounded-lg font-bold data-[state=active]:bg-cyan-600 data-[state=active]:text-white transition-all">
                        Đăng ký
                    </TabsTrigger>
                </TabsList>

                {/* --- FORM LOGIN --- */}
                <TabsContent value="login" className="space-y-5">
                    <form onSubmit={handleLogin} className="space-y-5">
                        <div className="space-y-2">
                            <Label className="text-white font-bold text-md drop-shadow-md">Email</Label>
                            <input 
                                type="email" 
                                placeholder="admin@weather.com"
                                className="glass-input-dark w-full px-4 py-3 rounded-xl text-md"
                                value={email} onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-white font-bold text-md drop-shadow-md">Mật khẩu</Label>
                            <input 
                                type="password" 
                                placeholder="••••••••"
                                className="glass-input-dark w-full px-4 py-3 rounded-xl text-md"
                                value={password} onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                        <Button 
                          type="submit"
                          className="w-full bg-blue-600 hover:bg-blue-500 py-6 rounded-xl text-lg font-bold shadow-lg shadow-blue-900/50 transition-all hover:scale-[1.02] border border-blue-400/30" 
                          disabled={isLoading}
                        >
                          {isLoading ? <Loader2 className="animate-spin mr-2"/> : 'Đăng nhập ngay'}
                        </Button>
                    </form>
                </TabsContent>

                {/* --- FORM REGISTER --- */}
                <TabsContent value="register" className="space-y-5">
                    <form onSubmit={handleRegister} className="space-y-5">
                        <div className="space-y-2">
                            <Label className="text-white font-bold text-md drop-shadow-md">Họ và Tên</Label>
                            <input 
                                placeholder="Nguyễn Văn A"
                                className="glass-input-dark w-full px-4 py-3 rounded-xl text-md"
                                value={name} onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-white font-bold text-md drop-shadow-md">Email</Label>
                            <input 
                                type="email" placeholder="name@example.com"
                                className="glass-input-dark w-full px-4 py-3 rounded-xl text-md"
                                value={email} onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <Label className="text-white font-bold text-md drop-shadow-md">Mật khẩu</Label>
                                <input 
                                    type="password" 
                                    placeholder="Tối thiểu 6 ký tự"
                                    className="glass-input-dark w-full px-4 py-3 rounded-xl text-md"
                                    value={password} onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-white font-bold text-md drop-shadow-md">Nhập lại</Label>
                                <input 
                                    type="password" 
                                    placeholder="Xác nhận mật khẩu"
                                    className="glass-input-dark w-full px-4 py-3 rounded-xl text-md"
                                    value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)}
                                />
                            </div>
                        </div>
                        <Button 
                          type="submit"
                          className="w-full bg-cyan-600 hover:bg-cyan-500 py-6 rounded-xl text-lg font-bold shadow-lg shadow-cyan-900/50 transition-all hover:scale-[1.02] border border-cyan-400/30" 
                          disabled={isLoading}
                        >
                          {isLoading ? <Loader2 className="animate-spin mr-2"/> : 'Đăng ký miễn phí'}
                        </Button>
                    </form>
                </TabsContent>
            </Tabs>
        </div>

        <p className="text-center text-slate-400 text-xs mt-8 drop-shadow-md">
            © 2024 Weather Pro. All rights reserved.
        </p>
      </div>
    </div>
  );
};