import React, { useEffect, useState } from 'react';
import { getProfiles, createProfile } from '../lib/supabaseClient';

export default function ProfileSelect({ onSelectProfile }) {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  
  // Create Form State
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('Kind');
  const [newAvatar, setNewAvatar] = useState('🦁');

  const AVATARS = ['🦁', '🦊', '🐱', '🐶', '🦄', '🐸', '👨', '👩', '👴', '👵'];

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = async () => {
    setLoading(true);
    const data = await getProfiles();
    setProfiles(data);
    setLoading(false);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    
    setLoading(true);
    const newProfile = await createProfile(newName, newRole, newAvatar);
    if (newProfile) {
      setProfiles([...profiles, newProfile]);
      setShowCreate(false);
      setNewName('');
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="app-container" style={{ justifyContent: 'center' }}><h2>Lade Profile...</h2></div>;
  }

  if (showCreate) {
    return (
      <div className="app-container" style={{ justifyContent: 'center' }}>
        <h2>Neues Profil erstellen</h2>
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '300px', margin: '32px 0' }}>
          <input 
            type="text" 
            placeholder="Name (z.B. Leo)" 
            value={newName} 
            onChange={e => setNewName(e.target.value)} 
            style={{ padding: '12px', borderRadius: '8px', border: '2px solid var(--color-border)', fontSize: '1.2rem' }}
          />
          <select 
            value={newRole} 
            onChange={e => setNewRole(e.target.value)}
            style={{ padding: '12px', borderRadius: '8px', border: '2px solid var(--color-border)', fontSize: '1.2rem' }}
          >
            <option value="Kind">Kind</option>
            <option value="Erwachsener">Erwachsener</option>
          </select>
          
          <div>
            <p style={{ marginBottom: '8px' }}>Avatar wählen:</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
              {AVATARS.map(av => (
                <div 
                  key={av} 
                  onClick={() => setNewAvatar(av)}
                  style={{ 
                    fontSize: '2rem', 
                    padding: '8px', 
                    cursor: 'pointer',
                    background: newAvatar === av ? 'var(--color-primary-light)' : 'white',
                    border: newAvatar === av ? '2px solid var(--color-primary)' : '2px solid transparent',
                    borderRadius: '8px'
                  }}
                >
                  {av}
                </div>
              ))}
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
            <button type="button" className="btn-primary" style={{ background: 'var(--color-text-muted)' }} onClick={() => setShowCreate(false)}>Abbrechen</button>
            <button type="submit" className="btn-primary" style={{ flex: 1 }}>Speichern</button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="app-container" style={{ justifyContent: 'center' }}>
      <h1 className="logo" style={{ marginBottom: '40px' }}>FamPlay</h1>
      <h2>Wer spielt gerade?</h2>
      
      {profiles.length === 0 ? (
        <div style={{ margin: '32px 0', color: 'var(--color-text-muted)' }}>Noch keine Profile angelegt.</div>
      ) : (
        <div className="profiles-grid">
          {profiles.map(p => (
            <div key={p.id} className="profile-card" onClick={() => onSelectProfile(p)}>
              <div className="profile-avatar">{p.avatar}</div>
              <h3>{p.name}</h3>
              <p>{p.role}</p>
              <div style={{ marginTop: '8px', fontSize: '0.9rem', color: 'var(--color-primary)' }}>
                ⭐ {p.stars || 0} | Lvl {p.level || 1}
              </div>
            </div>
          ))}
        </div>
      )}

      <button className="btn-primary" style={{ marginTop: '40px', background: 'var(--color-secondary)' }} onClick={() => setShowCreate(true)}>
        + Neues Profil
      </button>
    </div>
  );
}
