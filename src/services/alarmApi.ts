import type { Alarm } from '@/store/slices/alarmSlice';

// Site names matching the site details
const SITE_NAMES = [
  'Bean Energy Limited',
  'Solar Power Station',
  'Green Energy Hub',
  'Wind Farm Alpha',
  'Hydroelectric Plant',
];

// Mock alarm data - simulating database
const mockAlarms: Alarm[] = [
  {
    id: '1',
    severity: 'site-down',
    active: true,
    siteName: 'Bean Energy Limited',
    event: 'Load Disconnected',
    region: 'South I',
    project: '825',
    acknowledgedBy: null,
    acknowledgedAt: null,
    startTime: '2025-12-08 18:39:47',
    endTime: null,
    elapsedTime: '0:00:02',
    t1: 'Ufone',
    t2: 'Jazz',
    t3: 'Zong',
    t4: 'Telenor',
    t1Id: '52808',
    t2Id: '61283',
    t3Id: 'RAN1380',
    t4Id: 'N-5702',
    tags: ['ATW', 'PMBatch01', 'AUGSCOPE', 'DSE7320MKII', 'ACCUMIA', 'VER'],
  },
  {
    id: '2',
    severity: 'site-down',
    active: true,
    siteName: 'Solar Power Station',
    event: 'Site Down',
    region: 'Central B',
    project: '825-Solar',
    acknowledgedBy: null,
    acknowledgedAt: null,
    startTime: '2025-12-08 18:39:45',
    endTime: null,
    elapsedTime: '0:00:04',
    t1: 'Safaricom',
    t2: 'Vacant',
    t3: null,
    t4: null,
    t1Id: '8-3007',
    t2Id: null,
    t3Id: null,
    t4Id: null,
    tags: ['PMBatch01', 'ACCUMIA', 'MSAS', 'VERTIVIA', 'TPMMOST'],
  },
  {
    id: '3',
    severity: 'critical',
    active: true,
    siteName: 'Green Energy Hub',
    event: 'Battery Discharging',
    region: 'Kitale',
    project: 'Jazz AC Metering',
    acknowledgedBy: null,
    acknowledgedAt: null,
    startTime: '2025-12-08 18:39:35',
    endTime: null,
    elapsedTime: '0:00:05',
    t1: 'Jazz',
    t2: null,
    t3: null,
    t4: null,
    t1Id: '??',
    t2Id: null,
    t3Id: null,
    t4Id: null,
    tags: ['MEGMPSU', 'DSEBRO'],
  },
  {
    id: '4',
    severity: 'major',
    active: true,
    siteName: 'Wind Farm Alpha',
    event: 'Genset Running',
    region: 'North',
    project: '825',
    acknowledgedBy: null,
    acknowledgedAt: null,
    startTime: '2025-12-08 18:39:33',
    endTime: null,
    elapsedTime: '0:00:06',
    t1: 'Ufone',
    t2: 'Jazz',
    t3: null,
    t4: null,
    t1Id: '52808',
    t2Id: '61283',
    t3Id: null,
    t4Id: null,
    tags: ['SIMIS', 'ATW', 'ACCUMIA', 'MSAS', 'MDPE', 'MDPR', 'TPMMOI'],
  },
  {
    id: '5',
    severity: 'minor',
    active: true,
    siteName: 'Hydroelectric Plant',
    event: 'Mains Fall',
    region: 'South I',
    project: '825',
    acknowledgedBy: null,
    acknowledgedAt: null,
    startTime: '2025-12-08 18:39:31',
    endTime: null,
    elapsedTime: '0:00:08',
    t1: null,
    t2: null,
    t3: null,
    t4: null,
    t1Id: null,
    t2Id: null,
    t3Id: null,
    t4Id: null,
    tags: ['EMMIA'],
  },
  {
    id: '6',
    severity: 'site-down',
    active: true,
    siteName: 'Bean Energy Limited',
    event: 'Bus Voltage Low',
    region: 'Central B',
    project: '825-Solar',
    acknowledgedBy: null,
    acknowledgedAt: null,
    startTime: '2025-12-08 18:39:29',
    endTime: null,
    elapsedTime: '0:00:11',
    t1: 'Jazz',
    t2: 'Zong',
    t3: null,
    t4: null,
    t1Id: '61283',
    t2Id: 'RAN1380',
    t3Id: null,
    t4Id: null,
    tags: ['PMBatch01', 'ACCUMIA'],
  },
  {
    id: '7',
    severity: 'critical',
    active: true,
    siteName: 'Solar Power Station',
    event: 'L3 No Load',
    region: 'Kitale',
    project: 'Jazz AC Metering',
    acknowledgedBy: null,
    acknowledgedAt: null,
    startTime: '2025-12-08 18:39:27',
    endTime: null,
    elapsedTime: '0:00:13',
    t1: 'Ufone',
    t2: null,
    t3: null,
    t4: null,
    t1Id: '52808',
    t2Id: null,
    t3Id: null,
    t4Id: null,
    tags: ['ATW', 'PMBatch01'],
  },
  {
    id: '8',
    severity: 'major',
    active: true,
    siteName: 'Green Energy Hub',
    event: 'Load Disconnected',
    region: 'North',
    project: '825',
    acknowledgedBy: null,
    acknowledgedAt: null,
    startTime: '2025-12-08 18:39:25',
    endTime: null,
    elapsedTime: '0:00:14',
    t1: 'Telenor',
    t2: 'Safaricom',
    t3: null,
    t4: null,
    t1Id: 'N-5702',
    t2Id: '8-3007',
    t3Id: null,
    t4Id: null,
    tags: ['DSE7320MKII', 'ACCUMIA'],
  },
  {
    id: '9',
    severity: 'site-down',
    active: true,
    siteName: 'Wind Farm Alpha',
    event: 'Site Down',
    region: 'South I',
    project: '825-Solar',
    acknowledgedBy: null,
    acknowledgedAt: null,
    startTime: '2025-12-08 18:39:23',
    endTime: null,
    elapsedTime: '0:00:16',
    t1: 'Zong',
    t2: null,
    t3: null,
    t4: null,
    t1Id: 'RAN1380',
    t2Id: null,
    t3Id: null,
    t4Id: null,
    tags: ['MSAS', 'VERTIVIA'],
  },
  {
    id: '10',
    severity: 'minor',
    active: true,
    siteName: 'Hydroelectric Plant',
    event: 'Battery Discharging',
    region: 'Central B',
    project: 'Jazz AC Metering',
    acknowledgedBy: null,
    acknowledgedAt: null,
    startTime: '2025-12-08 18:39:21',
    endTime: null,
    elapsedTime: '0:00:18',
    t1: 'Ufone',
    t2: 'Jazz',
    t3: 'Zong',
    t4: null,
    t1Id: '52808',
    t2Id: '61283',
    t3Id: 'RAN1380',
    t4Id: null,
    tags: ['TPMMOST', 'DSEBRO'],
  },
];

