import { useState, useEffect } from 'react';
import { supabase, generateDeck } from './supabaseClient';
import { initLudoState, LUDO_COLORS } from './ludoLogic';

export function useMultiplayer() {
  const [room, setRoom] = useState(null);
  const [channel, setChannel] = useState(null);

  // Leave room on unmount or when changing rooms
  useEffect(() => {
    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, [channel]);

  const updateRoomState = (newState) => {
    setRoom(newState);
    if (channel) {
      channel.send({
        type: 'broadcast',
        event: 'sync_state',
        payload: newState
      });
    }
  };

  const createRoom = async (roomCode, hostPlayer, settings = {}, gameType = 'memory') => {
    if (!supabase) {
      alert("Supabase ist nicht konfiguriert! Füge die Schlüssel in die .env Datei ein.");
      return null;
    }

    const newChannel = supabase.channel(`room-${roomCode}`, {
      config: { broadcast: { self: false } },
    });

    const initialState = {
      roomCode,
      status: 'waiting',
      players: [hostPlayer],
      currentPlayerIndex: 0,
      cards: [],
      flippedIndices: [],
      winner: null,
      settings,
      gameType,
      ludoState: gameType === 'ludo' ? initLudoState([hostPlayer]) : null
    };

    setRoom(initialState);

    newChannel
      .on('broadcast', { event: 'sync_state' }, ({ payload }) => {
        setRoom(payload);
      })
      .on('broadcast', { event: 'request_state' }, () => {
        // When someone joins and asks for state, the host sends it
        // We use a functional update to get the absolute latest state
        setRoom((currentState) => {
          newChannel.send({
            type: 'broadcast',
            event: 'sync_state',
            payload: currentState
          });
          return currentState;
        });
      })
      .on('broadcast', { event: 'join_request' }, ({ payload: guestPlayer }) => {
        // Host receives join request and adds player
        setRoom((currentState) => {
          if (currentState.status === 'waiting') {
            const newState = {
              ...currentState,
              status: 'playing',
              players: [...currentState.players, guestPlayer],
              cards: generateDeck() // Host generates the deck
            };
            
            if (currentState.gameType === 'ludo') {
               newState.ludoState = {
                 ...currentState.ludoState,
                 colorsAssigned: [...newState.players].map((p, i) => ({ playerId: p.id, color: LUDO_COLORS[i] }))
               };
            }
            
            newChannel.send({
              type: 'broadcast',
              event: 'sync_state',
              payload: newState
            });
            return newState;
          }
          return currentState;
        });
      })
      .subscribe();

    setChannel(newChannel);
    return initialState;
  };

  const joinRoom = async (roomCode, guestPlayer) => {
    if (!supabase) {
      alert("Supabase ist nicht konfiguriert!");
      return false;
    }

    const newChannel = supabase.channel(`room-${roomCode}`, {
      config: { broadcast: { self: false } },
    });

    newChannel
      .on('broadcast', { event: 'sync_state' }, ({ payload }) => {
        setRoom(payload);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          // Tell the host we want to join
          newChannel.send({
            type: 'broadcast',
            event: 'join_request',
            payload: guestPlayer
          });
        }
      });

    setChannel(newChannel);
    return true; // We return true immediately, but state updates when host responds
  };

  const leaveRoom = () => {
    if (channel) {
      supabase.removeChannel(channel);
      setChannel(null);
    }
    setRoom(null);
  };

  return { room, channel, createRoom, joinRoom, updateRoomState, leaveRoom };
}
