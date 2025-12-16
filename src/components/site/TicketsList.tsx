import { useState } from 'react';
import { useAppSelector } from '@/store/hooks';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { FileText, Clock, Download, Eye, Edit } from 'lucide-react';
import { TicketDrawer } from './TicketDrawer';
import { MaintenanceTicket } from '@/store/slices/maintenanceSlice';

interface TicketsListProps {
  siteName: string;
  siteId: string;
}

const statusColors: Record<string, string> = {
  'draft': 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  'submitted': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  'in-progress': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  'completed': 'bg-green-500/20 text-green-400 border-green-500/30',
};

const handleDownloadFile = (file: { name: string; type: string; data: string }) => {
  // Convert base64 to blob
  const byteCharacters = atob(file.data);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: file.type });

  // Create download link
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const handleViewFile = (file: { name: string; type: string; data: string }) => {
  // Convert base64 to blob
  const byteCharacters = atob(file.data);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: file.type });

  // Open in new window
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank');
  // Clean up after a delay
  setTimeout(() => URL.revokeObjectURL(url), 100);
};

export function TicketsList({ siteName, siteId }: TicketsListProps) {
  const { tickets } = useAppSelector(state => state.maintenance);
  const [viewingTicket, setViewingTicket] = useState<MaintenanceTicket | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isViewMode, setIsViewMode] = useState(false);

  // Filter tickets for this site
  const siteTickets = tickets.filter(ticket => ticket.site === siteName);

  const handleEditDraft = (ticket: MaintenanceTicket) => {
    if (ticket.status === 'draft') {
      setViewingTicket(ticket);
      setIsViewMode(false);
      setDrawerOpen(true);
    }
  };

  const handleViewTicket = (ticket: MaintenanceTicket) => {
    setViewingTicket(ticket);
    setIsViewMode(true);
    setDrawerOpen(true);
  };

  const handleDrawerClose = (open: boolean) => {
    setDrawerOpen(open);
    if (!open) {
      setViewingTicket(null);
      setIsViewMode(false);
    }
  };

  if (siteTickets.length === 0) {
    return null;
  }

  return (
    <div className="glass-panel animate-fade-in">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-foreground" />
          <h2 className="text-lg font-semibold text-foreground">Work Orders</h2>
          <Badge variant="secondary" className="ml-auto">
            {siteTickets.length}
          </Badge>
        </div>
      </div>

      <div className="overflow-x-auto scrollbar-thin">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground">ID</TableHead>
              <TableHead className="text-muted-foreground">Subject</TableHead>
              <TableHead className="text-muted-foreground">Template</TableHead>
              <TableHead className="text-muted-foreground">Assignee</TableHead>
              <TableHead className="text-muted-foreground">Status</TableHead>
              <TableHead className="text-muted-foreground">Service Impact</TableHead>
              <TableHead className="text-muted-foreground">File</TableHead>
              <TableHead className="text-muted-foreground">Planned Start</TableHead>
              <TableHead className="text-muted-foreground">Planned End</TableHead>
              <TableHead className="text-muted-foreground">Created</TableHead>
              <TableHead className="text-muted-foreground">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {siteTickets.map((ticket) => (
              <TableRow key={ticket.id} className="border-border hover:bg-secondary/30">
                <TableCell className="font-mono text-sm text-foreground">
                  {ticket.id}
                </TableCell>
                <TableCell className="font-medium text-foreground">
                  {ticket.subject}
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {ticket.templateName || ticket.woTemplate}
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {ticket.assignee === 'john' ? 'John Smith' : 
                   ticket.assignee === 'jane' ? 'Jane Doe' : 
                   ticket.assignee === 'mike' ? 'Mike Johnson' : 
                   ticket.assignee}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={cn(
                      'font-medium text-xs',
                      statusColors[ticket.status] || statusColors.draft
                    )}
                  >
                    {ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1).replace('-', ' ')}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground text-sm capitalize">
                  {ticket.serviceImpact}
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {ticket.file ? (
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-muted-foreground" />
                      <span className="truncate max-w-[120px]" title={ticket.file.name}>
                        {ticket.file.name}
                      </span>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() => handleViewFile(ticket.file!)}
                          title="View file"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() => handleDownloadFile(ticket.file!)}
                          title="Download file"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <span className="text-muted-foreground/50">—</span>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground font-mono text-sm">
                  {ticket.plannedStartTime ? format(new Date(ticket.plannedStartTime), 'MMM dd, HH:mm') : '—'}
                </TableCell>
                <TableCell className="text-muted-foreground font-mono text-sm">
                  {ticket.plannedEndTime ? format(new Date(ticket.plannedEndTime), 'MMM dd, HH:mm') : '—'}
                </TableCell>
                <TableCell className="text-muted-foreground font-mono text-sm">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {format(new Date(ticket.createdAt), 'MMM dd, HH:mm')}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {ticket.status === 'draft' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 gap-2"
                        onClick={() => handleEditDraft(ticket)}
                        title="Edit draft"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        Edit
                      </Button>
                    )}
                    {ticket.status !== 'draft' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 gap-2"
                        onClick={() => handleViewTicket(ticket)}
                        title="View ticket"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      {/* Edit/View Drawer */}
      {viewingTicket && (
        <TicketDrawer
          siteId={siteId}
          siteName={siteName}
          ticket={viewingTicket}
          open={drawerOpen}
          onOpenChange={handleDrawerClose}
          viewMode={isViewMode}
        />
      )}
    </div>
  );
}

