import React, { useState, useEffect } from 'react';
import ProfileSelect from './components/ProfileSelect';
import Home from './components/Home';
import Lobby from './components/Lobby';
import MemoryGame from './components/MemoryGame';
import DrawingGame from './components/DrawingGame';
import SpinWheel from './components/SpinWheel';
import Shop from './components/Shop';
import Leaderboard from './components/Leaderboard';
import LudoGame from './components/LudoGame';
import MyRoom from './components/MyRoom';
import { useMultiplayer } from './lib/useMultiplayer';
import { updateProfile } from './lib/supabaseClient';
import { usePresence } from './lib/usePresence';
import { checkAchievement } from './lib/achievements';
import confetti from 'canvas-confetti';
import { playWin } from './lib/sounds';
import './App.css';

function App() {
  const [view, setView] = useState('profile'); // profile, home, lobby, memory, drawing, wheel, shop, leaderboard
  const [myProfile, setMyProfile] = useState(null);
  const [myRoomCode, setMyRoomCode] = useState(null);
  
  const { room, channel, createRoom, joinRoom, updateRoomState, leaveRoom } = useMultiplayer();

  const [selectedGame, setSelectedGame] = useState(null);
  const [inviteToProcess, setInviteToProcess] = useState(null);
  const [viewProfile, setViewProfile] = useState(null);

  const handleInviteReceived = React.useCallback((invite) => {
    if (window.confirm(`✉️ EINLADUNG!\n\n${invite.fromUser} lädt dich zu einem Spiel ein!\nMöchtest du beitreten?`)) {
       setInviteToProcess(invite);
    }
  }, []);

  const { onlineUsers, sendInvite } = usePresence(myProfile, handleInviteReceived);

  useEffect(() => {
    if (inviteToProcess && myProfile) {
       setSelectedGame(inviteToProcess.gameType);
       joinRoom(inviteToProcess.roomCode, myProfile).then(() => {
          setView('lobby');
       });
       setInviteToProcess(null);
    }
  }, [inviteToProcess, myProfile, joinRoom]);

  const handleProfileSelect = async (profile) => {
    const todayDate = new Date().toISOString().split('T')[0];
    let updatedProfile = { ...profile };

    if (updatedProfile.last_login_date !== todayDate) {
      playWin();
      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
      alert(`Willkommen zurück, ${updatedProfile.name}!\n\nHier sind +5 Sterne für deinen heutigen Besuch! 🌟`);
      updatedProfile.stars += 5;
      updatedProfile.last_login_date = todayDate;
      const synced = await updateProfile(profile.id, { stars: updatedProfile.stars, last_login_date: todayDate });
      if (synced) updatedProfile = synced;
    }

    setMyProfile(updatedProfile);
    setView('home');
  };

  const handlePlayGame = (gameType) => {
    if (['wheel', 'shop', 'room', 'leaderboard'].includes(gameType)) {
      setView(gameType);
      return;
    }
    setSelectedGame(gameType);
    setView('lobby');
  };

  const handleRoomReady = React.useCallback((code) => {
    setMyRoomCode(code);
    setView(selectedGame);
  }, [selectedGame]);

  const handleGoHome = async () => {
    const newStars = myProfile.stars + 10;
    const synced = await updateProfile(myProfile.id, { stars: newStars });
    if (synced) setMyProfile(synced);
    setMyRoomCode(null);
    leaveRoom();
    setView('home');
  };

  const handleClaimReward = async (reward, todayDate) => {
    let updatedStars = myProfile.stars;
    let updatedAvatar = myProfile.avatar;
    let newInventory = myProfile.inventory || [myProfile.avatar];

    if (reward.type === 'stars') {
      updatedStars += reward.value;
    } else if (reward.type === 'avatar') {
      updatedAvatar = reward.value;
      if (!newInventory.includes(reward.value)) {
        newInventory.push(reward.value);
      }
    }

    const updates = { 
      last_spin_date: todayDate, 
      stars: updatedStars, 
      avatar: updatedAvatar,
      inventory: newInventory 
    };

    const synced = await updateProfile(myProfile.id, updates);
    if (synced) {
      setMyProfile(synced);
    }
  };

  const handleShopUpdate = React.useCallback((updatedProfile) => {
    setMyProfile(updatedProfile);
  }, []);

  if (view === 'profile') return <ProfileSelect onSelectProfile={handleProfileSelect} />;
  if (view === 'home') return <Home profile={myProfile} onChangeProfile={() => setView('profile')} onPlayGame={handlePlayGame} />;
  if (view === 'wheel') return <SpinWheel profile={myProfile} onClaimReward={handleClaimReward} onBack={() => setView('home')} />;
  if (view === 'shop') return <Shop profile={myProfile} onUpdateProfile={handleShopUpdate} onBack={() => setView('home')} />;
  if (view === 'leaderboard') return <Leaderboard onBack={() => setView('home')} onVisitRoom={(p) => { setViewProfile(p); setView('room'); }} />;
  if (view === 'room') return <MyRoom profile={myProfile} viewProfile={viewProfile} isOwner={!viewProfile || viewProfile.id === myProfile.id} onUpdateProfile={handleShopUpdate} onBack={() => { setView('home'); setViewProfile(null); }} />;
  if (view === 'lobby') return <Lobby profile={myProfile} createRoom={createRoom} joinRoom={joinRoom} onBack={() => setView('home')} onRoomReady={handleRoomReady} room={room} selectedGame={selectedGame} onlineUsers={onlineUsers} sendInvite={sendInvite} />;
  if (view === 'memory') return <MemoryGame room={room} updateRoomState={updateRoomState} myProfile={myProfile} onGoHome={handleGoHome} onUpdateProfile={handleShopUpdate} />;
  if (view === 'drawing') return <DrawingGame room={room} channel={channel} updateRoomState={updateRoomState} myProfile={myProfile} onGoHome={handleGoHome} onUpdateProfile={handleShopUpdate} />;
  if (view === 'ludo') return <LudoGame room={room} updateRoomState={updateRoomState} myProfile={myProfile} onGoHome={handleGoHome} onUpdateProfile={handleShopUpdate} />;

  return null;
}

export default App;
