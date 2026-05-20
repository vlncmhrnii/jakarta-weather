// Mengambil tipe data agar struktur respons dan hasil olahan tetap konsisten.
import type { WeatherData, HourlyTemperature, TemperatureStats } from '../types/weather';

// Endpoint Open-Meteo yang dipakai untuk data cuaca Jakarta per jam.
const API_URL = 'https://api.open-meteo.com/v1/forecast?latitude=-6.2&longitude=106.8&hourly=temperature_2m';

// Ambil data mentah dari API sebelum diproses di UI.
export async function fetchWeatherData(): Promise<WeatherData> {
  const response = await fetch(API_URL);
  if (!response.ok) {
    throw new Error('Failed to fetch weather data');
  }
  return response.json();
}

// Ubah data hourly dari dua array terpisah menjadi array objek yang lebih mudah dirender.
export function parseHourlyData(data: WeatherData): HourlyTemperature[] {
  return data.hourly.time.map((time, index) => ({
    time,
    temperature: data.hourly.temperature_2m[index],
  }));
}

// Hitung ringkasan suhu agar UI bisa menampilkan current, min, max, dan average.
export function calculateStats(temperatures: number[]): TemperatureStats {
  const current = temperatures[0];
  const min = Math.min(...temperatures);
  const max = Math.max(...temperatures);
  const average = temperatures.reduce((a, b) => a + b) / temperatures.length;

  return {
    current: Math.round(current * 10) / 10,
    min: Math.round(min * 10) / 10,
    max: Math.round(max * 10) / 10,
    average: Math.round(average * 10) / 10,
  };
}

// Label sederhana supaya kartu suhu mudah dibaca pengguna.
export function getTemperatureLabel(temp: number): string {
  if (temp < 20) return 'Dingin';
  if (temp < 28) return 'Hangat';
  return 'Panas';
}

// Ambil jam dan menit dari string ISO agar tampil ringkas.
export function formatTime(isoTime: string): string {
  const [, time] = isoTime.split('T')
  return time.substring(0, 5)
}

// Format tanggal ISO menjadi nama hari dan tanggal lokal Indonesia.
export function formatDate(isoDate: string): string {
  const dateObj = new Date(isoDate + 'T00:00:00')
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }
  return dateObj.toLocaleDateString('id-ID', options)
}
