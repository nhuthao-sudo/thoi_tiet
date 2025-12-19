import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ThemeToggle } from '@/components/ThemeToggle';
import { 
  ShieldAlert, CloudLightning, CloudRain, 
  Wind, ArrowLeft, Phone, AlertTriangle, CheckCircle, Info, Flame,
  Siren, MapPin, Home
} from 'lucide-react';

export const Alerts = () => {
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  // --- MOCK DATA ---
  const activeAlerts = [
    {
      id: 1,
      level: 'danger',
      title: 'CẢNH BÁO BÃO KHẨN CẤP (Cơn bão số 3)',
      location: 'Ven biển Quảng Ninh - Nam Định',
      time: 'Cập nhật: 10 phút trước',
      content: 'Bão đang di chuyển nhanh với sức gió mạnh cấp 12, giật cấp 14. Đề nghị người dân chằng chống nhà cửa, tàu thuyền không ra khơi.'
    },
    {
      id: 2,
      level: 'warning',
      title: 'Cảnh báo Rét hại & Sương muối',
      location: 'Khu vực Miền núi phía Bắc',
      time: 'Hiệu lực: 17/12 - 20/12',
      content: 'Nhiệt độ về đêm xuống dưới 5 độ C. Cần giữ ấm cho gia súc và hoa màu.'
    }
  ];

  const safetyTips = [
    { icon: <CloudLightning size={32} className="text-purple-400"/>, title: 'Sấm sét', desc: 'Tuyệt đối không trú dưới gốc cây to. Tránh xa các vật dụng kim loại, cột điện, hàng rào sắt.' },
    { icon: <CloudRain size={32} className="text-blue-400"/>, title: 'Lũ lụt', desc: 'Ngắt ngay cầu dao điện. Kê cao đồ đạc. Không lội qua suối hoặc dòng nước chảy xiết.' },
    { icon: <Flame size={32} className="text-orange-400"/>, title: 'Hỏa hoạn', desc: 'Dùng khăn ẩm che mũi miệng. Di chuyển thấp người sát mặt đất để tránh ngạt khói.' },
    { icon: <Wind size={32} className="text-teal-400"/>, title: 'Bão lớn', desc: 'Gia cố cửa sổ bằng băng dính. Dự trữ nước sạch, đèn pin, sạc dự phòng và thực phẩm khô.' },
  ];

  return (
    <div className="min-h-screen w-full relative overflow-hidden font-sans pb-10 text-white">
      {/* --- CSS HIỆU ỨNG AURORA (Giống trang Profile) --- */}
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

      {/* Nền aurora gradient (giống Profile) */}
      <div className="fixed inset-0 bg-aurora z-0"></div>

      <div className={`relative z-10 max-w-5xl mx-auto p-4 transition-all duration-700 ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        
        {/* --- HEADER --- */}
        <div className="glass-card p-4 rounded-2xl flex justify-between items-center mb-8 sticky top-4 z-50 backdrop-blur-xl shadow-2xl">
            <div className="flex items-center gap-3">
                {/* NÚT QUAY LẠI DASHBOARD */}
                <button 
                    onClick={() => navigate({ to: '/' } as any)} 
                    className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl transition-all font-bold text-white hover:scale-105"
                >
                    <ArrowLeft size={20}/>
                    <span className="hidden md:inline">Trang chủ</span>
                </button>

                {/* TIÊU ĐỀ */}
                <h1 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2 ml-2">
                    <Siren className="text-red-500 animate-pulse" /> 
                    <span className="hidden sm:inline">Trung tâm</span> Cảnh báo
                </h1>
            </div>
            <ThemeToggle />
        </div>

        {/* --- 1. CẢNH BÁO ĐANG HIỆU LỰC --- */}
        <div className="mb-10">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <AlertTriangle className="text-yellow-400"/> Thiên tai đang diễn ra
            </h2>
            
            <div className="grid gap-6">
                {activeAlerts.length > 0 ? activeAlerts.map(alert => (
                    <div key={alert.id} className={`glass-card p-6 md:p-8 rounded-3xl border-l-8 relative overflow-hidden group hover:scale-[1.01] transition-transform shadow-xl ${alert.level === 'danger' ? 'border-l-red-500 bg-red-950/40' : 'border-l-orange-500 bg-orange-950/40'}`}>
                        <div className="absolute -top-4 -right-4 p-4 opacity-10 group-hover:opacity-20 transition-opacity rotate-12">
                            <ShieldAlert size={150} className="text-white"/>
                        </div>
                        
                        <div className="relative z-10">
                            <div className="flex flex-wrap items-center gap-3 mb-4">
                                <span className={`px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider shadow-lg flex items-center gap-2 ${alert.level === 'danger' ? 'bg-red-600 text-white animate-pulse' : 'bg-orange-500 text-white'}`}>
                                    {alert.level === 'danger' ? <Siren size={14}/> : <Info size={14}/>}
                                    {alert.level === 'danger' ? 'KHẨN CẤP' : 'CẢNH BÁO'}
                                </span>
                                <span className="text-slate-300 text-sm flex items-center gap-1 font-medium bg-black/20 px-3 py-1 rounded-full border border-white/5">
                                    <Info size={14}/> {alert.time}
                                </span>
                            </div>
                            
                            <h3 className="text-2xl md:text-3xl font-bold text-white mb-3 leading-tight">{alert.title}</h3>
                            
                            <p className="text-slate-200 font-medium mb-4 flex items-center gap-2">
                                <MapPin className="text-red-400" size={20}/> 
                                <span>Khu vực: <span className="text-white font-bold">{alert.location}</span></span>
                            </p>
                            
                            <div className="p-4 bg-white/5 rounded-2xl border border-white/10 text-slate-200 italic leading-relaxed">
                                "{alert.content}"
                            </div>
                        </div>
                    </div>
                )) : (
                    <div className="glass-card p-10 rounded-3xl text-center border-l-8 border-l-green-500 bg-green-900/20">
                        <CheckCircle size={80} className="mx-auto text-green-400 mb-6"/>
                        <h3 className="text-3xl font-bold text-white mb-2">An toàn</h3>
                        <p className="text-slate-300 text-lg">Hiện tại không có cảnh báo thiên tai nguy hiểm nào.</p>
                    </div>
                )}
            </div>
        </div>

        {/* --- 2. SỐ ĐIỆN THOẠI KHẨN CẤP (SOS) --- */}
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Phone className="text-green-400"/> Liên hệ khẩn cấp (SOS)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
            <a href="tel:112" className="glass-card p-5 rounded-2xl flex items-center gap-5 bg-red-600/20 border border-red-500/30 hover:bg-red-600/40 transition-all hover:scale-105 group cursor-pointer">
                <div className="w-16 h-16 bg-red-500 rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:rotate-12 transition-transform"><ShieldAlert size={32}/></div>
                <div><h3 className="font-black text-4xl text-white">112</h3><p className="text-red-200 font-medium">Tìm kiếm cứu nạn</p></div>
            </a>
            <a href="tel:114" className="glass-card p-5 rounded-2xl flex items-center gap-5 bg-orange-600/20 border border-orange-500/30 hover:bg-orange-600/40 transition-all hover:scale-105 group cursor-pointer">
                <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:rotate-12 transition-transform"><Flame size={32}/></div>
                <div><h3 className="font-black text-4xl text-white">114</h3><p className="text-orange-200 font-medium">Cứu hỏa</p></div>
            </a>
            <a href="tel:115" className="glass-card p-5 rounded-2xl flex items-center gap-5 bg-blue-600/20 border border-blue-500/30 hover:bg-blue-600/40 transition-all hover:scale-105 group cursor-pointer">
                <div className="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:rotate-12 transition-transform"><Phone size={32}/></div>
                <div><h3 className="font-black text-4xl text-white">115</h3><p className="text-blue-200 font-medium">Cấp cứu y tế</p></div>
            </a>
        </div>

        {/* --- 3. CẨM NANG AN TOÀN --- */}
        <div>
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <ShieldAlert className="text-blue-400"/> Kỹ năng sinh tồn
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {safetyTips.map((tip, idx) => (
                    <div key={idx} className="glass-card p-6 rounded-2xl hover:bg-white/10 transition-colors group border border-white/5 hover:border-white/20 flex flex-col h-full">
                        <div className="mb-4 bg-white/5 w-16 h-16 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner border border-white/5">
                            {tip.icon}
                        </div>
                        <h3 className="font-bold text-xl text-white mb-2">{tip.title}</h3>
                        <p className="text-sm text-slate-300 leading-relaxed flex-1">
                            {tip.desc}
                        </p>
                    </div>
                ))}
            </div>
        </div>

      </div>
    </div>
  );
};