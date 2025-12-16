import { useState, useRef, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { submitTicket, clearError, TicketFile, MaintenanceTicket } from '@/store/slices/maintenanceSlice';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus, Loader2, Upload, Sparkles, X, File } from 'lucide-react';

interface TicketDrawerProps {
  siteId: string;
  siteName: string;
  ticket?: MaintenanceTicket | null;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  viewMode?: boolean;
}

export function TicketDrawer({ siteId, siteName, ticket, open: controlledOpen, onOpenChange, viewMode = false }: TicketDrawerProps) {
  const dispatch = useAppDispatch();
  const { submitting, error } = useAppSelector(state => state.maintenance);
  const { toast } = useToast();
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = onOpenChange || setInternalOpen;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  const [formData, setFormData] = useState({
    woTemplate: '',
    site: siteName,
    zone: '',
    region: '',
    clusterId: '',
    hubSite: '',
    templateName: '',
    assignee: '',
    subject: '',
    activityPerformer: '',
    serviceImpact: '',
    opcat1: '',
    opcat2: '',
    plannedStartTime: '',
    plannedEndTime: '',
  });

  // Convert base64 to File object
  const base64ToFile = (base64: string, filename: string, mimeType: string): File => {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: mimeType });
    return new File([blob], filename, { type: mimeType });
  };

  // Load ticket data when editing
  useEffect(() => {
    if (ticket) {
      setFormData({
        woTemplate: ticket.woTemplate || '',
        site: ticket.site || siteName,
        zone: ticket.zone || '',
        region: ticket.region || '',
        clusterId: ticket.clusterId || '',
        hubSite: ticket.hubSite || '',
        templateName: ticket.templateName || '',
        assignee: ticket.assignee || '',
        subject: ticket.subject || '',
        activityPerformer: ticket.activityPerformer || '',
        serviceImpact: ticket.serviceImpact || '',
        opcat1: ticket.opcat1 || '',
        opcat2: ticket.opcat2 || '',
        plannedStartTime: ticket.plannedStartTime || '',
        plannedEndTime: ticket.plannedEndTime || '',
      });

      // Restore file if it exists
      if (ticket.file) {
        try {
          const file = base64ToFile(ticket.file.data, ticket.file.name, ticket.file.type);
          setSelectedFile(file);
        } catch (err) {
          console.error('Failed to restore file:', err);
        }
      } else {
        setSelectedFile(null);
      }
    } else {
      // Reset form when creating new ticket
      setFormData({
        woTemplate: '',
        site: siteName,
        zone: '',
        region: '',
        clusterId: '',
        hubSite: '',
        templateName: '',
        assignee: '',
        subject: '',
        activityPerformer: '',
        serviceImpact: '',
        opcat1: '',
        opcat2: '',
        plannedStartTime: '',
        plannedEndTime: '',
      });
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [ticket, siteName]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateFile = (file: File): boolean => {
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
    const maxSize = 10 * 1024 * 1024; // 10MB in bytes

    if (!validTypes.includes(file.type)) {
      toast({
        title: 'Invalid file type',
        description: 'Please upload a PNG, JPG, or PDF file.',
        variant: 'destructive',
      });
      return false;
    }

    if (file.size > maxSize) {
      toast({
        title: 'File too large',
        description: 'File size must be less than 10MB.',
        variant: 'destructive',
      });
      return false;
    }

    return true;
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && validateFile(file)) {
      setSelectedFile(file);
      toast({
        title: 'File selected',
        description: `${file.name} has been selected.`,
      });
    }
  };

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileRemove = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file && validateFile(file)) {
      setSelectedFile(file);
      toast({
        title: 'File selected',
        description: `${file.name} has been selected.`,
      });
    }
  };

  const fillDummyData = () => {
    const now = new Date();
    const startTime = new Date(now.getTime() + 24 * 60 * 60 * 1000); // Tomorrow
    const endTime = new Date(startTime.getTime() + 4 * 60 * 60 * 1000); // 4 hours later

    const formatDateTimeLocal = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    setFormData({
      woTemplate: 'preventive',
      site: siteName,
      zone: 'Zone A',
      region: 'Central Region',
      clusterId: 'CL-2024-001',
      hubSite: 'Main Hub Site',
      templateName: 'Preventive Maintenance Template',
      assignee: 'john',
      subject: 'Routine Maintenance Check - Equipment Inspection',
      activityPerformer: 'Maintenance Team Alpha',
      serviceImpact: 'medium',
      opcat1: 'cat1',
      opcat2: 'cat1',
      plannedStartTime: formatDateTimeLocal(startTime),
      plannedEndTime: formatDateTimeLocal(endTime),
    });

    toast({
      title: 'Dummy Data Filled',
      description: 'All form fields have been filled with sample data.',
    });
  };

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // Remove data URL prefix (e.g., "data:image/png;base64,")
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (asDraft: boolean = false) => {
    try {
      let fileData: TicketFile | undefined;
      
      if (selectedFile) {
        try {
          const base64Data = await convertFileToBase64(selectedFile);
          fileData = {
            name: selectedFile.name,
            size: selectedFile.size,
            type: selectedFile.type,
            data: base64Data,
          };
        } catch (err) {
          toast({
            title: 'File conversion error',
            description: 'Failed to process the file. Please try again.',
            variant: 'destructive',
          });
          return;
        }
      } else if (ticket?.file) {
        // Preserve existing file if no new file is selected
        fileData = ticket.file;
      }

      await dispatch(submitTicket({ 
        ticket: { ...formData, file: fileData }, 
        asDraft,
        ticketId: ticket?.id
      })).unwrap();
      
      toast({
        title: 'Success',
        description: `Work order ${ticket ? 'updated' : asDraft ? 'saved as draft' : 'submitted'} successfully!`,
      });
      setOpen(false);
      // Reset form only if not editing
      if (!ticket) {
        setFormData({
          woTemplate: '',
          site: siteName,
          zone: '',
          region: '',
          clusterId: '',
          hubSite: '',
          templateName: '',
          assignee: '',
          subject: '',
          activityPerformer: '',
          serviceImpact: '',
          opcat1: '',
          opcat2: '',
          plannedStartTime: '',
          plannedEndTime: '',
        });
        setSelectedFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    } catch (err) {
      toast({
        title: 'Error',
        description: error || 'Failed to submit work order',
        variant: 'destructive',
      });
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      {!ticket && (
        <SheetTrigger asChild>
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Create Work Order
          </Button>
        </SheetTrigger>
      )}
      <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto scrollbar-thin bg-popover border-border">
        <SheetHeader>
          <SheetTitle className="text-foreground">
            {viewMode ? 'View Work Order' : ticket ? 'Edit Work Order' : 'Create Work Order'}
          </SheetTitle>
          <SheetDescription>
            {viewMode ? 'View the work order details below.' : ticket ? 'Edit the details below to update the work order.' : 'Fill in the details below to create a new work order.'}
          </SheetDescription>
        </SheetHeader>
        
        <div className="mt-6 space-y-4">
          {!viewMode && (
            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={fillDummyData}
                className="gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Fill Dummy Data
              </Button>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="woTemplate">Select WO Template</Label>
            <Select value={formData.woTemplate} onValueChange={(v) => handleInputChange('woTemplate', v)} disabled={viewMode}>
              <SelectTrigger className="bg-input border-border">
                <SelectValue placeholder="Select Template" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="preventive">Preventive Maintenance</SelectItem>
                <SelectItem value="corrective">Corrective Maintenance</SelectItem>
                <SelectItem value="inspection">Site Inspection</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="site">Select Site</Label>
            <Select value={formData.site} onValueChange={(v) => handleInputChange('site', v)} disabled={viewMode}>
              <SelectTrigger className="bg-input border-border">
                <SelectValue placeholder="Select Site" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={siteName}>{siteName}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="zone">Zone</Label>
              <Input 
                id="zone"
                className="bg-input border-border"
                value={formData.zone}
                onChange={(e) => handleInputChange('zone', e.target.value)}
                disabled={viewMode}
                readOnly={viewMode}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="region">Region</Label>
              <Input 
                id="region"
                className="bg-input border-border"
                value={formData.region}
                onChange={(e) => handleInputChange('region', e.target.value)}
                disabled={viewMode}
                readOnly={viewMode}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="clusterId">Cluster ID</Label>
              <Input 
                id="clusterId"
                className="bg-input border-border"
                value={formData.clusterId}
                onChange={(e) => handleInputChange('clusterId', e.target.value)}
                disabled={viewMode}
                readOnly={viewMode}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hubSite">Hub Site</Label>
              <Input 
                id="hubSite"
                className="bg-input border-border"
                value={formData.hubSite}
                onChange={(e) => handleInputChange('hubSite', e.target.value)}
                disabled={viewMode}
                readOnly={viewMode}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Upload File</Label>
            {!viewMode ? (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".png,.jpg,.jpeg,.pdf"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                {!selectedFile ? (
                  <div
                    className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary/50 transition-colors cursor-pointer"
                    onClick={handleFileClick}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                  >
                    <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">Click to upload</p>
                    <p className="text-xs text-muted-foreground mt-1">PNG, JPG, PDF up to 10MB</p>
                  </div>
                ) : (
                  <div className="border-2 border-border rounded-lg p-4 bg-input/50">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <File className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-foreground truncate">{selectedFile.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleFileRemove}
                        className="flex-shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              ticket?.file ? (
                <div className="border-2 border-border rounded-lg p-4 bg-input/50">
                  <div className="flex items-center gap-2">
                    <File className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground truncate">{ticket.file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {(ticket.file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground/50">No file attached</p>
              )
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="templateName">WO Template Name</Label>
            <Input 
              id="templateName"
              placeholder="Enter template name"
              className="bg-input border-border"
              value={formData.templateName}
              onChange={(e) => handleInputChange('templateName', e.target.value)}
              disabled={viewMode}
              readOnly={viewMode}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="assignee">Assignee</Label>
            <Select value={formData.assignee} onValueChange={(v) => handleInputChange('assignee', v)} disabled={viewMode}>
              <SelectTrigger className="bg-input border-border">
                <SelectValue placeholder="Select Assignee" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="john">John Smith</SelectItem>
                <SelectItem value="jane">Jane Doe</SelectItem>
                <SelectItem value="mike">Mike Johnson</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">Subject *</Label>
            <Input 
              id="subject"
              placeholder="Enter Subject"
              className="bg-input border-border"
              value={formData.subject}
              onChange={(e) => handleInputChange('subject', e.target.value)}
              required
              disabled={viewMode}
              readOnly={viewMode}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="activityPerformer">Activity Performer *</Label>
            <Input 
              id="activityPerformer"
              placeholder="Enter Activity Performer"
              className="bg-input border-border"
              value={formData.activityPerformer}
              onChange={(e) => handleInputChange('activityPerformer', e.target.value)}
              required
              disabled={viewMode}
              readOnly={viewMode}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="serviceImpact">Service Impact *</Label>
            <Select value={formData.serviceImpact} onValueChange={(v) => handleInputChange('serviceImpact', v)} disabled={viewMode}>
              <SelectTrigger className="bg-input border-border">
                <SelectValue placeholder="Select Service Impact" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="opcat1">OpCAT T1 *</Label>
              <Select value={formData.opcat1} onValueChange={(v) => handleInputChange('opcat1', v)} disabled={viewMode}>
                <SelectTrigger className="bg-input border-border">
                  <SelectValue placeholder="Select OpCAT T1" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cat1">Category 1</SelectItem>
                  <SelectItem value="cat2">Category 2</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="opcat2">OpCAT T2 *</Label>
              <Select value={formData.opcat2} onValueChange={(v) => handleInputChange('opcat2', v)} disabled={viewMode}>
                <SelectTrigger className="bg-input border-border">
                  <SelectValue placeholder="Select OpCAT T2" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cat1">Category 1</SelectItem>
                  <SelectItem value="cat2">Category 2</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="plannedStartTime">Planned Start Time *</Label>
              <Input 
                id="plannedStartTime"
                type="datetime-local"
                className="bg-input border-border"
                value={formData.plannedStartTime}
                onChange={(e) => handleInputChange('plannedStartTime', e.target.value)}
                required
                disabled={viewMode}
                readOnly={viewMode}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="plannedEndTime">Planned End Time *</Label>
              <Input 
                id="plannedEndTime"
                type="datetime-local"
                className="bg-input border-border"
                value={formData.plannedEndTime}
                onChange={(e) => handleInputChange('plannedEndTime', e.target.value)}
                required
                disabled={viewMode}
                readOnly={viewMode}
              />
            </div>
          </div>

          {!viewMode && (
            <div className="flex gap-3 pt-4">
              <Button 
                variant="secondary" 
                className="flex-1"
                onClick={() => handleSubmit(true)}
                disabled={submitting}
              >
                Save as Draft
              </Button>
              <Button 
                className="flex-1"
                onClick={() => handleSubmit(false)}
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Submit'
                )}
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
