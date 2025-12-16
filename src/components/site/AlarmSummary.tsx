import { useEffect, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchAlarms } from '@/store/slices/alarmSlice';
import { cn } from '@/lib/utils';

interface SummaryCardProps {
  label: string;
  value: number;
  colorClass: string;
}

function SummaryCard({ label, value, colorClass }: SummaryCardProps) {
  return (
    <div className="flex flex-col">
      <div className={cn('py-1.5 px-4 text-center text-sm font-medium text-white rounded-t', colorClass)}>
        {label}
      </div>
      <div className="py-4 text-center bg-card border border-t-0 border-border rounded-b">
        <span className="text-3xl font-bold font-mono text-foreground">
          {value.toString().padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}

export function AlarmSummary() {
  const dispatch = useAppDispatch();
  const { alarms } = useAppSelector(state => state.alarm);
  const { siteInfo } = useAppSelector(state => state.site);

  // Fetch alarms on mount (same as AlarmHistory)
  useEffect(() => {
    dispatch(fetchAlarms(''));
  }, [dispatch]);

  // Calculate alarm summary from actual alarms, filtered by site (same as AlarmHistory)
  const alarmSummary = useMemo(() => {
    if (!siteInfo) {
      return {
        siteDown: 0,
        critical: 0,
        major: 0,
        minor: 0,
      };
    }

    // Filter alarms for this specific site (same logic as AlarmHistory)
    const siteAlarms = alarms.filter(alarm => alarm.siteName === siteInfo.name);

    // Count alarms by severity
    return {
      siteDown: siteAlarms.filter(alarm => alarm.severity === 'site-down').length,
      critical: siteAlarms.filter(alarm => alarm.severity === 'critical').length,
      major: siteAlarms.filter(alarm => alarm.severity === 'major').length,
      minor: siteAlarms.filter(alarm => alarm.severity === 'minor').length,
    };
  }, [alarms, siteInfo]);

  return (
    <div className="glass-panel p-4 animate-fade-in">
      <h2 className="text-lg font-semibold text-foreground mb-4">Alarm Summary</h2>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard 
          label="Site Down" 
          value={alarmSummary.siteDown} 
          colorClass="bg-severity-site-down"
        />
        <SummaryCard 
          label="Critical" 
          value={alarmSummary.critical} 
          colorClass="bg-severity-critical"
        />
        <SummaryCard 
          label="Major" 
          value={alarmSummary.major} 
          colorClass="bg-severity-major"
        />
        <SummaryCard 
          label="Minor" 
          value={alarmSummary.minor} 
          colorClass="bg-severity-minor"
        />
      </div>
    </div>
  );
}
