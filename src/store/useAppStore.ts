import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase } from '../lib/supabase';
import type { Member } from '../types';

interface AppState {
  theme: 'light' | 'dark';
  setTheme: (t: 'light' | 'dark') => void;
  areas: string[];
  members: Member[];
  loading: boolean;
  
  fetchMembers: () => Promise<void>;
  addMember: (member: Omit<Member, 'id' | 'evaluado' | 'asist' | 'entr' | 'aportes' | 'qual' | 'fortalezas' | 'plan'>) => Promise<void>;
  updateMember: (id: string, updates: Partial<Member>) => Promise<void>;
  removeMember: (id: string) => Promise<void>;
  
  addArea: (area: string) => void;
  editArea: (oldName: string, newName: string) => Promise<void>;
  removeArea: (area: string) => Promise<void>;
}

// Utility mapper to bridge our frontend objects with Supabase column definitions
const mapDBToMember = (row: any): Member => ({
  id: row.id,
  name: row.name,
  email: row.email,
  area: row.area,
  role: row.role,
  asist: row.asist,
  entr: row.entr,
  aportes: row.aportes,
  evaluado: row.evaluado,
  fortalezas: row.fortalezas || [],
  debilidades: row.debilidades || [],
  qual: row.notascriterios || { lider: {}, pares: {}, auto: {} },
  plan: '', 
});

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      theme: 'light',
      setTheme: (theme) => set({ theme }),
      areas: [],
      members: [],
      loading: false,

      fetchMembers: async () => {
        set({ loading: true });
        const { data, error } = await supabase.from('members').select('*');
        if (!error && data) {
          const members = data.map(mapDBToMember);
          const uniqueAreas = [...new Set(members.map(m => m.area))].filter(Boolean);
          set({ members, areas: uniqueAreas });
        } else {
          console.error("Error fetching members:", error);
        }
        set({ loading: false });
      },

      addArea: (area) => set((state) => {
        if (state.areas.includes(area)) return state;
        return { areas: [...state.areas, area] };
      }),
      
      editArea: async (oldName, newName) => {
         const { error } = await supabase.from('members').update({ area: newName }).eq('area', oldName);
         if (!error) {
           await get().fetchMembers();
         }
      },
      
      removeArea: async (area) => {
         // Soft fallback: setting members to "Sin Asignar" logically removes the area group.
         const { error } = await supabase.from('members').update({ area: 'Sin Asignar' }).eq('area', area);
         if (!error) {
           await get().fetchMembers();
           set((state) => ({ areas: state.areas.filter(a => a !== area) }));
         }
      },

      addMember: async (memberData) => {
        const newRecord = {
           name: memberData.name,
           email: memberData.email,
           area: memberData.area,
           role: memberData.role,
           notascriterios: { lider: {}, pares: {}, auto: {} }
        };
        const { data, error } = await supabase.from('members').insert([newRecord]).select();
        
        if (!error && data) {
           set((state) => {
             const newM = mapDBToMember(data[0]);
             return { members: [...state.members, newM] };
           });
           get().addArea(memberData.area);
        } else {
           console.error("Error adding member:", error);
        }
      },

      updateMember: async (id, updates) => {
        // Optimistic UI update could go here, but await the network first to guarantee exact alignment.
        const payload: any = { ...updates };
        
        if (updates.qual) {
           payload.notascriterios = updates.qual;
           delete payload.qual;
        }
        delete payload.id;
        delete payload.plan; 
        delete payload.periodo; // this column does not exist in the basic schema

        const { error } = await supabase.from('members').update(payload).eq('id', id);
        if (!error) {
          set((state) => ({
            members: state.members.map((m) => (m.id === id ? { ...m, ...updates } : m))
          }));
        } else {
          console.error("Error updating member:", error);
        }
      },

      removeMember: async (id) => {
         const { error } = await supabase.from('members').delete().eq('id', id);
         if (!error) {
           set((state) => ({
             members: state.members.filter((m) => m.id !== id)
           }));
         } else {
           console.error("Error removing member:", error);
         }
      },
    }),
    {
      name: 'hi360_store_v4_supabase',
      partialize: (state) => ({ theme: state.theme }), // Ensure we only save the aesthetic theme to localStorage
    }
  )
);
