import { useEffect, useState, CSSProperties, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchAlarms, setSearchTerm, toggleFavorite, toggleShowFavoritesOnly, SeverityLevel } from '@/store/slices/alarmSlice';
import { useDebounce } from '@/hooks/useDebounce';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Search, Star, StarOff, Filter, Clock, Menu, Download, Columns, RotateCcw } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious, PaginationEllipsis } from '@/components/ui/pagination';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

// Map site names to site IDs
const SITE_NAME_TO_ID_MAP: Record<string, string> = {
  'Bean Energy Limited': 'site-001',
  'Solar Power Station': 'site-002',
  'Green Energy Hub': 'site-003',
  'Wind Farm Alpha': 'site-004',
  'Hydroelectric Plant': 'site-005',
};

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

type ColumnKey = 'favorite' | 'severity' | 'active' | 'siteName' | 'event' | 'region' | 'project' | 'acknowledgedBy' | 'acknowledgedAt' | 'startTime' | 'endTime' | 'elapsedTime' | 't1' | 't2' | 't3' | 't4' | 't1Id' | 't2Id' | 't3Id' | 't4Id' | 'tags';

const columnLabels: Record<ColumnKey, string> = {
  favorite: '',
  severity: 'Severity',
  active: 'Active',
  siteName: 'Site Name',
  event: 'Event',
  region: 'Region',
  project: 'Project',
  acknowledgedBy: 'Acknowledged By',
  acknowledgedAt: 'Acknowledged At',
  startTime: 'Start Time',
  endTime: 'End Time',
  elapsedTime: 'Elapsed Time',
  t1: 'T1',
  t2: 'T2',
  t3: 'T3',
  t4: 'T4',
  t1Id: 'T1 ID',
  t2Id: 'T2 ID',
  t3Id: 'T3 ID',
  t4Id: 'T4 ID',
  tags: 'Tags',
};

