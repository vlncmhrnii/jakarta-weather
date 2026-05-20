<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import './App.css'
import {
  calculateStats,
  fetchWeatherData,
  formatDate,
  formatTime,
  getTemperatureLabel,
  parseHourlyData,
} from './services/weatherService'
import type { HourlyTemperature, WeatherData } from './types/weather'

// State utama untuk menyimpan data hasil fetch dan status tampilan.
const hourlyData = ref<HourlyTemperature[]>([])
const selectedDay = ref<string | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)

// Daftar hari unik yang tersedia dari data hourly.
const availableDays = computed(() =>
  Array.from(new Set(hourlyData.value.map((item) => item.time.split('T')[0]))),
)

// Hari aktif dipakai sebagai acuan filter data yang ditampilkan.
const activeDay = computed(() => selectedDay.value ?? availableDays.value[0] ?? '')

// Hanya ambil data yang masuk ke hari aktif.
const selectedDayData = computed(() =>
  hourlyData.value.filter((item) => item.time.startsWith(activeDay.value)),
)

// Statistik suhu dihitung ulang setiap kali data hari aktif berubah.
const selectedDayStats = computed(() =>
  selectedDayData.value.length > 0
    ? calculateStats(selectedDayData.value.map((item) => item.temperature))
    : null,
)

// Label tanggal yang sudah diformat untuk ditampilkan di UI.
const selectedDayLabel = computed(() => (activeDay.value ? formatDate(activeDay.value) : ''))

// Alur utama aplikasi: ambil data, ubah jadi format hourly, lalu tentukan hari aktif.
async function loadWeatherData() {
  try {
    loading.value = true
    error.value = null

    const data: WeatherData = await fetchWeatherData()
    const hourly = parseHourlyData(data)
    hourlyData.value = hourly

    const uniqueDays = Array.from(new Set(hourly.map((item) => item.time.split('T')[0])))
    selectedDay.value =
      selectedDay.value && uniqueDays.includes(selectedDay.value)
        ? selectedDay.value
        : uniqueDays[0] ?? null
  } catch (caughtError) {
    error.value = caughtError instanceof Error ? caughtError.message : 'Gagal memuat data cuaca'
  } finally {
    loading.value = false
  }
}

// Mengubah pilihan hari dari tombol filter.
function selectDay(day: string) {
  selectedDay.value = day
}

// Jalankan fetch pertama kali saat komponen selesai dibuat.
onMounted(() => {
  void loadWeatherData()
})
</script>

<template>
  <div class="app">
    <!-- Tiga state utama UI: loading, error, atau konten utama. -->
    <div v-if="loading" class="loading">Memuat data cuaca...</div>

    <div v-else-if="error" class="error">Error: {{ error }}</div>

    <template v-else>
      <!-- Header aplikasi berisi judul dan lokasi data. -->
      <header class="header">
        <div class="location">
          <span>Jakarta, Indonesia · -6.2, 106.8</span>
        </div>
        <h1 class="title">Cuaca Jakarta</h1>
        <p class="subtitle">Prakiraan suhu per jam. Pilih hari untuk melihat detailnya.</p>
      </header>

      <!-- Ringkasan suhu hari aktif. -->
      <section v-if="selectedDayStats" class="current-temp">
        <div class="temp-display">
          <span class="temp-value">{{ selectedDayStats.current }}</span>
          <span class="temp-unit">°C</span>
          <span class="temp-time">{{ selectedDayLabel }}</span>
        </div>
      </section>

      <!-- Statistik harian: minimum, maksimum, dan rata-rata. -->
      <section v-if="selectedDayStats" class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Min hari dipilih</div>
          <div class="stat-value">{{ selectedDayStats.min }}°C</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Maks hari dipilih</div>
          <div class="stat-value">{{ selectedDayStats.max }}°C</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Rata-rata</div>
          <div class="stat-value">{{ selectedDayStats.average }}°C</div>
        </div>
      </section>

      <!-- Area utama: filter hari dan detail suhu per jam. -->
      <section class="hourly-section">
        <div class="section-header">
          <div>
            <h2>Detail per jam ({{ selectedDayData.length }} jam)</h2>
            <p class="section-subtitle">{{ selectedDayLabel }}</p>
          </div>
          <button class="refresh-btn" type="button" @click="loadWeatherData">Refresh</button>
        </div>

        <!-- Tombol untuk mengganti hari yang sedang dilihat. -->
        <div class="day-filter" role="tablist" aria-label="Pilih hari">
          <button
            v-for="day in availableDays"
            :key="day"
            type="button"
            class="day-chip"
            :class="{ active: day === activeDay }"
            @click="selectDay(day)"
          >
            <span class="day-chip-label">{{ formatDate(day) }}</span>
            <span class="day-chip-subtitle">{{ day }}</span>
          </button>
        </div>

        <!-- Grid kartu suhu per jam untuk hari aktif. -->
        <div class="hourly-grid">
          <div v-for="item in selectedDayData" :key="item.time" class="hourly-card">
            <div class="time">{{ formatTime(item.time) }}</div>
            <div class="temperature">{{ item.temperature.toFixed(1) }}°C</div>
            <div class="temp-label" :class="getTemperatureLabel(item.temperature).toLowerCase()">
              {{ getTemperatureLabel(item.temperature) }}
            </div>
          </div>
        </div>
      </section>

      <!-- Sumber data eksternal. -->
      <footer class="footer">
        <p>
          Sumber data: <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>
        </p>
      </footer>
    </template>
  </div>
</template>