import { updateProfile } from './supabaseClient';
import confetti from 'canvas-confetti';
import { playWin } from './sounds';

export const ACHIEVEMENTS = {
  first_win: { id: 'first_win', icon: '🥇', title: 'Der erste Sieg', desc: 'Gewinne dein allererstes Spiel.' },
  shopping_queen: { id: 'shopping_queen', icon: '🛍️', title: 'Shopping Queen', desc: 'Kaufe 3 Avatare im Shop.' },
  lucky_spin: { id: 'lucky_spin', icon: '🎡', title: 'Glückspilz', desc: 'Drehe das Glücksrad.' },
  board_master: { id: 'board_master', icon: '🎲', title: 'Brettspiel-Meister', desc: 'Spiele eine Runde Ludo.' }
};

export async function checkAchievement(profile, achievementId) {
  if (!profile) return profile;
  
  const currentAchievements = profile.achievements || [];
  
  // Wenn der Erfolg schon da ist, nichts tun
  if (currentAchievements.includes(achievementId)) {
    return profile;
  }
  
  // Ansonsten: Erfolg hinzufügen!
  const newAchievements = [...currentAchievements, achievementId];
  const synced = await updateProfile(profile.id, { achievements: newAchievements });
  
  if (synced) {
    // Fette Feier
    playWin();
    confetti({
      particleCount: 250,
      spread: 120,
      origin: { y: 0.5 },
      colors: ['#FFD700', '#FF4500', '#00FF00', '#00BFFF']
    });
    
    const ach = ACHIEVEMENTS[achievementId];
    alert(`🏆 NEUER ERFOLG FREIGESCHALTET! 🏆\n\n${ach.icon} ${ach.title}\n${ach.desc}`);
    
    return synced;
  }
  
  return profile;
}
