import React, { useState, useRef } from 'react';
import confetti from 'canvas-confetti';
import { playSpinTick, playWin } from '../lib/sounds';

const REWARDS = [
  { id: 1, label: '10 Sterne', type: 'stars', value: 10, color: '#FF6B6B' },
  { id: 2, label: 'Neuer Avatar 🐱', type: 'avatar', value: '🐱', color: '#4ECDC4' },
  { id: 3, label: '25 Sterne', type: 'stars', value: 25, color: '#FFE66D' },
  { id: 4, label: '100 Sterne', type: 'stars', value: 100, color: '#FFD700' }, // Jackpot
  { id: 5, label: '10 Sterne', type: 'stars', value: 10, color: '#FF6B6B' },
  { id: 6, label: 'Neuer Avatar 🐶', type: 'avatar', value: '🐶', color: '#6C5CE7' },
  { id: 7, label: '25 Sterne', type: 'stars', value: 25, color: '#FFE66D' },
  { id: 8, label: '50 Sterne', type: 'stars', value: 50, color: '#ff9ff3' },
];

export default function SpinWheel({ profile, onClaimReward, onBack }) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [wonReward, setWonReward] = useState(null);

  // Check if can spin today
  const today = new Date().toISOString().split('T')[0];
  const canSpin = profile.last_spin_date !== today;

  const handleSpin = () => {
    if (!canSpin || isSpinning) return;

    setIsSpinning(true);
    setWonReward(null);

    const sliceCount = REWARDS.length;
    const sliceAngle = 360 / sliceCount;
    const winIndex = Math.floor(Math.random() * sliceCount);
    const extraSpins = 360 * 5;
    const targetRotation = rotation + extraSpins + (360 - (winIndex * sliceAngle)) - (rotation % 360);

    setRotation(targetRotation);
    
    // Play ticking sound while spinning
    const tickInterval = setInterval(playSpinTick, 200);

    setTimeout(() => {
      clearInterval(tickInterval);
      setIsSpinning(false);
      const reward = REWARDS[winIndex];
      setWonReward(reward);
      onClaimReward(reward, today);
      
      // Celebrate
      playWin();
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 }
      });
      
      import('../lib/achievements').then(({ checkAchievement }) => {
         checkAchievement(profile, 'lucky_spin').then(p => {
           // We don't have onUpdateProfile here directly, but handleClaimReward in App.jsx sets profile.
           // Since checkAchievement alerts, it's fine. 
         });
      });
    }, 4000); // 4 seconds animation
  };

  return (
    <div className="app-container" style={{ justifyContent: 'center', textAlign: 'center' }}>
      <h2>Das Tägliche Glücksrad!</h2>
      <p style={{ marginBottom: '32px' }}>Dreh am Rad und gewinne tolle Preise für dein Profil.</p>

      <div style={{ position: 'relative', width: '350px', height: '350px', margin: '0 auto 32px auto' }}>
        {/* Pointer */}
        <div style={{
          position: 'absolute',
          top: '-20px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 0,
          height: 0,
          borderLeft: '20px solid transparent',
          borderRight: '20px solid transparent',
          borderTop: '40px solid var(--color-primary)',
          zIndex: 10,
          filter: 'drop-shadow(0 4px 4px rgba(0,0,0,0.2))'
        }} />

        {/* The Wheel */}
        <div style={{
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          border: '8px solid white',
          boxShadow: 'var(--shadow-md)',
          overflow: 'hidden',
          position: 'relative',
          transition: 'transform 4s cubic-bezier(0.175, 0.885, 0.32, 1)',
          transform: `rotate(${rotation}deg)`
        }}>
          {REWARDS.map((reward, index) => {
            const angle = 360 / REWARDS.length;
            const skew = 90 - angle;
            return (
              <div key={index} style={{
                position: 'absolute',
                top: '0',
                right: '0',
                width: '50%',
                height: '50%',
                transformOrigin: '0% 100%',
                transform: `rotate(${index * angle}deg) skewY(-${skew}deg)`,
                backgroundColor: reward.color,
                border: '2px solid rgba(255,255,255,0.5)'
              }}>
                <div style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: `skewY(${skew}deg) rotate(${angle / 2}deg) translate(20px, -20px)`,
                  textAlign: 'center',
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '1.2rem',
                  textShadow: '1px 1px 2px rgba(0,0,0,0.5)',
                  width: '100px'
                }}>
                  {reward.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ height: '120px' }}>
        {!canSpin && !wonReward ? (
          <div>
            <h3 style={{ color: 'var(--color-text-muted)' }}>Du hast heute schon gedreht!</h3>
            <p>Komm morgen wieder für einen neuen Versuch.</p>
            <button className="btn-primary" onClick={onBack}>Zurück zum Menü</button>
          </div>
        ) : wonReward ? (
          <div style={{ animation: 'bounce 0.5s' }}>
            <h2 style={{ color: 'var(--color-primary)', fontSize: '2.5rem', margin: 0 }}>🎉 GEWONNEN! 🎉</h2>
            <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{wonReward.label}</p>
            <button className="btn-primary" onClick={onBack}>Einsammeln</button>
          </div>
        ) : (
          <div>
            <button 
              className="btn-primary" 
              style={{ fontSize: '2rem', padding: '16px 48px', animation: isSpinning ? 'none' : 'pulse 2s infinite' }}
              onClick={handleSpin}
              disabled={isSpinning}
            >
              {isSpinning ? 'Dreht...' : 'DREHEN!'}
            </button>
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes pulse {
          0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255, 107, 107, 0.7); }
          50% { transform: scale(1.05); box-shadow: 0 0 0 15px rgba(255, 107, 107, 0); }
          100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255, 107, 107, 0); }
        }
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-30px); }
          60% { transform: translateY(-15px); }
        }
      `}} />
    </div>
  );
}