export interface FetchAlarmsParams {
  searchTerm?: string;
  page?: number;
  limit?: number;
}

export interface FetchAlarmsResponse {
  data: Alarm[];
  total: number;
}

/**
 * Mock API service that simulates server-side search
 * In a real application, this would make an HTTP request to a backend API
 * 
 * @param params - Search parameters
 * @returns Promise with filtered alarm data
 */
export const alarmApi = {
  fetchAlarms: async (params: FetchAlarmsParams = {}): Promise<FetchAlarmsResponse> => {
    const { searchTerm = '', page = 1, limit = 100 } = params;
    
    // Simulate network delay (like a real API call)
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Simulate server-side search filtering
    // In a real API, this filtering would happen in the database
    let filteredAlarms = mockAlarms;
    
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      filteredAlarms = mockAlarms.filter(alarm => 
        alarm.siteName.toLowerCase().includes(term) ||
        alarm.event.toLowerCase().includes(term) ||
        alarm.region.toLowerCase().includes(term) ||
        alarm.project.toLowerCase().includes(term) ||
        alarm.tags.some(tag => tag.toLowerCase().includes(term))
      );
    }
    
    // Simulate pagination (if needed in the future)
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedAlarms = filteredAlarms.slice(startIndex, endIndex);
    
    // Return response in API-like format
    return {
      data: paginatedAlarms,
      total: filteredAlarms.length,
    };
  },
};

