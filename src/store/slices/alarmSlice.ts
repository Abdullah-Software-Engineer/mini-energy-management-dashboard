import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { alarmApi } from '@/services/alarmApi';

export type SeverityLevel = 'critical' | 'major' | 'minor' | 'site-down';

export interface Alarm {
  id: string;
  severity: SeverityLevel;
  active: boolean;
  siteName: string;
  event: string;
  region: string;
  project: string;
  acknowledgedBy: string | null;
  acknowledgedAt: string | null;
  startTime: string;
  endTime: string | null;
  elapsedTime: string;
  t1: string | null;
  t2: string | null;
  t3: string | null;
  t4: string | null;
  t1Id: string | null;
  t2Id: string | null;
  t3Id: string | null;
  t4Id: string | null;
  tags: string[];
}

interface AlarmState {
  alarms: Alarm[];
  filteredAlarms: Alarm[];
  favorites: string[];
  searchTerm: string;
  showFavoritesOnly: boolean;
  loading: boolean;
  error: string | null;
}

/**
 * Fetches alarms from the API with server-side search
 * The search filtering happens on the server (simulated via mock API)
 */
export const fetchAlarms = createAsyncThunk(
  'alarm/fetchAlarms',
  async (searchTerm: string = '') => {
    // Make API call - search filtering happens server-side
    const response = await alarmApi.fetchAlarms({ searchTerm });
    return response.data;
  }
);

const initialState: AlarmState = {
  alarms: [],
  filteredAlarms: [],
  favorites: [],
  searchTerm: '',
  showFavoritesOnly: false,
  loading: false,
  error: null,
};

const alarmSlice = createSlice({
  name: 'alarm',
  initialState,
  reducers: {
    setSearchTerm: (state, action: PayloadAction<string>) => {
      state.searchTerm = action.payload;
    },
    toggleFavorite: (state, action: PayloadAction<string>) => {
      const alarmId = action.payload;
      if (state.favorites.includes(alarmId)) {
        state.favorites = state.favorites.filter(id => id !== alarmId);
      } else {
        state.favorites.push(alarmId);
      }
      // Update filtered alarms if showing favorites only
      if (state.showFavoritesOnly) {
        state.filteredAlarms = state.alarms.filter(a => state.favorites.includes(a.id));
      }
    },
    toggleShowFavoritesOnly: (state) => {
      state.showFavoritesOnly = !state.showFavoritesOnly;
      if (state.showFavoritesOnly) {
        state.filteredAlarms = state.alarms.filter(a => state.favorites.includes(a.id));
      } else {
        state.filteredAlarms = state.alarms;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAlarms.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAlarms.fulfilled, (state, action: PayloadAction<Alarm[]>) => {
        state.loading = false;
        state.alarms = action.payload;
        if (state.showFavoritesOnly) {
          state.filteredAlarms = action.payload.filter(a => state.favorites.includes(a.id));
        } else {
          state.filteredAlarms = action.payload;
        }
      })
      .addCase(fetchAlarms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch alarms';
      });
  },
});

export const { setSearchTerm, toggleFavorite, toggleShowFavoritesOnly } = alarmSlice.actions;
export default alarmSlice.reducer;
