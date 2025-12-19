import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { MapContainer, TileLayer } from 'react-leaflet';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

import 'leaflet/dist/leaflet.css';

const API_KEY = '7d88a6f3d36342f8cf2ae44cb4204434';

export const WeatherMap = () => {
  const navigate = useNavigate();
  const [layer, setLayer] = useState('temp_new');

  return (
    <div className="min-h-screen bg-slate-950 p-4 font-sans text-white">
      <div className="max-w-6xl mx-auto space-y-4">
        <div className="flex justify-between items-center bg-slate-900 p-4 rounded-lg border border-slate-800">
            <Button variant="ghost" onClick={() => navigate({ to: '/' })}>⬅ Quay lại</Button>
            
            <select 
                value={layer} 
                onChange={(e) => setLayer(e.target.value)}
                className="bg-slate-800 text-white p-2 rounded border border-slate-700"
            >
                <option value="temp_new">Nhiệt độ</option>
                <option value="clouds_new">Mây</option>
                <option value="precipitation_new">Mưa</option>
            </select>
        </div>

        <Card className="border-slate-800 overflow-hidden shadow-2xl p-0 bg-slate-900">
            {/* Chiều cao cố định 600px */}
            <div style={{ height: '600px', width: '100%' }}>
                <MapContainer 
                    center={[16.04, 108.20]} 
                    zoom={6} 
                    style={{ height: '100%', width: '100%' }}
                >
                    <TileLayer 
                        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" 
                        attribution="CARTO"
                    />
                    {API_KEY && (
                        <TileLayer 
                            key={layer}
                            url={`https://tile.openweathermap.org/map/${layer}/{z}/{x}/{y}.png?appid=${API_KEY}`}
                        />
                    )}
                </MapContainer>
            </div>
        </Card>
      </div>
    </div>
  );
};