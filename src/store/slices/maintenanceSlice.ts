import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

export interface TicketFile {
  name: string;
  size: number;
  type: string;
  data: string; // base64 encoded file data
}

export interface MaintenanceTicket {
  id: string;
  woTemplate: string;
  site: string;
  zone: string;
  region: string;
  clusterId: string;
  hubSite: string;
  templateName: string;
  assignee: string;
  subject: string;
  activityPerformer: string;
  serviceImpact: string;
  opcat1: string;
  opcat2: string;
  plannedStartTime: string;
  plannedEndTime: string;
  createdAt: string;
  status: 'draft' | 'submitted' | 'in-progress' | 'completed';
  file?: TicketFile;
}

interface MaintenanceState {
  tickets: MaintenanceTicket[];
  submitting: boolean;
  lastSubmitted: MaintenanceTicket | null;
  error: string | null;
}

export const submitTicket = createAsyncThunk(
  'maintenance/submitTicket',
  async (payload: { ticket: Omit<MaintenanceTicket, 'id' | 'createdAt' | 'status'> | MaintenanceTicket; asDraft?: boolean; ticketId?: string }) => {
    const { ticket, asDraft = false, ticketId } = payload;
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Simulate random failure (10% chance) - only for submitted tickets, not drafts
    if (!asDraft && Math.random() < 0.1) {
      throw new Error('Failed to submit ticket. Please try again.');
    }
    
    // If ticketId is provided, this is an update; otherwise, create new
    const updatedTicket: MaintenanceTicket = {
      ...ticket,
      id: ticketId || `WO-${Date.now()}`,
      createdAt: (ticket as MaintenanceTicket).createdAt || new Date().toISOString(),
      status: asDraft ? 'draft' : 'submitted',
    };
    
    return { ticket: updatedTicket, isUpdate: !!ticketId };
  }
);

const initialState: MaintenanceState = {
  tickets: [],
  submitting: false,
  lastSubmitted: null,
  error: null,
};

const maintenanceSlice = createSlice({
  name: 'maintenance',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearLastSubmitted: (state) => {
      state.lastSubmitted = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitTicket.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(submitTicket.fulfilled, (state, action: PayloadAction<{ ticket: MaintenanceTicket; isUpdate: boolean }>) => {
        state.submitting = false;
        if (action.payload.isUpdate) {
          // Update existing ticket - preserve createdAt from existing ticket
          const index = state.tickets.findIndex(t => t.id === action.payload.ticket.id);
          if (index !== -1) {
            const existingTicket = state.tickets[index];
            state.tickets[index] = {
              ...action.payload.ticket,
              createdAt: existingTicket.createdAt, // Preserve original creation date
            };
          }
        } else {
          // Add new ticket
          state.tickets.push(action.payload.ticket);
        }
        state.lastSubmitted = action.payload.ticket;
      })
      .addCase(submitTicket.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.error.message || 'Failed to submit ticket';
      });
  },
});

export const { clearError, clearLastSubmitted } = maintenanceSlice.actions;
export default maintenanceSlice.reducer;