export function AlarmsTable() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { filteredAlarms, favorites, showFavoritesOnly, loading, searchTerm } = useAppSelector(state => state.alarm);
  const [localSearch, setLocalSearch] = useState(searchTerm);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [expandedTags, setExpandedTags] = useState<Set<string>>(new Set());
  
  // Column visibility state - default visible columns
  const [visibleColumns, setVisibleColumns] = useState<Record<ColumnKey, boolean>>({
    favorite: true,
    severity: true,
    active: false,
    siteName: true,
    event: true,
    region: false,
    project: false,
    acknowledgedBy: false,
    acknowledgedAt: false,
    startTime: true,
    endTime: true,
    elapsedTime: true,
    t1: false,
    t2: false,
    t3: false,
    t4: false,
    t1Id: false,
    t2Id: false,
    t3Id: false,
    t4Id: false,
    tags: true,
  });
  
  const debouncedSearch = useDebounce(localSearch, 400);

  // Reset to page 1 when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, showFavoritesOnly]);

  // Reset to page 1 when items per page changes
  useEffect(() => {
    setCurrentPage(1);
  }, [itemsPerPage]);

  // Fetch alarms when debounced search term changes
  useEffect(() => {
    dispatch(setSearchTerm(debouncedSearch));
    dispatch(fetchAlarms(debouncedSearch));
  }, [debouncedSearch, dispatch]);

  // Initial fetch
  useEffect(() => {
    dispatch(fetchAlarms(''));
  }, [dispatch]);

  // Calculate pagination
  const totalPages = Math.ceil(filteredAlarms.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedAlarms = useMemo(() => {
    return filteredAlarms.slice(startIndex, endIndex);
  }, [filteredAlarms, startIndex, endIndex]);

  const handleToggleFavorite = (alarmId: string) => {
    dispatch(toggleFavorite(alarmId));
  };

  const handleFilterChange = (value: string) => {
    if (value === 'favorites' && !showFavoritesOnly) {
      dispatch(toggleShowFavoritesOnly());
    } else if (value === 'all' && showFavoritesOnly) {
      dispatch(toggleShowFavoritesOnly());
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleSiteNameClick = (siteName: string) => {
    const siteId = SITE_NAME_TO_ID_MAP[siteName] || 'site-001';
    navigate(`/site/${siteId}`);
  };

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

  const toggleColumn = (column: ColumnKey) => {
    setVisibleColumns(prev => ({
      ...prev,
      [column]: !prev[column]
    }));
  };

  const resetColumnsToDefault = () => {
    setVisibleColumns({
      favorite: true,
      severity: true,
      active: false,
      siteName: true,
      event: true,
      region: false,
      project: false,
      acknowledgedBy: false,
      acknowledgedAt: false,
      startTime: true,
      endTime: true,
      elapsedTime: true,
      t1: false,
      t2: false,
      t3: false,
      t4: false,
      t1Id: false,
      t2Id: false,
      t3Id: false,
      t4Id: false,
      tags: true,
    });
  };

  const visibleColumnsCount = Object.values(visibleColumns).filter(Boolean).length;

  const handleDownloadCSV = () => {
    // Prepare CSV data
    const headers = [
      'Severity',
      'Active',
      'Site Name',
      'Event',
      'Region',
      'Project',
      'Acknowledged By',
      'Acknowledged At',
      'Start Time',
      'End Time',
      'Elapsed Time',
      'T1',
      'T2',
      'T3',
      'T4',
      'T1 ID',
      'T2 ID',
      'T3 ID',
      'T4 ID',
      'Tags'
    ];

    const csvRows = [
      headers.join(',')
    ];

    // Add data rows
    filteredAlarms.forEach(alarm => {
      const row = [
        alarm.severity,
        alarm.active ? 'true' : 'false',
        `"${alarm.siteName}"`,
        `"${alarm.event}"`,
        `"${alarm.region}"`,
        `"${alarm.project || ''}"`,
        `"${alarm.acknowledgedBy || ''}"`,
        `"${alarm.acknowledgedAt || ''}"`,
        `"${alarm.startTime}"`,
        `"${alarm.endTime || ''}"`,
        `"${alarm.elapsedTime}"`,
        `"${alarm.t1 || ''}"`,
        `"${alarm.t2 || ''}"`,
        `"${alarm.t3 || ''}"`,
        `"${alarm.t4 || ''}"`,
        `"${alarm.t1Id || ''}"`,
        `"${alarm.t2Id || ''}"`,
        `"${alarm.t3Id || ''}"`,
        `"${alarm.t4Id || ''}"`,
        `"${alarm.tags.join('; ')}"`
      ];
      csvRows.push(row.join(','));
    });

    // Create and download file
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `alarms_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages: (number | 'ellipsis')[] = [];
    const maxVisible = 5;
    
    if (totalPages <= maxVisible) {
      // Show all pages if total is small
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);
      
      if (currentPage <= 3) {
        // Near the start
        for (let i = 2; i <= 4; i++) {
          pages.push(i);
        }
        pages.push('ellipsis');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        // Near the end
        pages.push('ellipsis');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        // In the middle
        pages.push('ellipsis');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('ellipsis');
        pages.push(totalPages);
      }
    }
    
    return pages;
  };

  return (
    <div className="glass-panel animate-fade-in">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Events</h2>
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant={showFavoritesOnly ? 'default' : 'secondary'}
                  size="sm"
                >
                  <Filter className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuLabel>Filter Alarms</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup
                  value={showFavoritesOnly ? 'favorites' : 'all'}
                  onValueChange={handleFilterChange}
                >
                  <DropdownMenuRadioItem value="all">
                    All Alarms
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="favorites">
                    Favorites
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="secondary"
                  size="sm"
                  className="gap-2"
                >
                  <Menu className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-72 max-h-48 overflow-y-auto">
                <div className="flex items-center justify-between px-2 py-1.5">
                  <DropdownMenuLabel className="px-0">
                    <Columns className="w-4 h-4 mr-2 inline" />
                    Column Settings
                  </DropdownMenuLabel>
                  <DropdownMenuItem
                    onClick={resetColumnsToDefault}
                    className="cursor-pointer h-auto py-1 px-2 text-xs"
                    onSelect={(e) => e.preventDefault()}
                  >
                    <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                    Reset
                  </DropdownMenuItem>
                </div>
                <DropdownMenuSeparator />
                {(Object.keys(columnLabels) as ColumnKey[]).filter(key => key !== 'favorite').map((column) => (
                  <DropdownMenuCheckboxItem
                    key={column}
                    checked={visibleColumns[column]}
                    onCheckedChange={() => toggleColumn(column)}
                  >
                    {columnLabels[column]}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="secondary"
              size="sm"
              className="gap-2"
              onClick={handleDownloadCSV}
            >
              <Download className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by site name, event, or tags..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="pl-10 bg-secondary/50 border-border"
          />
        </div>
      </div>

      <div className="overflow-x-auto scrollbar-thin">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              {visibleColumns.favorite && <TableHead className="w-10 whitespace-nowrap"></TableHead>}
              {visibleColumns.severity && <TableHead className="w-16 whitespace-nowrap">Severity</TableHead>}
              {visibleColumns.active && <TableHead className="w-24 whitespace-nowrap">Active</TableHead>}
              {visibleColumns.siteName && <TableHead className="whitespace-nowrap">Site Name</TableHead>}
              {visibleColumns.event && <TableHead className="whitespace-nowrap">Event</TableHead>}
              {visibleColumns.region && <TableHead className="whitespace-nowrap">Region</TableHead>}
              {visibleColumns.project && <TableHead className="whitespace-nowrap">Project</TableHead>}
              {visibleColumns.acknowledgedBy && <TableHead className="whitespace-nowrap">Acknowledged By</TableHead>}
              {visibleColumns.acknowledgedAt && <TableHead className="whitespace-nowrap">Acknowledged At</TableHead>}
              {visibleColumns.startTime && <TableHead className="whitespace-nowrap">Start Time</TableHead>}
              {visibleColumns.endTime && <TableHead className="whitespace-nowrap">End Time</TableHead>}
              {visibleColumns.elapsedTime && <TableHead className="whitespace-nowrap">Elapsed Time</TableHead>}
              {visibleColumns.t1 && <TableHead className="whitespace-nowrap">T1</TableHead>}
              {visibleColumns.t2 && <TableHead className="whitespace-nowrap">T2</TableHead>}
              {visibleColumns.t3 && <TableHead className="whitespace-nowrap">T3</TableHead>}
              {visibleColumns.t4 && <TableHead className="whitespace-nowrap">T4</TableHead>}
              {visibleColumns.t1Id && <TableHead className="whitespace-nowrap">T1 ID</TableHead>}
              {visibleColumns.t2Id && <TableHead className="whitespace-nowrap">T2 ID</TableHead>}
              {visibleColumns.t3Id && <TableHead className="whitespace-nowrap">T3 ID</TableHead>}
              {visibleColumns.t4Id && <TableHead className="whitespace-nowrap">T4 ID</TableHead>}
              {visibleColumns.tags && <TableHead className="whitespace-nowrap">Tags</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={visibleColumnsCount} className="text-center py-8">
                  <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Loading alarms...
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredAlarms.length === 0 ? (
              <TableRow>
                <TableCell colSpan={visibleColumnsCount} className="text-center py-8 text-muted-foreground">
                  {showFavoritesOnly ? 'No favorite alarms' : 'No alarms found'}
                </TableCell>
              </TableRow>
            ) : (
              paginatedAlarms.map((alarm) => (
                <TableRow 
                  key={alarm.id} 
                  className="border-border hover:bg-secondary/30 transition-colors"
                >
                  {visibleColumns.favorite && (
                    <TableCell className="whitespace-nowrap">
                      <button
                        onClick={() => handleToggleFavorite(alarm.id)}
                        className="p-1 rounded hover:bg-secondary transition-colors"
                      >
                        {favorites.includes(alarm.id) ? (
                          <Star className="w-4 h-4 text-chart-solar fill-chart-solar" />
                        ) : (
                          <StarOff className="w-4 h-4 text-muted-foreground" />
                        )}
                      </button>
                    </TableCell>
                  )}
                  {visibleColumns.severity && (
                    <TableCell className="whitespace-nowrap">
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
                  )}
                  {visibleColumns.active && (
                    <TableCell className="text-sm text-foreground whitespace-nowrap">
                      {alarm.active ? 'true' : 'false'}
                    </TableCell>
                  )}
                  {visibleColumns.siteName && (
                    <TableCell className="font-mono text-sm whitespace-nowrap">
                      <button
                        onClick={() => handleSiteNameClick(alarm.siteName)}
                        className="text-foreground hover:text-primary transition-colors underline-offset-4 hover:underline cursor-pointer"
                      >
                        {alarm.siteName}
                      </button>
                    </TableCell>
                  )}
                  {visibleColumns.event && (
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {alarm.event}
                    </TableCell>
                  )}
                  {visibleColumns.region && (
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {alarm.region}
                    </TableCell>
                  )}
                  {visibleColumns.project && (
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {alarm.project || '-'}
                    </TableCell>
                  )}
                  {visibleColumns.acknowledgedBy && (
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {alarm.acknowledgedBy || '-'}
                    </TableCell>
                  )}
                  {visibleColumns.acknowledgedAt && (
                    <TableCell className="text-sm text-muted-foreground font-mono whitespace-nowrap">
                      {alarm.acknowledgedAt || '-'}
                    </TableCell>
                  )}
                  {visibleColumns.startTime && (
                    <TableCell className="text-sm text-muted-foreground font-mono whitespace-nowrap">
                      {alarm.startTime}
                    </TableCell>
                  )}
                  {visibleColumns.endTime && (
                    <TableCell className="text-sm text-muted-foreground font-mono whitespace-nowrap">
                      {alarm.endTime || '-'}
                    </TableCell>
                  )}
                  {visibleColumns.elapsedTime && (
                    <TableCell className="whitespace-nowrap">
                      <div className="flex items-center gap-1 text-sm text-muted-foreground font-mono">
                        <Clock className="w-3 h-3" />
                        {alarm.elapsedTime}
                      </div>
                    </TableCell>
                  )}
                  {visibleColumns.t1 && (
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {alarm.t1 || '-'}
                    </TableCell>
                  )}
                  {visibleColumns.t2 && (
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {alarm.t2 || '-'}
                    </TableCell>
                  )}
                  {visibleColumns.t3 && (
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {alarm.t3 || '-'}
                    </TableCell>
                  )}
                  {visibleColumns.t4 && (
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {alarm.t4 || '-'}
                    </TableCell>
                  )}
                  {visibleColumns.t1Id && (
                    <TableCell className="text-sm text-muted-foreground font-mono whitespace-nowrap">
                      {alarm.t1Id || '-'}
                    </TableCell>
                  )}
                  {visibleColumns.t2Id && (
                    <TableCell className="text-sm text-muted-foreground font-mono whitespace-nowrap">
                      {alarm.t2Id || '-'}
                    </TableCell>
                  )}
                  {visibleColumns.t3Id && (
                    <TableCell className="text-sm text-muted-foreground font-mono whitespace-nowrap">
                      {alarm.t3Id || '-'}
                    </TableCell>
                  )}
                  {visibleColumns.t4Id && (
                    <TableCell className="text-sm text-muted-foreground font-mono whitespace-nowrap">
                      {alarm.t4Id || '-'}
                    </TableCell>
                  )}
                  {visibleColumns.tags && (
                    <TableCell className="whitespace-nowrap">
                      <div className="flex gap-1 max-w-[200px] flex-wrap">
                        {(() => {
                          const isExpanded = expandedTags.has(alarm.id);
                          const tagsToShow = isExpanded ? alarm.tags : alarm.tags.slice(0, 3);
                          
                          return (
                            <>
                              {tagsToShow.map((tag, i) => (
                                <Badge key={i} variant="secondary" className="text-xs whitespace-nowrap">
                                  {tag}
                                </Badge>
                              ))}
                              {alarm.tags.length > 3 && (
                                <Badge 
                                  variant="outline" 
                                  className="text-xs whitespace-nowrap cursor-pointer hover:bg-secondary/50 transition-colors"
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
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {!loading && filteredAlarms.length > 0 && (
        <div className="p-4 border-t border-border">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
              <div className="text-sm text-muted-foreground whitespace-nowrap hidden sm:block">
                Showing {startIndex + 1} to {Math.min(endIndex, filteredAlarms.length)} of {filteredAlarms.length} events
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground whitespace-nowrap hidden sm:inline">Show per page:</span>
                <span className="text-sm text-muted-foreground whitespace-nowrap sm:hidden">Per page:</span>
                <Select value={itemsPerPage.toString()} onValueChange={(value) => setItemsPerPage(Number(value))}>
                  <SelectTrigger className="w-[70px] h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious 
                    onClick={(e) => {
                      e.preventDefault();
                      if (currentPage > 1) handlePageChange(currentPage - 1);
                    }}
                    className={cn(
                      "cursor-pointer",
                      currentPage === 1 && "pointer-events-none opacity-50"
                    )}
                  />
                </PaginationItem>
                
                {/* Show current page on mobile, all pages on desktop */}
                {getPageNumbers().map((page, index) => {
                  if (page === 'ellipsis') {
                    return (
                      <PaginationItem key={`ellipsis-${index}`} className="hidden sm:block">
                        <PaginationEllipsis />
                      </PaginationItem>
                    );
                  }
                  const isCurrentPage = currentPage === page;
                  return (
                    <PaginationItem key={page} className={isCurrentPage ? "block" : "hidden sm:block"}>
                      <PaginationLink
                        onClick={(e) => {
                          e.preventDefault();
                          handlePageChange(page);
                        }}
                        isActive={isCurrentPage}
                        className="cursor-pointer"
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  );
                })}
                
                <PaginationItem>
                  <PaginationNext 
                    onClick={(e) => {
                      e.preventDefault();
                      if (currentPage < totalPages) handlePageChange(currentPage + 1);
                    }}
                    className={cn(
                      "cursor-pointer",
                      currentPage === totalPages && "pointer-events-none opacity-50"
                    )}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </div>
      )}
    </div>
  );
}
