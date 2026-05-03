import React, { useState, useEffect } from 'react';
import FriendList from './FriendList';

const SYMBOLS = ['🍎', '🐱', '🚗', '⭐', '🎈', '🧸', '☀️', '🍕'];

export default function Lobby({ profile, createRoom, joinRoom, onBack, onRoomReady, room, selectedGame, onlineUsers, sendInvite }) {
  const [view, setView] = useState('choice'); // choice, create, join
  const [roomCode, setRoomCode] = useState([]);
  const [kleinkindModus, setKleinkindModus] = useState(false);

  // Watch for room state changes (e.g. guest joined)
  useEffect(() => {
    if (room && room.status === 'playing') {
      onRoomReady(room.roomCode);
    }
  }, [room, onRoomReady]);

  const handleCreate = async () => {
    const code = Array.from({ length: 4 }, () => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]);
    const success = await createRoom(code.join(''), profile, { kleinkindModus }, selectedGame);
    if (success) {
      setRoomCode(code);
      setView('create');
    }
  };

  const handleSymbolClick = async (symbol) => {
    if (roomCode.length < 4) {
      const newCode = [...roomCode, symbol];
      setRoomCode(newCode);
      if (newCode.length === 4) {
        const success = await joinRoom(newCode.join(''), profile);
        if (success) {
          setView('waiting_host');
        } else {
          setRoomCode([]);
        }
      }
    }
  };

  if (view === 'choice') {
    return (
      <div className="app-container" style={{ justifyContent: 'center' }}>
        <h2>Möchtest du ein Spiel aufmachen oder beitreten?</h2>
        <div style={{ display: 'flex', gap: '24px', marginTop: '32px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button className="btn-primary" onClick={handleCreate}>Ein Spiel aufmachen</button>
            <label style={{ fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', justifyContent: 'center' }}>
              <input type="checkbox" checked={kleinkindModus} onChange={(e) => setKleinkindModus(e.target.checked)} />
              👶 Kleinkind-Modus (Frustfrei)
            </label>
          </div>
          <button className="btn-primary" style={{ background: 'var(--color-secondary)', alignSelf: 'flex-start' }} onClick={() => setView('join')}>Einem Spiel beitreten</button>
        </div>
        <button className="btn-primary" style={{ background: 'transparent', color: 'var(--color-text)', boxShadow: 'none' }} onClick={onBack}>Zurück</button>
      </div>
    );
  }

  if (view === 'create') {
    return (
      <div className="app-container" style={{ justifyContent: 'center' }}>
        <h2>Dein Raum-Code lautet:</h2>
        <div style={{ display: 'flex', gap: '16px', margin: '32px 0', background: 'white', padding: '24px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)' }}>
          {roomCode.map((sym, i) => (
            <div key={i} style={{ fontSize: '4rem' }}>{sym}</div>
          ))}
        </div>
        <p>Sag dem anderen Spieler diese Symbole!</p>
        <p style={{ color: 'var(--color-primary)', fontWeight: 'bold', marginTop: '16px' }}>Oder lade jemanden direkt ein:</p>
        <button className="btn-primary" style={{ background: 'transparent', color: 'var(--color-text)', boxShadow: 'none' }} onClick={onBack}>Abbrechen</button>
        
        {onlineUsers && sendInvite && (
          <FriendList 
            onlineUsers={onlineUsers} 
            onInvite={(targetId) => sendInvite(targetId, selectedGame, roomCode.join(''))} 
            myProfileId={profile.id} 
          />
        )}
      </div>
    );
  }

  if (view === 'join') {
    return (
      <div className="app-container" style={{ justifyContent: 'center' }}>
        <h2>Welche Symbole hat der andere Spieler?</h2>
        
        <div style={{ display: 'flex', gap: '8px', margin: '24px 0', height: '80px', background: 'white', padding: '16px', borderRadius: 'var(--radius-md)', minWidth: '300px', justifyContent: 'center' }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} style={{ fontSize: '2rem', borderBottom: '4px solid var(--color-border)', width: '40px', textAlign: 'center' }}>
              {roomCode[i] || ''}
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', maxWidth: '400px' }}>
          {SYMBOLS.map(sym => (
            <button 
              key={sym} 
              style={{ fontSize: '3rem', background: 'white', border: 'none', borderRadius: 'var(--radius-md)', padding: '16px', boxShadow: 'var(--shadow-sm)', cursor: 'pointer' }}
              onClick={() => handleSymbolClick(sym)}
            >
              {sym}
            </button>
          ))}
        </div>
        <button className="btn-primary" style={{ background: 'transparent', color: 'var(--color-text)', boxShadow: 'none', marginTop: '32px' }} onClick={() => { setRoomCode([]); setView('choice'); }}>Zurück</button>
      </div>
    );
  }

  if (view === 'waiting_host') {
    return (
      <div className="app-container" style={{ justifyContent: 'center' }}>
        <h2>Verbinde mit Raum...</h2>
        <p>Warte auf Antwort vom Host-Gerät.</p>
        <button className="btn-primary" style={{ background: 'transparent', color: 'var(--color-text)', boxShadow: 'none' }} onClick={() => { setRoomCode([]); setView('choice'); }}>Abbrechen</button>
      </div>
    );
  }
}
