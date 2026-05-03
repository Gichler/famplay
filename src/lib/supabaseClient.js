import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Initialize only if keys are present
export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

// --- Datenbank-Funktionen für Profile ---

export async function getProfiles() {
  if (!supabase) return [];
  const { data, error } = await supabase.from('profiles').select('*').order('name');
  if (error) {
    console.error("Fehler beim Laden der Profile:", error);
    return [];
  }
  return data || [];
}

export async function createProfile(name, role, avatar) {
  if (!supabase) return null;
  const { data, error } = await supabase.from('profiles').insert([
    { name, role, avatar, inventory: [avatar], achievements: [], roomlayout: [] }
  ]).select();
  
  if (error) {
    console.error("Fehler beim Erstellen des Profils:", error);
    return null;
  }
  return data[0];
}

export async function updateProfile(id, updates) {
  if (!supabase) return null;
  if (updates.stars !== undefined) {
    updates.level = Math.floor(updates.stars / 100) + 1;
  }
  const { data, error } = await supabase.from('profiles').update(updates).eq('id', id).select();
  if (error) {
    console.error("Fehler beim Speichern des Profils:", error);
    return null;
  }
  return data[0];
}
// Helper to generate a fresh deck
export const generateDeck = () => {
  const cardTypes = ['🍎', '🐱', '🚗', '⭐', '🎈', '🧸', '☀️', '🍕'];
  return [...cardTypes, ...cardTypes]
    .sort(() => Math.random() - 0.5)
    .map((type, id) => ({ id, type, isFlipped: false, isMatched: false }));
};
