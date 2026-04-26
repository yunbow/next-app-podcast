import { create } from "zustand";

interface Episode {
  id: string;
  title: string;
  audioUrl: string;
  podcastTitle: string;
  podcastId: string;
  duration?: number;
}

interface PlayerState {
  currentEpisode: Episode | null;
  isPlaying: boolean;
  volume: number;
  playbackRate: number;
  
  setEpisode: (episode: Episode) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setVolume: (volume: number) => void;
  setPlaybackRate: (rate: number) => void;
  clearEpisode: () => void;
}

export const usePlayerStore = create<PlayerState>((set) => ({
  currentEpisode: null,
  isPlaying: false,
  volume: 1,
  playbackRate: 1,

  setEpisode: (episode) => set({ currentEpisode: episode, isPlaying: true }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setVolume: (volume) => set({ volume: Math.max(0, Math.min(1, volume)) }),
  setPlaybackRate: (rate) => set({ playbackRate: rate }),
  clearEpisode: () => set({ currentEpisode: null, isPlaying: false }),
}));
