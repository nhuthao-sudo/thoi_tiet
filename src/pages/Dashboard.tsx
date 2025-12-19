import { useState, useEffect, useRef, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useReactTable, getCoreRowModel, getPaginationRowModel, flexRender, ColumnDef } from '@tanstack/react-table';
import { useNavigate } from '@tanstack/react-router';
import { weatherApi } from '@/services/api';
import { ForecastItem } from '@/types/weather';
import { ThemeToggle } from '@/components/ThemeToggle';
import { 
  LogOut, Search, MapPin, Wind, Map as MapIcon, Droplets, Star, Trash2,
  Thermometer, Sun, Cloud, Calendar, Newspaper, User, Send, X, Bot, 
  Mic, Volume2, VolumeX, Radio, Sunrise, Sunset, Eye, Bell
} from 'lucide-react';

export const Dashboard = () => {
  const navigate = useNavigate();
  const [city, setCity] = useState('Hanoi');
  const [input, setInput] = useState('');
  const [mounted, setMounted] = useState(false);

  // --- STATE CHATBOT ---
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([{ id: 1, text: "Xin chào! Tôi là AI Weather.", sender: 'bot' }]);
  const [isListening, setIsListening] = useState(false); 
  const [voiceEnabled, setVoiceEnabled] = useState(true); 
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => { if (isChatOpen) messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isChatOpen]);

  // --- API DATA ---
  const weatherQuery = useQuery({
    queryKey: ['weather', city],
    queryFn: () => weatherApi.getCurrent(city),
    retry: false,
    refetchOnWindowFocus: false,
  });

  const forecastQuery = useQuery({
    queryKey: ['forecast', city],
    queryFn: () => weatherApi.getForecast(city),
    enabled: !!weatherQuery.data,
    refetchOnWindowFocus: false,
  });

  // --- CẤU HÌNH BẢNG DỰ BÁO ---
  const columns = useMemo<ColumnDef<ForecastItem>[]>(() => [
    {
      header: 'Thời gian',
      accessorKey: 'dt_txt',
      cell: ({ getValue }) => {
        const date = new Date(getValue() as string);
        return (
          <div>
            <div className="font-bold">{date.toLocaleDateString('vi-VN', {day: '2-digit', month: '2-digit'})}</div>
            <div className="text-xs opacity-80">{date.toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}</div>
          </div>
        )
      },
    },
    {
      header: 'Thời tiết',
      accessorFn: (row) => row.weather[0].description,
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <img src={`https://openweathermap.org/img/wn/${row.original.weather[0].icon}.png`} className="w-8 h-8"/>
          <span className="capitalize hidden md:inline text-xs font-medium">{row.original.weather[0].description}</span>
        </div>
      )
    },
    {
      header: 'Nhiệt độ',
      accessorFn: (row) => row.main.temp,
      cell: ({ row }) => <span className={`font-bold ${row.original.main.temp > 30 ? 'text-red-400' : 'text-cyan-400'}`}>{Math.round(row.original.main.temp)}°C</span>
    },
  ], []);

  const tableData = useMemo(() => forecastQuery.data?.list || [], [forecastQuery.data]);
  const table = useReactTable({ data: tableData, columns, getCoreRowModel: getCoreRowModel(), getPaginationRowModel: getPaginationRowModel(), initialState: { pagination: { pageSize: 5 } } });

  // --- HELPER FUNCTIONS ---
  const formatTime = (timestamp: number) => new Date(timestamp * 1000).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const speak = (text: string) => { if (!voiceEnabled) return; window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'vi-VN'; window.speechSynthesis.speak(u); };
  
  const handleSendMessage = (e: React.FormEvent | null, manualText?: string) => {
    if (e) e.preventDefault();
    const textToSend = manualText || chatInput;
    if (!textToSend.trim()) return;
    setMessages(prev => [...prev, { id: Date.now(), text: textToSend, sender: 'user' }]);
    setChatInput('');
    setTimeout(() => {
        let botResponse = "Tôi chưa hiểu ý bạn.";
        const lowerInput = textToSend.toLowerCase();
        const data = weatherQuery.data as any;
        if (!data) botResponse = "Chưa có dữ liệu thời tiết.";
        else if (lowerInput.includes('mưa')) botResponse = data.weather[0].description.includes('mưa') ? "Có mưa, nhớ mang dù!" : "Không mưa đâu.";
        else if (lowerInput.includes('nóng') || lowerInput.includes('nhiệt')) botResponse = `Nhiệt độ là ${Math.round(data.main.temp)} độ C.`;
        else botResponse = `Thời tiết tại ${city}: ${data.weather[0].description}, ${Math.round(data.main.temp)} độ.`;
        setMessages(prev => [...prev, { id: Date.now() + 1, text: botResponse, sender: 'bot' }]);
        speak(botResponse);
    }, 1000);
  };

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Trình duyệt không hỗ trợ.");
    const recognition = new SpeechRecognition();
    recognition.lang = 'vi-VN';
    setIsListening(true);
    recognition.start();
    recognition.onresult = (e: any) => { const t = e.results[0][0].transcript; setChatInput(t); handleSendMessage(null, t); setIsListening(false); };
    recognition.onerror = () => setIsListening(false);
  };

  // --- FAVORITE LOGIC ---
  const [favorites, setFavorites] = useState<string[]>(() => JSON.parse(localStorage.getItem('weather_favorites') || '[]'));
  
  const toggleFavorite = (c: string) => {
    const newFavs = favorites.includes(c) 
        ? favorites.filter(x => x !== c)
        : [...favorites, c];
    setFavorites(newFavs);
    localStorage.setItem('weather_favorites', JSON.stringify(newFavs));
  };

  return (
    <div className="min-h-screen w-full relative overflow-y-auto font-sans pb-32">
      <div className="fixed inset-0 bg-aurora z-0"></div>
      <div className="absolute -top-20 -right-20 opacity-20 animate-spin-slow z-0 pointer-events-none"><Sun size={400} className="text-yellow-500 blur-2xl"/></div>
      <div className="absolute top-40 left-10 opacity-10 animate-float z-0 pointer-events-none"><Cloud size={150} className="text-white"/></div>

      <div className={`relative z-10 p-4 md:p-6 transition-all duration-1000 ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        <div className="max-w-7xl mx-auto space-y-6">
            
            {/* --- HEADER --- */}
            <div className="glass-card p-4 rounded-2xl flex flex-col xl:flex-row justify-between items-center gap-4">
                <h1 className="text-3xl font-bold flex items-center gap-3">
                    <div className="bg-blue-600/30 p-2 rounded-full border border-blue-400/30 shadow-lg"><MapPin className="text-white" /></div>
                    <span className="text-white drop-shadow-md">Weather Pro</span>
                </h1>
                
                <div className="flex gap-2 w-full xl:w-auto justify-end items-center flex-wrap">
                    <ThemeToggle />
                    <button onClick={() => navigate({ to: '/news' } as any)} className="px-3 py-2 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center gap-2 font-bold hover:scale-105 transition-transform"><Newspaper size={18} className="text-purple-300"/> <span className="hidden md:inline">Tin tức</span></button>
                    <button onClick={() => navigate({ to: '/map' } as any)} className="px-3 py-2 bg-white/10 border border-white/20 rounded-xl flex items-center gap-2 font-bold hover:scale-105 transition-transform"><MapIcon size={18} className="text-cyan-300"/> <span className="hidden md:inline">Bản đồ</span></button>
                    
                    {/* --- NÚT CẢNH BÁO (ĐÃ GẮN LINK ĐẾN /ALERTS) --- */}
                    <button onClick={() => navigate({ to: '/alerts' } as any)} className="px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-2 font-bold hover:scale-105 transition-transform">
                        <Bell size={18} className="text-red-400 animate-pulse"/> 
                        <span className="hidden md:inline text-red-200">Cảnh báo</span>
                    </button>

                    <button onClick={() => navigate({ to: '/profile' } as any)} className="px-3 py-2 bg-yellow-500/10 border border-yellow-500/20 rounded-xl flex items-center gap-2 font-bold hover:scale-105 transition-transform"><User size={18} className="text-yellow-300"/> <span className="hidden md:inline text-yellow-100">Hồ sơ</span></button>
                    <button onClick={() => { localStorage.removeItem('weather_pro_token'); window.location.href='/login';}} className="px-3 py-2 bg-red-600 rounded-xl flex items-center gap-2 font-bold hover:bg-red-500 text-white shadow-lg"><LogOut size={18}/></button>
                </div>
            </div>

            {/* --- SEARCH BAR --- */}
            <form onSubmit={(e) => { e.preventDefault(); if(input) setCity(input); }} className="relative group max-w-2xl mx-auto">
                <div className="relative flex items-center bg-slate-900/40 backdrop-blur-xl rounded-full border border-white/20 shadow-2xl">
                    <div className="pl-4"><Search className="text-blue-400 w-6 h-6" /></div>
                    <input className="w-full bg-transparent text-white p-4 pl-3 outline-none placeholder:text-slate-400 font-medium rounded-full text-lg" placeholder="Nhập tên thành phố..." value={input} onChange={e => setInput(e.target.value)}/>
                    <button type="submit" className="mr-2 p-2 bg-blue-600 rounded-full hover:bg-blue-500 text-white"><Search size={16}/></button>
                </div>
            </form>

            {/* --- FAVORITE CHIPS --- */}
            {favorites.length > 0 && (
              <div className="flex justify-center gap-2 pt-2 flex-wrap">
                {favorites.map(f => (
                  <button key={f} onClick={() => setCity(f)} className={`px-4 py-1.5 rounded-full text-sm border backdrop-blur-md flex items-center gap-2 transition-all shadow-sm ${city === f ? 'bg-blue-600 text-white border-blue-400' : 'bg-white/10 text-slate-300 border-white/10 hover:bg-white/20'}`}>
                    <Star size={14} className="fill-yellow-400 text-yellow-400" />
                    <span className="font-bold">{f}</span>
                    <Trash2 size={14} className="text-red-400 hover:text-red-500 hover:scale-125 transition-transform ml-1" onClick={(e)=>{e.stopPropagation(); toggleFavorite(f)}}/>
                  </button>
                ))}
              </div>
            )}

            {/* --- MAIN CONTENT --- */}
            {weatherQuery.data && (
                (() => {
                    // Logic lấy tên và kiểm tra Favorite
                    const currentName = (weatherQuery.data as any).name;
                    const isFav = favorites.includes(currentName);

                    return (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            
                            {/* --- CỘT TRÁI: THÔNG TIN CHÍNH --- */}
                            <div className="lg:col-span-1 glass-card p-8 rounded-3xl text-center text-white relative">
                                
                                {/* NÚT NGÔI SAO VÀNG (ĐÃ FIX) */}
                                <button 
                                    onClick={() => toggleFavorite(currentName)} 
                                    className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 transition-all hover:scale-110 group"
                                >
                                    <Star 
                                        size={32} 
                                        strokeWidth={isFav ? 0 : 2}
                                        className={`transition-all duration-300 ${
                                            isFav 
                                            ? "fill-yellow-400 text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.8)] scale-110" 
                                            : "text-white/50 group-hover:text-yellow-200"
                                        }`}
                                    />
                                </button>
                                
                                <h2 className="text-4xl font-bold">{currentName}</h2>
                                <img src={`https://openweathermap.org/img/wn/${(weatherQuery.data as any).weather[0].icon}@4x.png`} className="w-48 h-48 mx-auto animate-float"/>
                                <div className="text-8xl font-bold">{Math.round((weatherQuery.data as any).main.temp)}°</div>
                                
                                {/* GRID THÔNG SỐ (6 Ô) */}
                                <div className="grid grid-cols-2 gap-3 mt-6">
                                    <div className="bg-black/20 p-3 rounded-2xl border border-white/5">
                                        <Droplets className="mx-auto text-cyan-300 mb-1"/>
                                        <span className="text-xs opacity-70 block mb-1">Độ ẩm</span>
                                        <span className="font-bold">{(weatherQuery.data as any).main.humidity}%</span>
                                    </div>
                                    <div className="bg-black/20 p-3 rounded-2xl border border-white/5">
                                        <Wind className="mx-auto text-teal-300 mb-1"/>
                                        <span className="text-xs opacity-70 block mb-1">Gió</span>
                                        <span className="font-bold">{(weatherQuery.data as any).wind.speed} m/s</span>
                                    </div>
                                    <div className="bg-black/20 p-3 rounded-2xl border border-white/5">
                                        <Thermometer className="mx-auto text-red-300 mb-1"/>
                                        <span className="text-xs opacity-70 block mb-1">Cảm giác</span>
                                        <span className="font-bold">{Math.round((weatherQuery.data as any).main.feels_like)}°</span>
                                    </div>
                                    <div className="bg-black/20 p-3 rounded-2xl border border-white/5">
                                        <Eye className="mx-auto text-blue-300 mb-1"/>
                                        <span className="text-xs opacity-70 block mb-1">nhìn</span>
                                        <span className="font-bold">{((weatherQuery.data as any).visibility / 1000).toFixed(1)} km</span>
                                    </div>
                                    <div className="bg-black/20 p-3 rounded-2xl border border-white/5">
                                        <Sunrise className="mx-auto text-orange-300 mb-1"/>
                                        <span className="text-xs opacity-70 block mb-1">Mọc</span>
                                        <span className="font-bold">{formatTime((weatherQuery.data as any).sys.sunrise)}</span>
                                    </div>
                                    <div className="bg-black/20 p-3 rounded-2xl border border-white/5">
                                        <Sunset className="mx-auto text-purple-300 mb-1"/>
                                        <span className="text-xs opacity-70 block mb-1">Đơn vị</span>
                                        <span className="font-bold">{formatTime((weatherQuery.data as any).sys.sunset)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* --- CỘT PHẢI: BẢNG DỰ BÁO --- */}
                            <div className="lg:col-span-2 glass-card rounded-3xl p-6 flex flex-col">
                                <h3 className="text-xl font-bold text-white mb-4 flex gap-2"><Calendar/> Dự báo 5 ngày</h3>
                                <div className="flex-1 overflow-auto">
                                <table className="w-full text-left text-sm text-slate-200">
                                    <thead className="bg-white/5">
                                    {table.getHeaderGroups().map(hg => <tr key={hg.id}>{hg.headers.map(h => <th key={h.id} className="p-4">{flexRender(h.column.columnDef.header, h.getContext())}</th>)}</tr>)}
                                    </thead>
                                    <tbody>
                                    {table.getRowModel().rows.map(row => <tr key={row.id} className="hover:bg-white/5">{row.getVisibleCells().map(cell => <td key={cell.id} className="p-4">{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}
                                    </tbody>
                                </table>
                                </div>
                                <div className="flex justify-end gap-3 mt-4"><button onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} className="px-4 py-2 bg-white/10 rounded disabled:opacity-30">Trước</button><button onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} className="px-4 py-2 bg-white/10 rounded disabled:opacity-30">Sau</button></div>
                            </div>
                        </div>
                    );
                })()
            )}
        </div>
      </div>

      {/* --- CHATBOT --- */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
        <div className={`glass-card w-80 md:w-96 rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 mb-4 ${isChatOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0 h-0'}`}>
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 flex justify-between items-center text-white font-bold"><div className="flex gap-2"><Bot/> Thời tiết AI</div><div className="flex gap-2"><button onClick={() => setVoiceEnabled(!voiceEnabled)}>{voiceEnabled ? <Volume2 size={18}/> : <VolumeX size={18}/>}</button><X size={18} onClick={() => setIsChatOpen(false)} className="cursor-pointer"/></div></div>
            <div className="h-80 bg-slate-900/90 p-4 overflow-y-auto chat-scroll flex flex-col gap-3 text-sm">{messages.map(m => (<div key={m.id} className={`p-3 rounded-xl max-w-[80%] ${m.sender==='user'?'ml-auto bg-blue-600 text-white':'bg-white/10 text-slate-200'}`}>{m.text}</div>))} <div ref={messagesEndRef}/></div>
            <div className="p-3 bg-slate-900 border-t border-white/10 flex gap-2 items-center"><button onClick={startListening} className={`p-2 rounded-full ${isListening?'bg-red-500 animate-pulse':'bg-white/10'}`}><Mic size={18} className="text-white"/></button><form onSubmit={(e)=>handleSendMessage(e)} className="flex-1 flex gap-2"><input className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 text-white" value={chatInput} onChange={e=>setChatInput(e.target.value)} placeholder="Hỏi..."/><button type="submit" className="p-2 bg-blue-600 rounded-xl text-white"><Send size={16}/></button></form></div>
        </div>
        <button onClick={() => setIsChatOpen(!isChatOpen)} className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform">{isChatOpen ? <X size={28} className="text-white"/> : <Radio size={28} className="text-white animate-pulse"/>}</button>
      </div>
    </div>
  );
};