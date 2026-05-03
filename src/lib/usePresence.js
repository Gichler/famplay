import { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';

export function usePresence(myProfile, onInviteReceived) {
  const [onlineUsers, setOnlineUsers] = useState({});
  const [globalChannel, setGlobalChannel] = useState(null);

  useEffect(() => {
    if (!myProfile || !supabase) return;

    const channel = supabase.channel('global_lobby', {
      config: {
        presence: {
          key: myProfile.id,
        },
      },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        setOnlineUsers(state);
      })
      .on('broadcast', { event: 'game_invite' }, ({ payload }) => {
        if (payload.targetUserId === myProfile.id) {
          onInviteReceived(payload);
        }
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            id: myProfile.id,
            name: myProfile.name,
            avatar: myProfile.avatar,
            onlineAt: new Date().toISOString()
          });
        }
      });

    setGlobalChannel(channel);

    return () => {
      supabase.removeChannel(channel);
    };
  }, [myProfile, onInviteReceived]);

  const sendInvite = (targetUserId, gameType, roomCode) => {
    if (globalChannel) {
      globalChannel.send({
        type: 'broadcast',
        event: 'game_invite',
        payload: {
          targetUserId,
          fromUser: myProfile.name,
          gameType,
          roomCode
        }
      });
    }
  };

  return { onlineUsers, sendInvite };
}
