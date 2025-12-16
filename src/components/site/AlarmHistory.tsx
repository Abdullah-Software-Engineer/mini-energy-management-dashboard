import { useEffect, useMemo, CSSProperties, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchAlarms, SeverityLevel } from '@/store/slices/alarmSlice';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Loader2 } from 'lucide-react';
import { format } from 'date-fns';

interface AlarmHistoryProps {
  siteId: string;
}

const severityDotStyles: Record<SeverityLevel, CSSProperties> = {
  'critical': { backgroundColor: 'hsl(var(--severity-critical))' }, // Red
  'major': { backgroundColor: 'hsl(var(--severity-major))' }, // Orange/Yellow
  'minor': { backgroundColor: 'hsl(var(--severity-minor))' }, // Light Blue
  'site-down': { backgroundColor: 'hsl(var(--severity-site-down))' }, // Green
};

// Format severity level to display label
const getSeverityLabel = (severity: SeverityLevel): string => {
  switch (severity) {
    case 'site-down':
      return 'Site Down';
    case 'critical':
      return 'Critical';
    case 'major':
      return 'Major';
    case 'minor':
      return 'Minor';
    default:
      return severity;
  }
};

export function AlarmHistory({ siteId }: AlarmHistoryProps) {
  const dispatch = useAppDispatch();
  const { alarms, loading } = useAppSelector(state => state.alarm);
  const { siteInfo } = useAppSelector(state => state.site);
  const [expandedTags, setExpandedTags] = useState<Set<string>>(new Set());

  // Filter alarms for this specific site
  const siteAlarms = useMemo(() => {
    if (!siteInfo) return [];
    return alarms.filter(alarm => alarm.siteName === siteInfo.name);
  }, [alarms, siteInfo]);

  const toggleTagsExpansion = (alarmId: string) => {
    setExpandedTags(prev => {
      const newSet = new Set(prev);
      if (newSet.has(alarmId)) {
        newSet.delete(alarmId);
      } else {
        newSet.add(alarmId);
      }
      return newSet;
    });
  };

  // Fetch alarms on mount
  useEffect(() => {
    dispatch(fetchAlarms(''));
  }, [dispatch]);

  if (loading) {
    return (
      <div className="glass-panel p-8 animate-fade-in">
        <div className="flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel animate-fade-in">
      <div className="p-4 border-b border-border">
        <h2 className="text-lg font-semibold text-foreground">Alarm History</h2>
      </div>

      <div className="overflow-x-auto scrollbar-thin">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="w-[80px] text-muted-foreground">Severity</TableHead>
              <TableHead className="text-muted-foreground">Event</TableHead>
              <TableHead className="text-muted-foreground">Start Time</TableHead>
              <TableHead className="text-muted-foreground">End Time</TableHead>
              <TableHead className="text-muted-foreground">Elapsed</TableHead>
              <TableHead className="text-muted-foreground">Tags</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {siteAlarms.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No alarms found for this site
                </TableCell>
              </TableRow>
            ) : (
              siteAlarms.map((alarm) => (
                <TableRow key={alarm.id} className="border-border hover:bg-secondary/30">
                  <TableCell>
                    <div className="flex items-center justify-center">
                      <Tooltip delayDuration={200}>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            className="w-3 h-3 rounded-full cursor-help border-0 p-0 bg-transparent hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background focus:ring-ring"
                            style={severityDotStyles[alarm.severity]}
                            aria-label={`Severity: ${getSeverityLabel(alarm.severity)}`}
                          />
                        </TooltipTrigger>
                        <TooltipContent side="top" align="center">
                          <p className="font-medium">{getSeverityLabel(alarm.severity)}</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium text-foreground">
                    {alarm.event}
                  </TableCell>
                  <TableCell className="text-muted-foreground font-mono text-sm">
                    {format(new Date(alarm.startTime), 'MMM dd, yyyy HH:mm')}
                  </TableCell>
                  <TableCell className="text-muted-foreground font-mono text-sm">
                    {alarm.endTime
                      ? format(new Date(alarm.endTime), 'MMM dd, yyyy HH:mm')
                      : '—'}
                  </TableCell>
                  <TableCell className="text-muted-foreground font-mono text-sm">
                    {alarm.elapsedTime}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {(() => {
                        const isExpanded = expandedTags.has(alarm.id);
                        const tagsToShow = isExpanded ? alarm.tags : alarm.tags.slice(0, 3);
                        
                        return (
                          <>
                            {tagsToShow.map((tag, idx) => (
                              <Badge
                                key={idx}
                                variant="secondary"
                                className="text-xs bg-secondary/50 text-muted-foreground"
                              >
                                {tag}
                              </Badge>
                            ))}
                            {alarm.tags.length > 3 && (
                              <Badge
                                variant="secondary"
                                className="text-xs bg-secondary/50 text-muted-foreground cursor-pointer hover:bg-secondary/70 transition-colors"
                                onClick={() => toggleTagsExpansion(alarm.id)}
                              >
                                {isExpanded ? '−' : `+${alarm.tags.length - 3}`}
                              </Badge>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

