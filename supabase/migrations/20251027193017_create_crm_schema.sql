/*
  # CRM Kanban Board Schema

  1. New Tables
    - `boards`
      - `id` (uuid, primary key) - Unique board identifier
      - `title` (text) - Board name
      - `created_at` (timestamptz) - Creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp
    
    - `columns`
      - `id` (uuid, primary key) - Column identifier
      - `board_id` (uuid, foreign key) - Reference to board
      - `title` (text) - Column name (e.g., "Leads", "Contacted")
      - `position` (int) - Order position in board
      - `created_at` (timestamptz) - Creation timestamp
    
    - `cards`
      - `id` (uuid, primary key) - Card identifier
      - `column_id` (uuid, foreign key) - Reference to column
      - `name` (text) - Contact name
      - `company` (text) - Company name
      - `email` (text) - Email address
      - `phone` (text) - Phone number
      - `priority` (text) - Priority level
      - `next_action` (date) - Next action date
      - `tags` (text[]) - Array of tags
      - `notes` (text) - Additional notes
      - `attachments` (jsonb) - File attachments data
      - `position` (int) - Order position in column
      - `created_at` (timestamptz) - Creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp
    
    - `communication_logs`
      - `id` (uuid, primary key) - Log entry identifier
      - `card_id` (uuid, foreign key) - Reference to card
      - `author` (text) - Who made the entry
      - `content` (text) - Log entry content
      - `created_at` (timestamptz) - Entry timestamp

  2. Security
    - Enable RLS on all tables
    - Public access policies (no auth required for demo)
*/

-- Create boards table
CREATE TABLE IF NOT EXISTS boards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT 'CRM Board',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create columns table
CREATE TABLE IF NOT EXISTS columns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  board_id uuid REFERENCES boards(id) ON DELETE CASCADE,
  title text NOT NULL,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create cards table
CREATE TABLE IF NOT EXISTS cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  column_id uuid REFERENCES columns(id) ON DELETE CASCADE,
  name text NOT NULL,
  company text DEFAULT '',
  email text DEFAULT '',
  phone text DEFAULT '',
  priority text DEFAULT 'Important (within 24-48 hours)',
  next_action date,
  tags text[] DEFAULT ARRAY[]::text[],
  notes text DEFAULT '',
  attachments jsonb DEFAULT '[]'::jsonb,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create communication logs table
CREATE TABLE IF NOT EXISTS communication_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  card_id uuid REFERENCES cards(id) ON DELETE CASCADE,
  author text NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE boards ENABLE ROW LEVEL SECURITY;
ALTER TABLE columns ENABLE ROW LEVEL SECURITY;
ALTER TABLE cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE communication_logs ENABLE ROW LEVEL SECURITY;

-- Public access policies (no authentication required)
CREATE POLICY "Public can view boards"
  ON boards FOR SELECT
  USING (true);

CREATE POLICY "Public can create boards"
  ON boards FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Public can update boards"
  ON boards FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Public can view columns"
  ON columns FOR SELECT
  USING (true);

CREATE POLICY "Public can create columns"
  ON columns FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Public can update columns"
  ON columns FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Public can delete columns"
  ON columns FOR DELETE
  USING (true);

CREATE POLICY "Public can view cards"
  ON cards FOR SELECT
  USING (true);

CREATE POLICY "Public can create cards"
  ON cards FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Public can update cards"
  ON cards FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Public can delete cards"
  ON cards FOR DELETE
  USING (true);

CREATE POLICY "Public can view logs"
  ON communication_logs FOR SELECT
  USING (true);

CREATE POLICY "Public can create logs"
  ON communication_logs FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Public can delete logs"
  ON communication_logs FOR DELETE
  USING (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_columns_board_id ON columns(board_id);
CREATE INDEX IF NOT EXISTS idx_cards_column_id ON cards(column_id);
CREATE INDEX IF NOT EXISTS idx_comm_logs_card_id ON communication_logs(card_id);