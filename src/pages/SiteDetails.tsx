import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchSiteData } from '@/store/slices/siteSlice';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { EnergyChart } from '@/components/site/EnergyChart';
import { AlarmSummary } from '@/components/site/AlarmSummary';
import { AlarmHistory } from '@/components/site/AlarmHistory';
import { TicketDrawer } from '@/components/site/TicketDrawer';
import { TicketsList } from '@/components/site/TicketsList';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, Radio, Loader2 } from 'lucide-react';

// Available sites list
const AVAILABLE_SITES = [
  { id: 'site-001', name: 'Bean Energy Limited', location: 'Central Region' },
  { id: 'site-002', name: 'Solar Power Station', location: 'Northern Region' },
  { id: 'site-003', name: 'Green Energy Hub', location: 'Southern Region' },
  { id: 'site-004', name: 'Wind Farm Alpha', location: 'Eastern Region' },
  { id: 'site-005', name: 'Hydroelectric Plant', location: 'Western Region' },
];

const SiteDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { siteInfo, loading, error } = useAppSelector(state => state.site);

  useEffect(() => {
    if (id) {
      dispatch(fetchSiteData(id));
    }
  }, [id, dispatch]);

  if (loading) {
    return (
      <DashboardLayout title="Site Details" breadcrumb="Loading...">
        <div className="flex items-center justify-center h-[60vh]">
          <div className="flex items-center gap-3 text-muted-foreground">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span>Loading site data...</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !siteInfo) {
    return (
      <DashboardLayout title="Site Details" breadcrumb="Error">
        <div className="flex items-center justify-center h-[60vh]">
          <div className="text-center">
            <p className="text-destructive mb-2">Failed to load site data</p>
            <p className="text-muted-foreground text-sm">{error}</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title={siteInfo.name} breadcrumb={siteInfo.name}>
      <div className="space-y-6">
        {/* Top Alarm Summary */}
        <AlarmSummary />

        {/* Site Header */}
        <div className="glass-panel p-3 md:p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-4 animate-fade-in">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 flex-1 w-full">
            <div className="flex items-center gap-2 w-full sm:min-w-[200px] sm:w-auto">
              <Select value={id} onValueChange={(value) => navigate(`/site/${value}`)}>
                <SelectTrigger className="bg-input border-border w-full">
                  <SelectValue placeholder="Select Site" />
                </SelectTrigger>
                <SelectContent>
                  {AVAILABLE_SITES.map((site) => (
                    <SelectItem key={site.id} value={site.id}>
                      {site.name} ({site.id})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground text-sm sm:text-base">
              <MapPin className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">{siteInfo.location}</span>
            </div>
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-chart-grid flex-shrink-0" />
              <Badge variant="outline" className="font-mono text-xs sm:text-sm">
                {siteInfo.mode}
              </Badge>
            </div>
          </div>
          <div className="w-full sm:w-auto">
            <TicketDrawer siteId={siteInfo.id} siteName={siteInfo.name} />
          </div>
        </div>

        {/* Energy Report Section */}
        <EnergyChart />

        {/* Alarm History Table */}
        <AlarmHistory siteId={siteInfo.id} />

        {/* Work Orders List */}
        <TicketsList siteName={siteInfo.name} siteId={siteInfo.id} />
      </div>
    </DashboardLayout>
  );
};

export default SiteDetails;
