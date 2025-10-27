import { supabase } from './supabase';
import type { Board, Column, Card, CommunicationLog } from './types';
import { DEFAULT_COLUMNS, SAMPLE_CARDS } from './types';

export async function initializeBoard(): Promise<string> {
  const { data: board, error: boardError } = await supabase
    .from('boards')
    .insert({ title: 'CRM Board' })
    .select()
    .maybeSingle();

  if (boardError || !board) {
    throw new Error('Failed to create board');
  }

  const columnsToInsert = DEFAULT_COLUMNS.map(col => ({
    board_id: board.id,
    title: col.title,
    position: col.position,
  }));

  const { data: columns, error: colError } = await supabase
    .from('columns')
    .insert(columnsToInsert)
    .select();

  if (colError || !columns) {
    throw new Error('Failed to create columns');
  }

  const cardsToInsert = SAMPLE_CARDS.map((card, idx) => {
    const column = columns[card.columnIndex];
    const nextAction = new Date();
    nextAction.setDate(nextAction.getDate() + 3);

    return {
      column_id: column.id,
      name: card.name,
      company: card.company,
      tags: card.tags,
      priority: card.priority,
      notes: card.notes,
      next_action: nextAction.toISOString().split('T')[0],
      position: idx,
    };
  });

  const { error: cardsError } = await supabase
    .from('cards')
    .insert(cardsToInsert);

  if (cardsError) {
    throw new Error('Failed to create sample cards');
  }

  return board.id;
}

export async function getBoard(boardId: string) {
  const { data: board } = await supabase
    .from('boards')
    .select('*')
    .eq('id', boardId)
    .maybeSingle();

  return board;
}

export async function getColumns(boardId: string): Promise<Column[]> {
  const { data, error } = await supabase
    .from('columns')
    .select('*')
    .eq('board_id', boardId)
    .order('position');

  if (error) throw error;
  return data || [];
}

export async function getCards(columnId: string): Promise<Card[]> {
  const { data, error } = await supabase
    .from('cards')
    .select('*')
    .eq('column_id', columnId)
    .order('position');

  if (error) throw error;
  return data || [];
}

export async function createCard(card: Partial<Card>): Promise<Card> {
  const { data, error } = await supabase
    .from('cards')
    .insert(card)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateCard(id: string, updates: Partial<Card>): Promise<Card> {
  const { data, error } = await supabase
    .from('cards')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteCard(id: string): Promise<void> {
  const { error } = await supabase
    .from('cards')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

export async function moveCard(
  cardId: string,
  toColumnId: string,
  position: number
): Promise<void> {
  const { error } = await supabase
    .from('cards')
    .update({ column_id: toColumnId, position, updated_at: new Date().toISOString() })
    .eq('id', cardId);

  if (error) throw error;
}

export async function updateColumnTitle(id: string, title: string): Promise<void> {
  const { error } = await supabase
    .from('columns')
    .update({ title })
    .eq('id', id);

  if (error) throw error;
}

export async function getCommunicationLogs(cardId: string): Promise<CommunicationLog[]> {
  const { data, error } = await supabase
    .from('communication_logs')
    .select('*')
    .eq('card_id', cardId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createCommunicationLog(log: {
  card_id: string;
  author: string;
  content: string;
}): Promise<CommunicationLog> {
  const { data, error } = await supabase
    .from('communication_logs')
    .insert(log)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteCommunicationLog(id: string): Promise<void> {
  const { error } = await supabase
    .from('communication_logs')
    .delete()
    .eq('id', id);

  if (error) throw error;
}
