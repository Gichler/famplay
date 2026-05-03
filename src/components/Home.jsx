import React from 'react';

export default function Home({ profile, onChangeProfile, onPlayGame }) {
  return (
    <div className="app-container">
      <header className="header glass-panel">
        <h1 className="logo">FamPlay</h1>
        
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <button 
            onClick={() => onPlayGame('leaderboard')}
            className="btn-primary" 
            style={{ padding: '8px 16px', background: '#FFD700', color: '#000' }}
          >
            🏆 Bestenliste
          </button>
          
          <button 
            onClick={() => onPlayGame('room')}
            className="btn-primary" 
            style={{ padding: '8px 16px', background: 'var(--color-primary)' }}
          >
            🏠 Mein Zimmer
          </button>
          
          <button 
            onClick={() => onPlayGame('shop')}
            className="btn-primary" 
            style={{ padding: '8px 16px', background: 'var(--color-secondary)' }}
          >
            🛒 Shop
          </button>
          
          <button 
            onClick={() => onPlayGame('wheel')}
            className="btn-primary" 
            style={{ 
              background: profile.last_spin_date !== new Date().toISOString().split('T')[0] ? 'var(--color-primary)' : 'var(--color-text-muted)',
              padding: '8px 16px',
              animation: profile.last_spin_date !== new Date().toISOString().split('T')[0] ? 'pulse 2s infinite' : 'none'
            }}
          >
            🎡 Glücksrad {profile.last_spin_date !== new Date().toISOString().split('T')[0] && '!'}
          </button>

          <div className="profile-widget" onClick={onChangeProfile}>
            <div className="avatar">{profile.avatar}</div>
            <div className="profile-info">
              <span className="profile-name">{profile.name}</span>
              <span className="profile-level">⭐ {profile.stars} Sterne</span>
            </div>
          </div>
        </div>
      </header>

      <main className="games-grid">
        <div className="game-card" onClick={() => onPlayGame('memory')}>
          <div className="game-icon">🎴</div>
          <h3>Memory</h3>
          <p>Finde die passenden Paare! Spielt zusammen oder gegeneinander.</p>
          <button className="btn-primary" onClick={(e) => { e.stopPropagation(); onPlayGame('memory'); }}>Spielen</button>
        </div>

        <div className="game-card" onClick={() => onPlayGame('drawing')}>
          <div className="game-icon">🎨</div>
          <h3>Zeichnen & Raten</h3>
          <p>Male Begriffe und lass die Familie raten.</p>
          <button className="btn-primary" onClick={(e) => { e.stopPropagation(); onPlayGame('drawing'); }}>Spielen</button>
        </div>

        <div className="game-card" onClick={() => onPlayGame('ludo')}>
          <div className="game-icon">🎲</div>
          <h3>Mensch ärgere dich nicht</h3>
          <p>Der Brettspiel-Klassiker in 3D für die ganze Familie!</p>
          <button className="btn-primary" onClick={(e) => { e.stopPropagation(); onPlayGame('ludo'); }}>Spielen</button>
        </div>

        <div className="game-card disabled">
          <div className="badge" style={{ background: 'var(--color-tertiary)', color: 'var(--color-text)' }}>Idee</div>
          <div className="game-icon">🔊</div>
          <h3>Geräusche-Spiel</h3>
          <p>Erkenne die witzigen Geräusche.</p>
        </div>
      </main>
    </div>
  );
}
