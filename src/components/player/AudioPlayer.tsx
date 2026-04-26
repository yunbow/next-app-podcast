"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Play, Pause, SkipBack, SkipForward, Volume2, X, Bookmark } from "lucide-react";
import { toast } from "sonner";
import { useAudioPlayer } from "@/hooks/use-audio-player";
import { usePlayerStore } from "@/lib/stores/player-store";
import { createBookmark } from "@/features/podcast/server/bookmark-actions";
import { SleepTimer } from "./SleepTimer";
import { Equalizer } from "./Equalizer";

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

type AudioGraph = {
  context: AudioContext;
  source: MediaElementAudioSourceNode;
  filters: BiquadFilterNode[];
};

// Browsers permanently bind an HTMLMediaElement to its first MediaElementSource,
// so reuse a cached graph per element to survive React Strict Mode double-invoke.
const audioGraphCache = new WeakMap<HTMLMediaElement, AudioGraph>();

export function AudioPlayer() {
  const currentEpisode = usePlayerStore((s) => s.currentEpisode);
  const clearEpisode = usePlayerStore((s) => s.clearEpisode);

  const startPosition = currentEpisode?.startPosition;
  const useExplicitPosition = startPosition !== undefined && startPosition > 0;

  const {
    audioRef,
    isPlaying,
    currentTime,
    duration,
    playbackRate,
    play,
    pause,
    seek,
    changePlaybackRate,
    load,
  } = useAudioPlayer({
    episodeId: currentEpisode?.id,
    autoResume: !useExplicitPosition,
  });

  const [volume, setVolume] = useState(1);
  const [isBookmarking, setIsBookmarking] = useState(false);

  // Lazily build the Web Audio graph so cross-origin audio without explicit CORS
  // headers can still play directly through the <audio> element. createMediaElementSource
  // taints the source and would otherwise cause NotSupportedError on play().
  const ensureAudioGraph = useCallback((): AudioGraph | null => {
    const el = audioRef.current;
    if (!el) return null;
    const cached = audioGraphCache.get(el);
    if (cached) return cached;

    const AudioCtx =
      window.AudioContext || (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!AudioCtx) return null;

    try {
      const audioContext = new AudioCtx();
      const source = audioContext.createMediaElementSource(el);

      const frequencies = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
      const filters = frequencies.map((freq) => {
        const filter = audioContext.createBiquadFilter();
        filter.type = "peaking";
        filter.frequency.value = freq;
        filter.Q.value = 1;
        filter.gain.value = 0;
        return filter;
      });

      source.connect(filters[0]);
      for (let i = 0; i < filters.length - 1; i++) {
        filters[i].connect(filters[i + 1]);
      }
      filters[filters.length - 1].connect(audioContext.destination);

      const graph = { context: audioContext, source, filters };
      audioGraphCache.set(el, graph);
      return graph;
    } catch (err) {
      console.warn("Failed to set up Web Audio graph:", err);
      return null;
    }
  }, [audioRef]);

  // Surface load/decode errors to the user instead of bubbling unhandled rejections.
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    const handleError = () => {
      const code = el.error?.code;
      let message = "音声の再生に失敗しました";
      if (code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED) {
        message = "音声を読み込めませんでした (URLが無効か対応していない形式です)";
      } else if (code === MediaError.MEDIA_ERR_NETWORK) {
        message = "ネットワークエラーで音声を読み込めませんでした";
      } else if (code === MediaError.MEDIA_ERR_DECODE) {
        message = "音声データのデコードに失敗しました";
      }
      toast.error(message);
    };

    el.addEventListener("error", handleError);
    return () => el.removeEventListener("error", handleError);
  }, [audioRef]);

  // Load and play when the selected episode changes
  useEffect(() => {
    if (!currentEpisode) return;
    load(currentEpisode.audioUrl);
    play();

    // If an explicit start position was supplied (e.g. from a bookmark),
    // seek to it once metadata is available — auto-resume is disabled in this case.
    const pos = currentEpisode.startPosition;
    const audio = audioRef.current;
    if (pos !== undefined && pos > 0 && audio) {
      const onLoaded = () => seek(pos);
      audio.addEventListener("loadedmetadata", onLoaded, { once: true });
      return () => audio.removeEventListener("loadedmetadata", onLoaded);
    }
  }, [currentEpisode, load, play, seek, audioRef]);

  const handleEqualizerChange = (_preset: string, bands: number[]) => {
    const graph = ensureAudioGraph();
    if (!graph) return;
    graph.context.resume().catch(() => {});
    bands.forEach((gain, index) => {
      if (graph.filters[index]) {
        graph.filters[index].gain.value = gain;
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

  const handleBookmark = async () => {
    if (!currentEpisode) return;
    setIsBookmarking(true);
    const result = await createBookmark({
      episodeId: currentEpisode.id,
      position: Math.floor(currentTime),
    });
    setIsBookmarking(false);
    if (result.success) {
      toast.success(`ブックマークしました (${formatTime(currentTime)})`);
    } else {
      toast.error(result.error);
    }
  };

  const skipForward = () => {
    seek(Math.min(currentTime + 15, duration || currentTime + 15));
  };

  const skipBackward = () => {
    seek(Math.max(currentTime - 15, 0));
  };

  const formatTime = (seconds: number) => {
    if (!Number.isFinite(seconds)) return "0:00";
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    }
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <>
      <audio ref={audioRef} preload="metadata" />
      {currentEpisode && (
        <div className="fixed bottom-0 left-0 right-0 bg-background border-t shadow-lg z-50">
          <div className="container mx-auto px-4 py-3">
            <div className="flex flex-wrap items-center gap-3 md:gap-4">
              {/* Episode Info */}
              <div className="min-w-0 flex-1 md:max-w-[28%]">
                <h4 className="font-semibold truncate text-sm">{currentEpisode.title}</h4>
                <p className="text-xs text-muted-foreground truncate">
                  {currentEpisode.podcastTitle}
                </p>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-1">
                <Button size="icon" variant="ghost" onClick={skipBackward} aria-label="15秒戻る">
                  <SkipBack className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  onClick={isPlaying ? pause : play}
                  aria-label={isPlaying ? "一時停止" : "再生"}
                >
                  {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                </Button>
                <Button size="icon" variant="ghost" onClick={skipForward} aria-label="15秒進む">
                  <SkipForward className="h-4 w-4" />
                </Button>
              </div>

              {/* Progress */}
              <div className="order-last w-full flex items-center gap-2 md:order-none md:flex-1">
                <span className="text-xs text-muted-foreground w-12 text-right">
                  {formatTime(currentTime)}
                </span>
                <Slider
                  value={[currentTime]}
                  max={duration || 0}
                  step={1}
                  onValueChange={([value]) => seek(value)}
                  className="flex-1"
                  aria-label="再生位置"
                />
                <span className="text-xs text-muted-foreground w-12">
                  {formatTime(duration)}
                </span>
              </div>

              {/* Volume & Speed & Features */}
              <div className="flex items-center gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    const rates = [1, 1.25, 1.5, 1.75, 2];
                    const currentIndex = rates.indexOf(playbackRate);
                    const nextIndex = (currentIndex + 1) % rates.length;
                    changePlaybackRate(rates[nextIndex]);
                  }}
                  aria-label="再生速度"
                >
                  {playbackRate}x
                </Button>

                <Button
                  size="icon"
                  variant="ghost"
                  onClick={handleBookmark}
                  disabled={isBookmarking}
                  aria-label="現在位置をブックマーク"
                >
                  <Bookmark className="h-4 w-4" />
                </Button>

                <SleepTimer onTimerEnd={handleSleepTimerEnd} />
                <Equalizer onEqualizerChange={handleEqualizerChange} />

                <div className="hidden lg:flex items-center gap-2 ml-1">
                  <Volume2 className="h-4 w-4 text-muted-foreground" />
                  <Slider
                    value={[volume * 100]}
                    max={100}
                    step={1}
                    onValueChange={handleVolumeChange}
                    className="w-20"
                    aria-label="音量"
                  />
                </div>

                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => {
                    pause();
                    clearEpisode();
                  }}
                  aria-label="プレイヤーを閉じる"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
