"use client";

import { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Play, Pause, SkipBack, SkipForward, Volume2 } from "lucide-react";
import { useAudioPlayer } from "@/hooks/use-audio-player";
import { SleepTimer } from "./SleepTimer";
import { Equalizer } from "./Equalizer";

interface CurrentEpisode {
  title: string;
  podcastTitle: string;
}

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

export function AudioPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const equalizerRef = useRef<BiquadFilterNode[]>([]);
  const {
    isPlaying,
    currentTime,
    duration,
    playbackRate,
    play,
    pause,
    seek,
    changePlaybackRate,
  } = useAudioPlayer();

  const [volume, setVolume] = useState(1);
  const [currentEpisode] = useState<CurrentEpisode | null>(null);

  // Initialize audio context and equalizer
  useEffect(() => {
    if (!audioRef.current) return;

    const AudioCtx = window.AudioContext || (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!AudioCtx) return;
    const audioContext = new AudioCtx();
    const source = audioContext.createMediaElementSource(audioRef.current);

    // Create 10-band equalizer
    const frequencies = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
    const filters = frequencies.map((freq) => {
      const filter = audioContext.createBiquadFilter();
      filter.type = "peaking";
      filter.frequency.value = freq;
      filter.Q.value = 1;
      filter.gain.value = 0;
      return filter;
    });

    // Connect filters in series
    source.connect(filters[0]);
    for (let i = 0; i < filters.length - 1; i++) {
      filters[i].connect(filters[i + 1]);
    }
    filters[filters.length - 1].connect(audioContext.destination);

    audioContextRef.current = audioContext;
    equalizerRef.current = filters;

    return () => {
      audioContext.close();
    };
  }, []);

  const handleEqualizerChange = (_preset: string, bands: number[]) => {
    if (equalizerRef.current.length === 0) return;

    bands.forEach((gain, index) => {
      if (equalizerRef.current[index]) {
        equalizerRef.current[index].gain.value = gain;
      }
    });
  };

  const handleSleepTimerEnd = () => {
    pause();
  };

  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0] / 100;
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const skipForward = () => {
    if (audioRef.current) {
      seek(Math.min(currentTime + 15, duration));
    }
  };

  const skipBackward = () => {
    if (audioRef.current) {
      seek(Math.max(currentTime - 15, 0));
    }
  };

  if (!currentEpisode) {
    return null;
  }

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);

    if (h > 0) {
      return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    }
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-background border-t shadow-lg z-50">
      <audio ref={audioRef} />

      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center gap-4">
          {/* Episode Info */}
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold truncate">{currentEpisode?.title || "エピソードタイトル"}</h4>
            <p className="text-sm text-muted-foreground truncate">
              {currentEpisode?.podcastTitle || "ポッドキャスト名"}
            </p>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <Button size="icon" variant="ghost" onClick={skipBackward}>
              <SkipBack className="h-4 w-4" />
            </Button>

            <Button size="icon" onClick={isPlaying ? pause : play}>
              {isPlaying ? (
                <Pause className="h-5 w-5" />
              ) : (
                <Play className="h-5 w-5" />
              )}
            </Button>

            <Button size="icon" variant="ghost" onClick={skipForward}>
              <SkipForward className="h-4 w-4" />
            </Button>
          </div>

          {/* Progress */}
          <div className="flex-1 flex items-center gap-2">
            <span className="text-sm text-muted-foreground w-12 text-right">
              {formatTime(currentTime)}
            </span>
            <Slider
              value={[currentTime]}
              max={duration}
              step={1}
              onValueChange={([value]) => seek(value)}
              className="flex-1"
            />
            <span className="text-sm text-muted-foreground w-12">
              {formatTime(duration)}
            </span>
          </div>

          {/* Volume & Speed & Features */}
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                const rates = [1, 1.25, 1.5, 1.75, 2];
                const currentIndex = rates.indexOf(playbackRate);
                const nextIndex = (currentIndex + 1) % rates.length;
                changePlaybackRate(rates[nextIndex]);
              }}
            >
              {playbackRate}x
            </Button>

            <SleepTimer onTimerEnd={handleSleepTimerEnd} />
            <Equalizer onEqualizerChange={handleEqualizerChange} />

            <div className="flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-muted-foreground" />
              <Slider
                value={[volume * 100]}
                max={100}
                step={1}
                onValueChange={handleVolumeChange}
                className="w-24"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
