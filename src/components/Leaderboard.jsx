import React, { useEffect, useState } from 'react';
import { getProfiles } from '../lib/supabaseClient';
import confetti from 'canvas-confetti';
import { playWin } from '../lib/sounds';

import { ACHIEVEMENTS } from '../lib/achievements';

export default function Leaderboard({ onBack }) {
  const [profiles, setProfiles] = useState([]);

  useEffect(() => {
    async function load() {
      const data = await getProfiles();
      const sorted = data.sort((a, b) => {
        if (b.level !== a.level) return b.level - a.level;
        return b.stars - a.stars;
      });
      setProfiles(sorted);
      
      playWin();
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.8 },
        colors: ['#FFD700', '#FFA500', '#FF8C00']
      });
    }
    load();
  }, []);

  return (
    <div className="app-container" style={{ justifyContent: 'flex-start', paddingTop: '32px' }}>
      <h1 style={{ fontSize: '3rem', marginBottom: '8px' }}>🏆 Hall of Fame 🏆</h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: '32px' }}>Die besten Spieler der Familie</p>

      <div style={{ width: '100%', maxWidth: '500px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {profiles.map((p, index) => {
          let badge = '';
          let bg = 'white';
          if (index === 0) { badge = '🥇'; bg = '#FFF9E6'; }
          else if (index === 1) { badge = '🥈'; bg = '#F5F5F5'; }
          else if (index === 2) { badge = '🥉'; bg = '#FFF0E6'; }
          else { badge = `${index + 1}.`; }

          return (
            <div key={p.id} className="glass-panel" style={{ 
              display: 'flex', alignItems: 'center', padding: '16px', background: bg, 
              border: index === 0 ? '2px solid #FFD700' : 'none'
            }}>
              <div style={{ fontSize: '2rem', width: '50px', fontWeight: 'bold', color: 'var(--color-primary)' }}>
                {badge}
              </div>
              <div style={{ fontSize: '3rem', marginRight: '16px' }}>
                {p.avatar}
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: 0, fontSize: '1.5rem' }}>{p.name}</h3>
                <p style={{ margin: 0, color: 'var(--color-text-muted)' }}>Level {p.level || 1}</p>
                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                  {(p.achievements || []).map(achId => (
                    <span key={achId} title={ACHIEVEMENTS[achId]?.title} style={{ fontSize: '1.5rem' }}>
                      {ACHIEVEMENTS[achId]?.icon}
                    </span>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                <div style={{ fontWeight: 'bold', color: 'var(--color-primary)', fontSize: '1.2rem' }}>
                  ⭐ {p.stars || 0}
                </div>
                <button 
                  onClick={() => onVisitRoom(p)} 
                  style={{ background: 'var(--color-secondary)', color: 'white', border: 'none', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer', fontSize: '0.8rem' }}
                >
                  🏠 Besuchen
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <button className="btn-primary" style={{ marginTop: '32px' }} onClick={onBack}>
        Zurück zum Menü
      </button>
    </div>
  );
}
