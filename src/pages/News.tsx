// News.tsx
import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft, Calendar, User, ArrowRight, 
  Newspaper, CloudRain, Eye, X, Clock, Tag
} from 'lucide-react';

// Types
interface NewsItem {
  id: number;
  title: string;
  summary: string;
  image: string;
  date: string;
  author: string;
  category: string;
  hot: boolean;
  views?: number;
}

// Modal component
const NewsModal = ({ 
  isOpen, 
  onClose, 
  news 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  news: NewsItem | null;
}) => {
  if (!isOpen || !news) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div 
        className="glass-card rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
          {/* Nút đóng */}
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 bg-black/60 backdrop-blur rounded-full text-white hover:bg-black/80 transition-colors"
          >
            <X size={20} />
          </button>
          
          {/* Hình ảnh */}
          <div className="h-64 md:h-80 relative overflow-hidden rounded-t-2xl">
            <img 
              src={news.image} 
              className="w-full h-full object-cover"
              alt={news.title}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
            
            {/* Badge category */}
            <div className="absolute top-4 left-4">
              <span className={`px-3 py-1.5 rounded-full text-xs font-bold backdrop-blur border ${
                news.hot 
                  ? 'bg-red-600/80 text-white border-red-500' 
                  : 'bg-blue-600/80 text-white border-blue-500'
              }`}>
                {news.hot ? '🔥 TIN NÓNG' : news.category}
              </span>
            </div>
          </div>
          
          {/* Nội dung */}
          <div className="p-6 md:p-8">
            <div className="flex flex-wrap items-center gap-4 mb-6 text-sm text-slate-400">
              <span className="flex items-center gap-2">
                <Calendar size={14} /> {news.date}
              </span>
              <span className="flex items-center gap-2">
                <User size={14} /> {news.author}
              </span>
              <span className="flex items-center gap-2">
                <Eye size={14} /> {news.views || 0} lượt xem
              </span>
              {!news.hot && (
                <span className="flex items-center gap-2">
                  <Tag size={14} /> {news.category}
                </span>
              )}
            </div>
            
            <h2 className="text-2xl md:text-3xl font-bold mb-6 text-white">
              {news.title}
            </h2>
            
            <div className="prose prose-invert max-w-none">
              <p className="text-lg text-slate-300 mb-6">
                {news.summary}
              </p>
              
              {/* Thông tin bổ sung */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="glass-card p-4 rounded-xl border border-blue-500/20">
                  <h4 className="font-bold text-blue-300 mb-2 flex items-center gap-2">
                    <Clock size={16} /> Thời gian đăng
                  </h4>
                  <p className="text-sm text-slate-400">{news.date}</p>
                </div>
                
                <div className="glass-card p-4 rounded-xl border border-green-500/20">
                  <h4 className="font-bold text-green-300 mb-2 flex items-center gap-2">
                    <User size={16} /> Tác giả
                  </h4>
                  <p className="text-sm text-slate-400">{news.author}</p>
                </div>
                
                <div className="glass-card p-4 rounded-xl border border-purple-500/20">
                  <h4 className="font-bold text-purple-300 mb-2 flex items-center gap-2">
                    <Tag size={16} /> Danh mục
                  </h4>
                  <p className="text-sm text-slate-400">{news.category}</p>
                </div>
              </div>
            </div>
            
            {/* CTA buttons */}
            <div className="flex flex-wrap gap-3 pt-6 border-t border-white/10">
              <Button 
                onClick={onClose}
                variant="outline"
                className="border-white/20 text-slate-300 hover:text-white hover:bg-white/10"
              >
                Đóng
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const News = () => {
  const navigate = useNavigate();
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [showModal, setShowModal] = useState(false);
  
  // Hàm lấy dữ liệu tin tức
  const loadNews = () => {
    try {
      // Thử lấy từ localStorage trước
      const savedNews = localStorage.getItem('admin_news');
      
      if (savedNews) {
        const parsedNews = JSON.parse(savedNews);
        const formattedNews: NewsItem[] = parsedNews.map((item: any) => ({
          id: item.id || Date.now() + Math.random(),
          title: item.title || 'Không có tiêu đề',
          summary: item.summary || 'Không có tóm tắt',
          image: item.image || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1000&auto=format&fit=crop',
          date: item.date || new Date().toLocaleDateString('vi-VN'),
          author: item.author || 'Không rõ tác giả',
          category: item.category || 'Thời tiết',
          hot: item.hot || false,
          views: item.views || 0
        }));
        
        setNews(formattedNews);
      } else {
        // Dữ liệu mặc định
        const defaultNews: NewsItem[] = [
          {
            id: 1,
            title: "Siêu bão nhiệt đới sắp đổ bộ vào Biển Đông, sức gió giật cấp 15",
            summary: "Trung tâm dự báo khí tượng thủy văn quốc gia cảnh báo một áp thấp nhiệt đới đang mạnh lên thành bão, di chuyển nhanh theo hướng Tây Bắc. Người dân vùng biển cần theo dõi sát diễn biến và chuẩn bị các biện pháp phòng tránh.",
            image: "https://images.unsplash.com/photo-1527482797697-8795b05a13fe?q=80&w=1000&auto=format&fit=crop",
            date: "10/12/2025",
            author: "Ban Thời Sự",
            category: "Bão Lũ",
            hot: true,
            views: 1245
          },
          {
            id: 2,
            title: "Hà Nội đón đợt không khí lạnh tăng cường, nhiệt độ giảm sâu",
            summary: "Người dân thủ đô cần chuẩn bị áo ấm khi nhiệt độ dự kiến xuống dưới 12 độ C vào ban đêm trong đợt rét đậm này. Không khí lạnh sẽ ảnh hưởng đến toàn bộ khu vực Bắc Bộ trong 3 ngày tới.",
            image: "https://images.unsplash.com/photo-1485433592409-9018bf0856bf?q=80&w=1000&auto=format&fit=crop",
            date: "09/12/2025",
            author: "Nguyễn Văn A",
            category: "Không khí lạnh",
            hot: false,
            views: 856
          },
          {
            id: 3,
            title: "TP.HCM nắng nóng kỷ lục, chỉ số UV đạt mức nguy hại",
            summary: "Nắng nóng gay gắt kéo dài tại Nam Bộ, người dân được khuyến cáo hạn chế ra đường vào khung giờ trưa từ 11h - 14h. Nhiệt độ có thể lên tới 38 độ C tại một số khu vực.",
            image: "https://images.unsplash.com/photo-1504370805625-d32c54b16100?q=80&w=1000&auto=format&fit=crop",
            date: "08/12/2025",
            author: "Lê Thị B",
            category: "Nắng nóng",
            hot: false,
            views: 921
          },
          {
            id: 4,
            title: "Miền Trung đối mặt với mưa lớn diện rộng",
            summary: "Các tỉnh từ Thừa Thiên Huế đến Khánh Hòa sẽ có mưa to đến rất to trong 24 giờ tới, nguy cơ ngập lụt cục bộ tại các vùng trũng thấp.",
            image: "https://images.unsplash.com/photo-1430760903787-8d177e63f8b8?q=80&w=1000&auto=format&fit=crop",
            date: "07/12/2025",
            author: "Trung tâm Dự báo Khí tượng",
            category: "Mưa lũ",
            hot: false,
            views: 734
          },
          {
            id: 5,
            title: "Chất lượng không khí Hà Nội ở mức báo động",
            summary: "AQI tại nhiều điểm đo ở Hà Nội vượt ngưỡng 150, thuộc nhóm có hại cho sức khỏe. Người dân được khuyến cáo hạn chế ra ngoài, đeo khẩu trang khi di chuyển.",
            image: "https://images.unsplash.com/photo-1584267385494-9fdd9a71ad75?q=80&w=1000&auto=format&fit=crop",
            date: "06/12/2025",
            author: "Môi trường & Đời sống",
            category: "Chất lượng không khí",
            hot: false,
            views: 645
          },
          {
            id: 6,
            title: "Dự báo thời tiết Tết Nguyên đán 2026",
            summary: "Theo nhận định của các chuyên gia, Tết Nguyên đán Bính Ngọ 2026 sẽ có không khí lạnh nhưng ít khả năng có rét đậm, rét hại như những năm trước.",
            image: "https://images.unsplash.com/photo-1547407139-3c921a66005c?q=80&w=1000&auto=format&fit=crop",
            date: "05/12/2025",
            author: "Dự báo Dài hạn",
            category: "Dự báo",
            hot: false,
            views: 1123
          }
        ];
        
        setNews(defaultNews);
      }
    } catch (error) {
      console.error('Lỗi khi đọc dữ liệu tin tức:', error);
      setNews([]);
    } finally {
      setLoading(false);
    }
  };

  // Hàm tăng lượt xem
  const incrementViewCount = (id: number) => {
    const updatedNews = news.map(item => {
      if (item.id === id) {
        return {
          ...item,
          views: (item.views || 0) + 1
        };
      }
      return item;
    });
    
    setNews(updatedNews);
  };

  // Hàm xử lý click vào bài viết
  const handleNewsClick = (newsItem: NewsItem) => {
    // Tăng lượt xem
    incrementViewCount(newsItem.id);
    
    // Hiển thị modal
    setSelectedNews(newsItem);
    setShowModal(true);
  };

  // Load dữ liệu khi component mount
  useEffect(() => {
    loadNews();
  }, []);

  // Tách dữ liệu: tin nóng và tin thường
  const featuredNews = news.find(n => n.hot);
  const otherNews = news.filter(n => !n.hot);

  if (loading) {
    return (
      <div className="min-h-screen w-full relative overflow-y-auto font-sans text-white bg-slate-950 pb-10">
        <div className="fixed inset-0 bg-aurora z-0"></div>
        <div className="relative z-10 max-w-7xl mx-auto p-6">
          <div className="flex justify-center items-center h-96">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-slate-300">Đang tải tin tức...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <NewsModal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        news={selectedNews} 
      />
      
      <div className="min-h-screen w-full relative overflow-y-auto font-sans text-white bg-slate-950 pb-10">
        {/* NỀN */}
        <div className="fixed inset-0 bg-aurora z-0"></div>

        {/* NỘI DUNG CHÍNH */}
        <div className="relative z-10 max-w-7xl mx-auto p-6">
          
          {/* HEADER */}
          <div className="flex items-center justify-between mb-8 pt-4">
              <div className="flex items-center gap-4">
                  <Button 
                      variant="ghost" 
                      onClick={() => navigate({ to: '/' })}
                      className="text-slate-300 hover:text-white hover:bg-white/10"
                  >
                      <ArrowLeft className="mr-2 h-4 w-4"/> Quay lại
                  </Button>
              </div>
              
              <div className="flex items-center gap-4">
                  <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
                      <Newspaper className="text-cyan-400" />
                      <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 to-blue-300">
                          Tin Tức Thời Tiết
                      </span>
                  </h1>
              </div>
          </div>

          {/* --- 1. BÀI VIẾT NỔI BẬT (HERO) --- */}
          {featuredNews && (
              <div 
                className="glass-card rounded-3xl overflow-hidden mb-12 shadow-2xl group cursor-pointer relative h-[400px] md:h-[450px]"
                onClick={() => handleNewsClick(featuredNews)}
              >
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-10"></div>
                  
                  <img 
                      src={featuredNews.image} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      alt={featuredNews.title}
                  />
                  
                  <div className="absolute bottom-0 left-0 z-20 p-6 md:p-8 w-full md:w-3/4">
                      <span className="inline-block px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-full mb-3 shadow-lg shadow-red-600/50">
                          TIN NÓNG • {featuredNews.category}
                      </span>
                      <h2 className="text-2xl md:text-3xl font-bold leading-tight mb-4 text-white drop-shadow-md group-hover:text-cyan-300 transition-colors">
                          {featuredNews.title}
                      </h2>
                      <p className="text-slate-200 text-base md:text-lg mb-4 line-clamp-2">
                          {featuredNews.summary}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 md:gap-6 text-sm text-slate-300">
                          <span className="flex items-center gap-2 font-medium text-blue-300">
                            <User size={14}/> {featuredNews.author}
                          </span>
                          <span className="flex items-center gap-2">
                            <Calendar size={14}/> {featuredNews.date}
                          </span>
                          <span className="flex items-center gap-2 text-amber-300">
                            <Eye size={14}/> {featuredNews.views || 0} lượt xem
                          </span>
                      </div>
                  </div>
              </div>
          )}

          {/* --- 2. DANH SÁCH TIN TỨC --- */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-white">
              <CloudRain className="text-blue-400" />
              Tin tức mới nhất
              <span className="text-sm font-normal text-slate-400 ml-2">({news.length} bài viết)</span>
            </h2>
            
            {news.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {news.map((newsItem) => (
                    <div 
                      key={newsItem.id} 
                      className="glass-card rounded-2xl overflow-hidden hover-card transition-all duration-300 cursor-pointer group flex flex-col h-full"
                      onClick={() => handleNewsClick(newsItem)}
                    >
                        <div className="relative h-48 overflow-hidden">
                            <img 
                                src={newsItem.image} 
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                alt={newsItem.title}
                            />
                            <div className="absolute top-4 left-4 z-10">
                                <span className={`px-2 py-1 backdrop-blur rounded text-xs font-medium border ${
                                  newsItem.hot
                                    ? 'bg-red-600/80 text-white border-red-500'
                                    : 'bg-black/60 text-white border-white/10'
                                }`}>
                                    {newsItem.category}
                                </span>
                            </div>
                            {newsItem.hot && (
                              <div className="absolute top-4 right-4 z-10">
                                <span className="px-2 py-1 bg-red-600/80 backdrop-blur rounded text-xs font-bold border border-red-500 text-white animate-pulse">
                                    🔥 HOT
                                </span>
                              </div>
                            )}
                            <div className="absolute top-12 right-4 z-10 flex items-center gap-1 text-xs text-slate-300 bg-black/40 backdrop-blur px-2 py-1 rounded-full">
                                <Eye size={10} /> {newsItem.views || 0}
                            </div>
                        </div>
                        
                        <div className="p-6 flex flex-col flex-1">
                            <h3 className="text-lg font-bold mb-3 line-clamp-2 text-white group-hover:text-blue-300 transition-colors">
                                {newsItem.title}
                            </h3>
                            <p className="text-slate-400 text-sm line-clamp-3 mb-4 flex-1">
                                {newsItem.summary}
                            </p>
                            
                            <div className="flex items-center justify-between pt-4 border-t border-white/10 mt-auto">
                                <div className="flex items-center gap-4">
                                  <span className="text-xs text-slate-500 flex items-center gap-1">
                                      <Calendar size={12}/> {newsItem.date}
                                  </span>
                                  <span className="text-xs text-slate-500 flex items-center gap-1">
                                      <User size={12}/> {newsItem.author}
                                  </span>
                                </div>
                                <span className="text-xs text-cyan-400 font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                                    Xem chi tiết <ArrowRight size={12}/>
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 glass-card rounded-2xl">
                <Newspaper className="w-12 h-12 mx-auto mb-4 text-slate-600" />
                <p className="text-slate-400">Chưa có tin tức nào</p>
                <p className="text-sm text-slate-500 mt-2">Hãy quay lại sau để xem tin tức mới</p>
              </div>
            )}
          </div>

          {/* FOOTER */}
          <div className="mt-12 text-center text-slate-500 text-sm pb-8">
            <div className="glass-card p-6 rounded-2xl">
              <p className="font-medium text-slate-300 mb-2">Thông tin</p>
              <p className="text-xs text-slate-400">
                Tin tức thời tiết được cập nhật liên tục từ các nguồn đáng tin cậy. 
                Dữ liệu mang tính chất tham khảo.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};