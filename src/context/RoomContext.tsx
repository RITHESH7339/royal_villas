import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import type { Room, Profile } from '../types';

interface RoomContextType {
  room: Room | null;
  members: Profile[];
  loadingRoom: boolean;
  createRoom: (name: string) => Promise<boolean>;
  joinRoom: (code: string) => Promise<boolean>;
  leaveRoom: () => Promise<boolean>;
  refreshRoom: () => Promise<void>;
}

const RoomContext = createContext<RoomContextType | undefined>(undefined);

// Helper to generate a unique room code
const generateRoomCode = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

// Default chores to seed when a room is created
const DEFAULT_CHORES = [
  { task_name: 'Wash Dishes', points: 5 },
  { task_name: 'Bring Water', points: 2 },
  { task_name: 'Bring Curry', points: 2 },
  { task_name: 'Cooking', points: 8 },
  { task_name: 'Cleaning Room', points: 5 },
  { task_name: 'Missed Cleaning', points: -5 },
  { task_name: 'Didn\'t Bring Water', points: -2 },
];

export const RoomProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const [room, setRoom] = useState<Room | null>(null);
  const [members, setMembers] = useState<Profile[]>([]);
  const [loadingRoom, setLoadingRoom] = useState(true);

  const fetchRoomDetails = useCallback(async (userId: string) => {
    try {
      // 1. Get room member entry for the user
      const { data: memberData, error: memberError } = await supabase
        .from('room_members')
        .select('room_id')
        .eq('user_id', userId);

      if (memberError) {
        console.error('Error fetching membership:', memberError);
        setRoom(null);
        setMembers([]);
        return;
      }

      if (!memberData || memberData.length === 0) {
        setRoom(null);
        setMembers([]);
        return;
      }

      // User belongs to a room. Let's take the first membership.
      const roomId = memberData[0].room_id;

      // 2. Fetch Room info
      const { data: roomData, error: roomError } = await supabase
        .from('rooms')
        .select('*')
        .eq('id', roomId)
        .single();

      if (roomError) {
        console.error('Error fetching room info:', roomError);
        setRoom(null);
        setMembers([]);
        return;
      }

      // 3. Fetch all members in this room (joining profiles)
      const { data: membersData, error: membersError } = await supabase
        .from('room_members')
        .select(`
          user_id,
          profiles:user_id (id, name, created_at)
        `)
        .eq('room_id', roomId);

      if (membersError) {
        console.error('Error fetching room members:', membersError);
      } else {
        const parsedMembers = membersData
          .map((m: any) => m.profiles)
          .filter(Boolean) as Profile[];
        setMembers(parsedMembers);
      }

      setRoom(roomData);
    } catch (err) {
      console.error('Error in fetchRoomDetails:', err);
    }
  }, []);

  const refreshRoom = useCallback(async () => {
    if (user) {
      await fetchRoomDetails(user.id);
    }
  }, [user, fetchRoomDetails]);

  useEffect(() => {
    if (user) {
      setLoadingRoom(true);
      fetchRoomDetails(user.id).finally(() => setLoadingRoom(false));
    } else {
      setRoom(null);
      setMembers([]);
      setLoadingRoom(false);
    }
  }, [user, fetchRoomDetails]);

  const createRoom = async (name: string): Promise<boolean> => {
    if (!user || !profile) return false;
    setLoadingRoom(true);
    try {
      const code = generateRoomCode();
      
      // 1. Create the room
      const { data: newRoom, error: roomError } = await supabase
        .from('rooms')
        .insert({ name, code, created_by: user.id })
        .select()
        .single();

      if (roomError) {
        showToast('Failed to create room: ' + roomError.message, 'error');
        setLoadingRoom(false);
        return false;
      }

      // 2. Join the room as creator
      const { error: memberError } = await supabase
        .from('room_members')
        .insert({ room_id: newRoom.id, user_id: user.id });

      if (memberError) {
        showToast('Failed to join created room: ' + memberError.message, 'error');
        setLoadingRoom(false);
        return false;
      }

      // 3. Seed default chores
      const choresToInsert = DEFAULT_CHORES.map((chore) => ({
        room_id: newRoom.id,
        task_name: chore.task_name,
        points: chore.points,
        created_by: user.id,
      }));

      const { error: seedError } = await supabase
        .from('tasks')
        .insert(choresToInsert);

      if (seedError) {
        console.error('Error seeding default chores:', seedError);
      }

      showToast('Room created successfully! Default chores added.', 'success');
      await fetchRoomDetails(user.id);
      setLoadingRoom(false);
      return true;
    } catch (err: any) {
      showToast('An unexpected error occurred: ' + err.message, 'error');
      setLoadingRoom(false);
      return false;
    }
  };

  const joinRoom = async (code: string): Promise<boolean> => {
    if (!user) return false;
    setLoadingRoom(true);
    try {
      const cleanCode = code.trim().toUpperCase();

      // 1. Find the room by code
      const { data: roomData, error: roomError } = await supabase
        .from('rooms')
        .select('id, name')
        .eq('code', cleanCode)
        .maybeSingle();

      if (roomError) {
        showToast('Error finding room: ' + roomError.message, 'error');
        setLoadingRoom(false);
        return false;
      }

      if (!roomData) {
        showToast('Room code not found. Please check and try again.', 'error');
        setLoadingRoom(false);
        return false;
      }

      // 2. Insert user into room_members
      const { error: joinError } = await supabase
        .from('room_members')
        .insert({ room_id: roomData.id, user_id: user.id });

      if (joinError) {
        if (joinError.code === '23505') { // unique violation
          showToast('You are already a member of this room!', 'info');
        } else {
          showToast('Failed to join room: ' + joinError.message, 'error');
        }
        setLoadingRoom(false);
        return false;
      }

      showToast(`Joined room "${roomData.name}"!`, 'success');
      await fetchRoomDetails(user.id);
      setLoadingRoom(false);
      return true;
    } catch (err: any) {
      showToast('An unexpected error occurred: ' + err.message, 'error');
      setLoadingRoom(false);
      return false;
    }
  };

  const leaveRoom = async (): Promise<boolean> => {
    if (!user || !room) return false;
    setLoadingRoom(true);
    try {
      // Delete membership
      const { error } = await supabase
        .from('room_members')
        .delete()
        .eq('room_id', room.id)
        .eq('user_id', user.id);

      if (error) {
        showToast('Failed to leave room: ' + error.message, 'error');
        setLoadingRoom(false);
        return false;
      }

      showToast(`You have left room "${room.name}".`, 'success');
      setRoom(null);
      setMembers([]);
      setLoadingRoom(false);
      return true;
    } catch (err: any) {
      showToast('An unexpected error occurred: ' + err.message, 'error');
      setLoadingRoom(false);
      return false;
    }
  };

  return (
    <RoomContext.Provider
      value={{
        room,
        members,
        loadingRoom,
        createRoom,
        joinRoom,
        leaveRoom,
        refreshRoom,
      }}
    >
      {children}
    </RoomContext.Provider>
  );
};

export const useRoom = () => {
  const context = useContext(RoomContext);
  if (!context) {
    throw new Error('useRoom must be used within a RoomProvider');
  }
  return context;
};
