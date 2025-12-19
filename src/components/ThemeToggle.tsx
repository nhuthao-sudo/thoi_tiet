import { useState, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';

export const ThemeToggle = () => {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const savedTheme = localStorage.getItem('weather_theme');
    if (savedTheme === 'light') {
      setIsDark(false);
      document.body.classList.add('light-mode');
    } else {
      setIsDark(true);
      document.body.classList.remove('light-mode');
    }
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.body.classList.add('light-mode');
      localStorage.setItem('weather_theme', 'light');
      setIsDark(false);
    } else {
      document.body.classList.remove('light-mode');
      localStorage.setItem('weather_theme', 'dark');
      setIsDark(true);
    }
  };

  return (
    <button 
      onClick={toggleTheme}
      className={`p-2 rounded-full transition-all duration-300 border shadow-md active:scale-95
        ${isDark 
            ? 'bg-slate-800 text-yellow-400 border-slate-700 hover:bg-slate-700' 
            : 'bg-white text-orange-500 border-orange-200 hover:bg-orange-50'
        }`}
      title={isDark ? "Chuyển sang chế độ Sáng" : "Chuyển sang chế độ Tối"}
    >
      {isDark ? <Sun size={20} className="animate-spin-slow"/> : <Moon size={20} />}
    </button>
  );
};