export type Database = {
  public: {
    Tables: {
      boards: {
        Row: {
          id: string;
          title: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      columns: {
        Row: {
          id: string;
          board_id: string;
          title: string;
          position: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          board_id: string;
          title: string;
          position?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          board_id?: string;
          title?: string;
          position?: number;
          created_at?: string;
        };
      };
      cards: {
        Row: {
          id: string;
          column_id: string;
          name: string;
          company: string;
          email: string;
          phone: string;
          priority: string;
          next_action: string | null;
          tags: string[];
          notes: string;
          attachments: Attachment[];
          position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          column_id: string;
          name: string;
          company?: string;
          email?: string;
          phone?: string;
          priority?: string;
          next_action?: string | null;
          tags?: string[];
          notes?: string;
          attachments?: Attachment[];
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          column_id?: string;
          name?: string;
          company?: string;
          email?: string;
          phone?: string;
          priority?: string;
          next_action?: string | null;
          tags?: string[];
          notes?: string;
          attachments?: Attachment[];
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      communication_logs: {
        Row: {
          id: string;
          card_id: string;
          author: string;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          card_id: string;
          author: string;
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          card_id?: string;
          author?: string;
          content?: string;
          created_at?: string;
        };
      };
    };
  };
};

export type Board = Database['public']['Tables']['boards']['Row'];
export type Column = Database['public']['Tables']['columns']['Row'];
export type Card = Database['public']['Tables']['cards']['Row'];
export type CommunicationLog = Database['public']['Tables']['communication_logs']['Row'];

export interface Attachment {
  id: string;
  name: string;
  type: string;
  href: string;
  isImg: boolean;
}

export const DEFAULT_COLUMNS = [
  { title: 'Leads', position: 0 },
  { title: 'Contacted', position: 1 },
  { title: 'Qualified', position: 2 },
  { title: 'Proposal', position: 3 },
  { title: 'Won', position: 4 },
  { title: 'Lost', position: 5 },
];

export const SAMPLE_CARDS = [
  {
    name: 'Ava Martinez',
    company: 'Harbor Bistro',
    tags: ['restaurant', 'GBR'],
    priority: 'Urgent (same day)',
    notes: 'Needs GBP + site',
    columnIndex: 0,
  },
  {
    name: 'Sean Kim',
    company: 'GridWise Solar',
    tags: ['solar'],
    priority: 'Important (within 24-48 hours)',
    notes: 'Asked for case study',
    columnIndex: 0,
  },
  {
    name: 'Luis Ortega',
    company: 'Montesano Dental',
    tags: ['dental', 'ads'],
    priority: 'Urgent (same day)',
    notes: 'Emergency ads',
    columnIndex: 1,
  },
  {
    name: 'Jenna Wu',
    company: 'Synergistic Law',
    tags: ['law', 'seo'],
    priority: 'Important (within 24-48 hours)',
    notes: 'RFP in review',
    columnIndex: 2,
  },
  {
    name: 'Chris Hall',
    company: 'Essential Home Care NW',
    tags: ['home-care'],
    priority: 'Urgent (same day)',
    notes: 'Wants interactive hero',
    columnIndex: 3,
  },
  {
    name: 'Big Brothers Big Sisters',
    company: 'BBBS',
    tags: ['non-profit'],
    priority: 'Important (within 24-48 hours)',
    notes: 'Onboarding complete',
    columnIndex: 4,
  },
];
