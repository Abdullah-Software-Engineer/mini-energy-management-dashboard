import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

export type OperatingMode = 'Grid Following' | 'Microgrid' | 'Standalone';

export interface EnergyData {
  date: string;
  solar: number;
  grid: number;
}

export interface SiteInfo {
  id: string;
  name: string;
  location: string;
  mode: OperatingMode;
}

export interface AlarmSummary {
  siteDown: number;
  critical: number;
  major: number;
  minor: number;
}

interface SiteState {
  siteInfo: SiteInfo | null;
  energyStats: EnergyData[];
  totalEnergy: number;
  solarTotal: number;
  gridTotal: number;
  alarmSummary: AlarmSummary;
  loading: boolean;
  error: string | null;
}

// Mock site data mapping
const SITE_DATA_MAP: Record<string, { name: string; location: string; mode: OperatingMode; seed: number }> = {
  'site-001': { name: 'Bean Energy Limited', location: 'Central Region', mode: 'Grid Following', seed: 1 },
  'site-002': { name: 'Solar Power Station', location: 'Northern Region', mode: 'Microgrid', seed: 2 },
  'site-003': { name: 'Green Energy Hub', location: 'Southern Region', mode: 'Standalone', seed: 3 },
  'site-004': { name: 'Wind Farm Alpha', location: 'Eastern Region', mode: 'Grid Following', seed: 4 },
  'site-005': { name: 'Hydroelectric Plant', location: 'Western Region', mode: 'Microgrid', seed: 5 },
};

// Generate mock energy data for the past 30 days with a seed for consistency
const generateEnergyData = (seed: number): EnergyData[] => {
  const data: EnergyData[] = [];
  const baseDate = new Date('2025-11-09');
  
  // Simple seeded random function
  let seedValue = seed;
  const seededRandom = () => {
    seedValue = (seedValue * 9301 + 49297) % 233280;
    return seedValue / 233280;
  };
  
  for (let i = 0; i < 30; i++) {
    const date = new Date(baseDate);
    date.setDate(baseDate.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];
    
    // Use seed to generate consistent but different data per site
    const solar = Math.round((10 + seededRandom() * 15) * 100) / 100;
    const grid = Math.round((45 + seededRandom() * 35) * 100) / 100;
    
    data.push({ date: dateStr, solar, grid });
  }
  
  return data;
};

export const fetchSiteData = createAsyncThunk(
  'site/fetchSiteData',
  async (siteId: string) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 400));
    
    // Get site info or use defaults
    const siteData = SITE_DATA_MAP[siteId] || {
      name: `Site ${siteId}`,
      location: 'Unknown Region',
      mode: 'Grid Following' as OperatingMode,
      seed: parseInt(siteId.replace('site-', '')) || 1,
    };
    
    const mockEnergyData = generateEnergyData(siteData.seed);
    const solarTotal = mockEnergyData.reduce((sum, d) => sum + d.solar, 0);
    const gridTotal = mockEnergyData.reduce((sum, d) => sum + d.grid, 0);
    
    // Generate random alarm summary based on site
    const alarmSeed = siteData.seed * 7;
    const alarmSummary = {
      siteDown: Math.floor((alarmSeed % 3)),
      critical: Math.floor((alarmSeed * 3) % 5),
      major: Math.floor((alarmSeed * 5) % 8),
      minor: Math.floor((alarmSeed * 7) % 12),
    };
    
    return {
      siteInfo: {
        id: siteId,
        name: siteData.name,
        location: siteData.location,
        mode: siteData.mode,
      },
      energyStats: mockEnergyData,
      totalEnergy: Math.round(solarTotal + gridTotal),
      solarTotal: Math.round(solarTotal * 100) / 100,
      gridTotal: Math.round(gridTotal * 100) / 100,
      alarmSummary,
    };
  }
);

const initialState: SiteState = {
  siteInfo: null,
  energyStats: [],
  totalEnergy: 0,
  solarTotal: 0,
  gridTotal: 0,
  alarmSummary: {
    siteDown: 0,
    critical: 0,
    major: 0,
    minor: 0,
  },
  loading: false,
  error: null,
};

const siteSlice = createSlice({
  name: 'site',
  initialState,
  reducers: {
    setOperatingMode: (state, action: PayloadAction<OperatingMode>) => {
      if (state.siteInfo) {
        state.siteInfo.mode = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSiteData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSiteData.fulfilled, (state, action) => {
        state.loading = false;
        state.siteInfo = action.payload.siteInfo;
        state.energyStats = action.payload.energyStats;
        state.totalEnergy = action.payload.totalEnergy;
        state.solarTotal = action.payload.solarTotal;
        state.gridTotal = action.payload.gridTotal;
        state.alarmSummary = action.payload.alarmSummary;
      })
      .addCase(fetchSiteData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch site data';
      });
  },
});

export const { setOperatingMode } = siteSlice.actions;
export default siteSlice.reducer;
