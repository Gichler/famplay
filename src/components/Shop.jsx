import React, { useState } from 'react';
import { updateProfile } from '../lib/supabaseClient';
import confetti from 'canvas-confetti';
import { playCoin, playClick } from '../lib/sounds';

export const AVATAR_ITEMS = [
  { id: '🤖', price: 50 }, { id: '👽', price: 100 }, { id: '👻', price: 150 },
  { id: '🦸', price: 200 }, { id: '🧜‍♀️', price: 250 }, { id: '🦄', price: 300 },
  { id: '🐉', price: 400 }, { id: '👑', price: 500 }
];

export const FURNITURE_ITEMS = [
  { id: 'furn_bed', icon: '🛏️', name: 'Kuschelbett', price: 100 },
  { id: 'furn_desk', icon: '🪑', name: 'Schreibtisch', price: 50 },
  { id: 'furn_plant', icon: '🪴', name: 'Zimmerpflanze', price: 30 },
  { id: 'furn_teddy', icon: '🧸', name: 'Riesen-Teddy', price: 200 },
  { id: 'furn_sofa', icon: '🛋️', name: 'Sofa', price: 150 }
];

export default function Shop({ profile, onUpdateProfile, onBack }) {
  const [buying, setBuying] = useState(false);
  const [activeTab, setActiveTab] = useState('avatars');
  const inventory = profile.inventory || [];

  const handleBuy = async (item) => {
    if (profile.stars < item.price || buying || inventory.includes(item.id)) return;
    
    setBuying(true);
    const newStars = profile.stars - item.price;
    const newInventory = [...inventory, item.id];
    
    const synced = await updateProfile(profile.id, {
      stars: newStars,
      inventory: newInventory
    });

    if (synced) {
      playCoin();
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FFD700', '#FFA500', '#FF8C00']
      });
      onUpdateProfile(synced);
      
      if (newInventory.length >= 4) {
        import('../lib/achievements').then(({ checkAchievement }) => {
          checkAchievement(synced, 'shopping_queen').then(p => {
            if (p) onUpdateProfile(p);
          });
        });
      }
    }
    setBuying(false);
  };

  const handleEquip = async (item) => {
    if (buying || profile.avatar === item.id) return;
    playClick();
    setBuying(true);
    const synced = await updateProfile(profile.id, { avatar: item.id });
    if (synced) {
      onUpdateProfile(synced);
    }
    setBuying(false);
  };

  return (
    <div className="app-container" style={{ justifyContent: 'flex-start' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center', marginBottom: '32px' }}>
        <h2>Dein Shop</h2>
        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--color-primary)' }}>
          ⭐ {profile.stars} Sterne
        </div>
      </div>

      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', justifyContent: 'center' }}>
        <button 
          className="btn-primary" 
          style={{ background: activeTab === 'avatars' ? 'var(--color-primary)' : '#ccc', padding: '8px 24px', boxShadow: 'none' }}
          onClick={() => { playClick(); setActiveTab('avatars'); }}
        >
          Avatare
        </button>
        <button 
          className="btn-primary" 
          style={{ background: activeTab === 'furniture' ? 'var(--color-secondary)' : '#ccc', padding: '8px 24px', boxShadow: 'none' }}
          onClick={() => { playClick(); setActiveTab('furniture'); }}
        >
          Möbel
        </button>
      </div>

      <div className="games-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', width: '100%' }}>
        {activeTab === 'avatars' && AVATAR_ITEMS.map(item => {
          const isOwned = inventory.includes(item.id);
          const isEquipped = profile.avatar === item.id;

          return (
            <div key={item.id} className="glass-panel" style={{ textAlign: 'center', opacity: buying ? 0.5 : 1 }}>
              <div style={{ fontSize: '4rem', marginBottom: '16px' }}>{item.id}</div>
              
              {isOwned ? (
                <button 
                  className="btn-primary" 
                  disabled={isEquipped || buying}
                  onClick={() => handleEquip(item)}
                  style={{ width: '100%', background: isEquipped ? 'var(--color-success)' : 'var(--color-primary)' }}
                >
                  {isEquipped ? 'Ausgerüstet' : 'Ausrüsten'}
                </button>
              ) : (
                <button 
                  className="btn-primary" 
                  disabled={profile.stars < item.price || buying}
                  onClick={() => handleBuy(item)}
                  style={{ width: '100%', background: 'var(--color-secondary)' }}
                >
                  ⭐ {item.price}
                </button>
              )}
            </div>
          );
        })}

        {activeTab === 'furniture' && FURNITURE_ITEMS.map(item => {
          const isOwned = inventory.includes(item.id);

          return (
            <div key={item.id} className="glass-panel" style={{ textAlign: 'center', opacity: buying ? 0.5 : 1 }}>
              <div style={{ fontSize: '4rem', marginBottom: '8px' }}>{item.icon}</div>
              <h4 style={{ margin: '0 0 16px 0', fontSize: '1rem' }}>{item.name}</h4>
              
              {isOwned ? (
                <button 
                  className="btn-primary" 
                  disabled={true}
                  style={{ width: '100%', background: 'var(--color-success)' }}
                >
                  Gekauft!
                </button>
              ) : (
                <button 
                  className="btn-primary" 
                  disabled={profile.stars < item.price || buying}
                  onClick={() => handleBuy(item)}
                  style={{ width: '100%', background: 'var(--color-secondary)' }}
                >
                  ⭐ {item.price}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <button className="btn-primary" style={{ marginTop: 'auto' }} onClick={onBack}>
        Zurück zum Menü
      </button>
    </div>
  );
}
