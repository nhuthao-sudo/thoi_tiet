import axios from 'axios';
import { WeatherData, ForecastResponse } from '@/types/weather';

const API_KEY = '7d88a6f3d36342f8cf2ae44cb4204434';
const API_URL = 'https://api.openweathermap.org/data/2.5'

const api = axios.create({
  baseURL: API_URL,
  params: {
    appid: '7d88a6f3d36342f8cf2ae44cb4204434',
    units: 'metric', 
    lang: 'vi',    
  },
});

export const weatherApi = {
  getCurrent: async (city: string) => {
    const { data } = await api.get<WeatherData>('/weather', { params: { q: city } });
    return data;
  },
  getForecast: async (city: string) => {
    const { data } = await api.get<ForecastResponse>('/forecast', { params: { q: city } });
    return data;
  },
};