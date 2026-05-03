import React, { useState, useEffect } from 'react';
import { getProfiles } from '../lib/supabaseClient';

export default function FriendList({ onlineUsers, onInvite, myProfileId }) {
  const [profiles, setProfiles] = useState([]);

  useEffect(() => {
    getProfiles().then(setProfiles);
  }, []);

  return (
    <div className="glass-panel" style={{ position: 'fixed', right: '20px', bottom: '20px', width: '300px', maxHeight: '400px', overflowY: 'auto', zIndex: 100, padding: '16px' }}>
      <h3 style={{ margin: '0 0 16px 0', borderBottom: '1px solid var(--color-border)', paddingBottom: '8px' }}>Familie</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {profiles.map(p => {
          if (p.id === myProfileId) return null; // Don't show self
          const isOnline = Object.keys(onlineUsers).includes(p.id);
          return (
            <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1.5rem' }}>{p.avatar}</span>
                <span style={{ fontWeight: isOnline ? 'bold' : 'normal', opacity: isOnline ? 1 : 0.6 }}>{p.name}</span>
                <span style={{ fontSize: '0.8rem', filter: isOnline ? 'none' : 'grayscale(100%)' }}>
                  {isOnline ? '🟢' : '🔴'}
                </span>
              </div>
              {isOnline && (
                <button 
                  onClick={() => onInvite(p.id)}
                  style={{ background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer', fontSize: '0.8rem' }}
                >
                  Einladen
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
