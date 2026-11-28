import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createId } from '@/domain/id';
import { moveItem } from '@/domain/cards';
import { seedGestures, seedRules } from '@/domain/seed';
import type { Gesture, Rule } from '@/domain/types';

import { persistOptions } from './persist';

interface RulesData {
  rules: Rule[];
  gestures: Gesture[];
}

interface RulesState extends RulesData {
  addRule: (title: string, body: string) => string;
  updateRule: (id: string, patch: Partial<Omit<Rule, 'id'>>) => void;
  deleteRule: (id: string) => void;
  moveRule: (from: number, to: number) => void;
  addGesture: (gesture: Omit<Gesture, 'id' | 'order'>) => string;
  updateGesture: (id: string, patch: Partial<Omit<Gesture, 'id'>>) => void;
  deleteGesture: (id: string) => Gesture | null;
  addGestureImage: (id: string, uri: string) => void;
  removeGestureImage: (id: string, uri: string) => void;
  replaceAll: (data: RulesData) => void;
  reset: () => void;
}

const reindex = <T extends { order: number }>(items: T[]) => items.map((item, order) => ({ ...item, order }));

export const useRulesStore = create<RulesState>()(
  persist(
    (set, get) => ({
      rules: seedRules,
      gestures: seedGestures,
      addRule: (title, body) => {
        const id = createId();
        set((s) => ({ rules: [...s.rules, { id, title, body, order: s.rules.length }] }));
        return id;
      },
      updateRule: (id, patch) => set((s) => ({ rules: s.rules.map((r) => (r.id === id ? { ...r, ...patch } : r)) })),
      deleteRule: (id) => set((s) => ({ rules: reindex(s.rules.filter((r) => r.id !== id)) })),
      moveRule: (from, to) => set((s) => ({ rules: reindex(moveItem(s.rules, from, to)) })),
      addGesture: (gesture) => {
        const id = createId();
        set((s) => ({ gestures: [...s.gestures, { ...gesture, id, order: s.gestures.length }] }));
        return id;
      },
      updateGesture: (id, patch) =>
        set((s) => ({ gestures: s.gestures.map((g) => (g.id === id ? { ...g, ...patch } : g)) })),
      deleteGesture: (id) => {
        const gesture = get().gestures.find((g) => g.id === id) ?? null;
        set((s) => ({ gestures: reindex(s.gestures.filter((g) => g.id !== id)) }));
        return gesture;
      },
      addGestureImage: (id, uri) =>
        set((s) => ({ gestures: s.gestures.map((g) => (g.id === id ? { ...g, images: [...g.images, uri] } : g)) })),
      removeGestureImage: (id, uri) =>
        set((s) => ({
          gestures: s.gestures.map((g) => (g.id === id ? { ...g, images: g.images.filter((u) => u !== uri) } : g)),
        })),
      replaceAll: (data) => set({ rules: data.rules, gestures: data.gestures }),
      reset: () => set({ rules: seedRules, gestures: seedGestures }),
    }),
    persistOptions<RulesState, RulesData>('rules', (s) => ({ rules: s.rules, gestures: s.gestures })),
  ),
);
