import { useState, useEffect, useRef } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { 
  ArrowLeft, User, Mail, Phone, MapPin, 
  Save, Camera, Shield, Bell, Award, Map, Calendar,
  X
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export const Profile = () => {
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Lấy dữ liệu từ LocalStorage - TẤT CẢ CÁC TRƯỜNG
  const [profile, setProfile] = useState(() => {
    // Kiểm tra nếu có dữ liệu trong localStorage
    const savedProfile = {
      name: localStorage.getItem('user_name') || 'Nguyễn Văn A',
      email: localStorage.getItem('user_email') || 'demo@weatherpro.com',
      phone: localStorage.getItem('user_phone') || '0912 345 678',
      location: localStorage.getItem('user_location') || 'Hà Nội, Việt Nam',
      bio: localStorage.getItem('user_bio') || 'Yêu thích thiên văn học và săn mây.',
      joinDate: localStorage.getItem('user_joinDate') || '10/12/2024',
      avatar: localStorage.getItem('user_avatar') || ''
    };
    
    // Kiểm tra nếu không có dữ liệu, tạo mặc định
    if (!localStorage.getItem('user_name')) {
      localStorage.setItem('user_name', savedProfile.name);
    }
    if (!localStorage.getItem('user_email')) {
      localStorage.setItem('user_email', savedProfile.email);
    }
    if (!localStorage.getItem('user_phone')) {
      localStorage.setItem('user_phone', savedProfile.phone);
    }
    if (!localStorage.getItem('user_location')) {
      localStorage.setItem('user_location', savedProfile.location);
    }
    if (!localStorage.getItem('user_bio')) {
      localStorage.setItem('user_bio', savedProfile.bio);
    }
    if (!localStorage.getItem('user_joinDate')) {
      localStorage.setItem('user_joinDate', savedProfile.joinDate);
    }
    
    return savedProfile;
  });

  const [avatarPreview, setAvatarPreview] = useState<string>(profile.avatar || '');

  useEffect(() => { 
    setMounted(true);
    // Load avatar từ localStorage khi component mount
    const savedAvatar = localStorage.getItem('user_avatar');
    if (savedAvatar) {
      setAvatarPreview(savedAvatar);
    }
    
    // Đảm bảo tất cả dữ liệu được load từ localStorage
    const loadProfileData = () => {
      setProfile({
        name: localStorage.getItem('user_name') || 'Nguyễn Văn A',
        email: localStorage.getItem('user_email') || 'demo@weatherpro.com',
        phone: localStorage.getItem('user_phone') || '0912 345 678',
        location: localStorage.getItem('user_location') || 'Hà Nội, Việt Nam',
        bio: localStorage.getItem('user_bio') || 'Yêu thích thiên văn học và săn mây.',
        joinDate: localStorage.getItem('user_joinDate') || '10/12/2024',
        avatar: localStorage.getItem('user_avatar') || ''
      });
    };
    
    loadProfileData();
  }, []);

  // Xử lý chọn file ảnh
  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  // Xử lý khi chọn file
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Kiểm tra định dạng file
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error('Chỉ chấp nhận file ảnh (JPEG, PNG, GIF, WebP)');
      return;
    }

    // Kiểm tra kích thước file (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File ảnh quá lớn. Vui lòng chọn file nhỏ hơn 5MB');
      return;
    }

    // Tạo URL preview
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setAvatarPreview(result);
      // Lưu vào localStorage ngay lập tức
      localStorage.setItem('user_avatar', result);
      toast.success('Đã cập nhật ảnh đại diện thành công!');
    };
    reader.readAsDataURL(file);
  };

  // Xóa ảnh đại diện
  const handleRemoveAvatar = () => {
    setAvatarPreview('');
    localStorage.removeItem('user_avatar');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    toast.success('Đã xóa ảnh đại diện');
  };

  // Xử lý lưu thông tin - LƯU TẤT CẢ DỮ LIỆU
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    // Sử dụng toast.promise để hiển thị loading và success
    toast.promise(
      new Promise<void>((resolve, reject) => {
        setTimeout(() => {
          try {
            // Lưu TẤT CẢ thông tin vào localStorage
            localStorage.setItem('user_name', profile.name);
            localStorage.setItem('user_email', profile.email);
            localStorage.setItem('user_phone', profile.phone);
            localStorage.setItem('user_location', profile.location);
            localStorage.setItem('user_bio', profile.bio);
            localStorage.setItem('user_joinDate', profile.joinDate);
            
            if (avatarPreview) {
              localStorage.setItem('user_avatar', avatarPreview);
            }
            
            setIsSaving(false);
            resolve();
          } catch (error) {
            setIsSaving(false);
            reject(error);
          }
        }, 1000);
      }),
      {
        loading: 'Đang lưu thông tin...',
        success: (
          <div>
            <div className="font-bold">✅ Đã cập nhật hồ sơ thành công!</div>
            <div className="text-sm">Thông tin của bạn đã được lưu</div>
          </div>
        ),
        error: <div className="font-bold">❌ Lỗi khi lưu hồ sơ!</div>,
      }
    );
  };

  // Hàm xử lý thay đổi cho từng trường
  const handleChange = (field: string, value: string) => {
    setProfile(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="min-h-screen w-full relative overflow-y-auto font-sans text-white bg-slate-950 pb-10">
      
      {/* Toast Container - GÓC DƯỚI BÊN PHẢI */}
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
      
      {/* --- CSS HIỆU ỨNG (Đồng bộ với Dashboard) --- */}
      <style>{`
        @keyframes aurora {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .bg-aurora {
          background: linear-gradient(-45deg, #0f172a, #1e3a8a, #4338ca, #0f172a);
          background-size: 400% 400%;
          animation: aurora 20s ease infinite;
        }
        .glass-card {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
        }
        .glass-input {
          background: rgba(0, 0, 0, 0.2);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: white;
          transition: all 0.3s ease;
        }
        .glass-input:focus {
          background: rgba(0, 0, 0, 0.4);
          border-color: #60a5fa;
          box-shadow: 0 0 0 2px rgba(96, 165, 250, 0.2);
          outline: none;
        }
      `}</style>

      {/* BACKGROUND */}
      <div className="fixed inset-0 bg-aurora z-0"></div>

      {/* NỘI DUNG CHÍNH */}
      <div className={`relative z-10 max-w-6xl mx-auto p-6 transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        
        {/* HEADER: Nút quay lại */}
        <div className="flex items-center justify-between mb-8 pt-4">
            <button 
                onClick={() => navigate({ to: '/' })}
                className="flex items-center gap-2 text-slate-300 hover:text-white px-4 py-2 rounded-xl hover:bg-white/10 transition-all"
            >
                <ArrowLeft size={20}/> Quay lại Dashboard
            </button>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-cyan-200">
                Hồ Sơ Cá Nhân
            </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* --- CỘT TRÁI: AVATAR & STATS --- */}
            <div className="lg:col-span-1 space-y-6">
                
                {/* Card Avatar với upload ảnh */}
                <div className="glass-card p-8 rounded-3xl text-center relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-blue-600/50 to-purple-600/50 z-0"></div>
                    
                    <div className="relative z-10 mt-10">
                        {/* Avatar Container */}
                        <div className="relative mx-auto w-32 h-32">
                          <div 
                            className="w-full h-full rounded-full p-1 bg-gradient-to-tr from-cyan-400 to-blue-600 shadow-xl cursor-pointer relative group-hover:scale-105 transition-transform duration-500"
                            onClick={handleAvatarClick}
                          >
                              <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center overflow-hidden border-4 border-slate-900">
                                  {avatarPreview ? (
                                    <img 
                                      src={avatarPreview} 
                                      alt="Avatar" 
                                      className="w-full h-full object-cover"
                                      onError={(e) => {
                                        // Nếu ảnh bị lỗi, hiển thị icon mặc định
                                        (e.target as HTMLImageElement).src = '';
                                        const parent = (e.target as HTMLImageElement).parentElement;
                                        if (parent) {
                                          const icon = document.createElement('div');
                                          icon.innerHTML = '<User size={64} class="text-slate-400"/>';
                                          parent.appendChild(icon);
                                        }
                                      }}
                                    />
                                  ) : (
                                    <User size={64} className="text-slate-400"/>
                                  )}
                              </div>
                              
                              {/* Nút upload camera */}
                              <div className="absolute bottom-0 right-0 p-2 bg-blue-600 rounded-full border-4 border-slate-900 hover:bg-blue-500 transition-colors">
                                  <Camera size={16} className="text-white"/>
                              </div>

                              {/* Nút xóa ảnh (chỉ hiện khi có ảnh) */}
                              {avatarPreview && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRemoveAvatar();
                                  }}
                                  className="absolute top-0 right-0 p-1.5 bg-red-600 rounded-full border-2 border-slate-900 hover:bg-red-500 transition-colors"
                                >
                                  <X size={12} className="text-white"/>
                                </button>
                              )}
                          </div>
                        </div>

                        {/* Input file ẩn */}
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileChange}
                          accept="image/*"
                          className="hidden"
                        />

                        <h2 className="text-2xl font-bold mt-4 text-white">{profile.name}</h2>
                        
                        <div className="mt-6 flex justify-center gap-2">
                            <span className="px-3 py-1 rounded-full bg-yellow-500/20 text-yellow-300 text-xs font-bold border border-yellow-500/30 flex items-center gap-1">
                                <Award size={12}/> VIP Member
                            </span>
                        </div>
                    </div>
                </div>

                {/* Card Thống Kê */}
                <div className="glass-card p-6 rounded-3xl">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-white">
                        <Shield size={18} className="text-cyan-400"/> Hoạt động
                    </h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/5">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-500/20 rounded-lg"><Map size={18} className="text-blue-400"/></div>
                                <span className="text-sm text-slate-300">Đã lưu</span>
                            </div>
                            <span className="font-bold text-white">5 TP</span>
                        </div>
                        <div className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/5">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-purple-500/20 rounded-lg"><Calendar size={18} className="text-purple-400"/></div>
                                <span className="text-sm text-slate-300">Tham gia</span>
                            </div>
                            <span className="font-bold text-white">{profile.joinDate}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- CỘT PHẢI: FORM CHỈNH SỬA --- */}
            <div className="lg:col-span-2">
                <div className="glass-card p-8 rounded-3xl h-full">
                    <h3 className="text-xl font-bold mb-6 text-white border-b border-white/10 pb-4">
                        Cập nhật thông tin
                    </h3>

                    <form onSubmit={handleSave} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Họ tên */}
                            <div className="space-y-2">
                                <label className="text-sm text-slate-300 font-medium flex items-center gap-2">
                                    <User size={16} className="text-blue-400"/> Họ và Tên
                                </label>
                                <input 
                                    type="text" 
                                    value={profile.name}
                                    onChange={(e) => handleChange('name', e.target.value)}
                                    className="glass-input w-full p-3 rounded-xl"
                                />
                            </div>

                            {/* Email */}
                            <div className="space-y-2">
                                <label className="text-sm text-slate-300 font-medium flex items-center gap-2">
                                    <Mail size={16} className="text-blue-400"/> Email
                                </label>
                                <input 
                                    type="email" 
                                    value={profile.email}
                                    onChange={(e) => handleChange('email', e.target.value)}
                                    className="glass-input w-full p-3 rounded-xl"
                                />
                            </div>

                            {/* Số điện thoại */}
                            <div className="space-y-2">
                                <label className="text-sm text-slate-300 font-medium flex items-center gap-2">
                                    <Phone size={16} className="text-blue-400"/> Số điện thoại
                                </label>
                                <input 
                                    type="text" 
                                    value={profile.phone}
                                    onChange={(e) => handleChange('phone', e.target.value)}
                                    className="glass-input w-full p-3 rounded-xl"
                                />
                            </div>

                            {/* Địa chỉ */}
                            <div className="space-y-2">
                                <label className="text-sm text-slate-300 font-medium flex items-center gap-2">
                                    <MapPin size={16} className="text-blue-400"/> Địa chỉ
                                </label>
                                <input 
                                    type="text" 
                                    value={profile.location}
                                    onChange={(e) => handleChange('location', e.target.value)}
                                    className="glass-input w-full p-3 rounded-xl"
                                />
                            </div>
                        </div>

                        {/* Bio */}
                        <div className="space-y-2">
                            <label className="text-sm text-slate-300 font-medium flex items-center gap-2">
                                <User size={16} className="text-blue-400"/> Giới thiệu bản thân
                            </label>
                            <textarea 
                                rows={4}
                                value={profile.bio}
                                onChange={(e) => handleChange('bio', e.target.value)}
                                className="glass-input w-full p-3 rounded-xl resize-none"
                            ></textarea>
                        </div>

                        {/* Cài đặt thông báo (Fake UI) */}
                        <div className="pt-4 border-t border-white/10">
                            <h4 className="text-sm font-bold text-white mb-4">Cài đặt ứng dụng</h4>
                            <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 mb-2">
                                <div className="flex items-center gap-3">
                                    <Bell size={18} className="text-yellow-400"/>
                                    <span className="text-sm text-slate-200">Nhận thông báo thời tiết xấu</span>
                                </div>
                                <input type="checkbox" defaultChecked className="w-5 h-5 accent-blue-500 rounded cursor-pointer"/>
                            </div>
                        </div>

                        {/* Nút Lưu */}
                        <div className="pt-4 flex justify-end">
                            <button 
                                type="submit"
                                disabled={isSaving}
                                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-xl font-bold shadow-lg shadow-blue-500/30 transition-all hover:scale-105 flex items-center gap-2 disabled:opacity-70"
                            >
                                {isSaving ? (
                                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                ) : <Save size={20}/>}
                                {isSaving ? 'Đang lưu...' : 'Lưu Thay Đổi'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};