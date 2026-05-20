// Interface untuk struktur respons dari API Open-Meteo
export interface WeatherData {
  latitude: number; // Garis lintang lokasi
  longitude: number; // Garis bujur lokasi
  hourly: {
    time: string[]; // Array waktu dalam format ISO 8601
    temperature_2m: number[]; // Array suhu per jam dalam Celsius
  };
}

// Interface untuk data suhu per jam yang sudah diformat
export interface HourlyTemperature {
  time: string; // Waktu pengukuran suhu
  temperature: number; // Nilai suhu dalam Celsius
}

// Interface untuk statistik suhu harian (min, max, rata-rata)
export interface TemperatureStats {
  current: number; // Suhu saat ini
  min: number; // Suhu terendah dalam hari
  max: number; // Suhu tertinggi dalam hari
  average: number; // Rata-rata suhu dalam hari
}
