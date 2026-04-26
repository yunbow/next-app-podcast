"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  recordPlayProgress,
  recordChapterJump,
  getLatestPosition,
} from "@/features/podcast/server/play-history-actions";

interface UseAudioPlayerOptions {
  /** 現在のエピソード ID。未指定時は履歴記録・resume 共に無効 */
  episodeId?: string;
  /** 定期保存の間隔（秒）。既定 10 秒 */
  progressSaveIntervalSec?: number;
  /**
   * 「ジャンプ」と判定するシーク距離の閾値（秒）。
   * skip 15 秒ボタン等の小さな seek は jump として記録しない。
   * 既定 30 秒
   */
  jumpThresholdSec?: number;
  /** マウント時に最新位置から resume するか。既定 true */
  autoResume?: boolean;
}

export function useAudioPlayer(options: UseAudioPlayerOptions = {}) {
  const {
    episodeId,
    progressSaveIntervalSec = 10,
    jumpThresholdSec = 30,
    autoResume = true,
  } = options;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);

  // 定期保存のためのトラッカ
  const lastSavedAtRef = useRef<number>(0); // 最後に保存したときの currentTime (秒)
  const lastKnownTimeRef = useRef<number>(0); // 直前の timeupdate 時の currentTime（ジャンプ検出用）
  const episodeIdRef = useRef<string | undefined>(episodeId);

  useEffect(() => {
    episodeIdRef.current = episodeId;
    lastSavedAtRef.current = 0;
    lastKnownTimeRef.current = 0;
  }, [episodeId]);

  // 元の timeupdate / loadedmetadata / ended ハンドラ
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => {
      const now = audio.currentTime;
      setCurrentTime(now);

      // 定期保存: 前回保存位置から progressSaveIntervalSec 以上進んだら保存
      if (
        episodeIdRef.current &&
        !audio.paused &&
        Math.abs(now - lastSavedAtRef.current) >= progressSaveIntervalSec
      ) {
        lastSavedAtRef.current = now;
        void recordPlayProgress({
          episodeId: episodeIdRef.current,
          position: now,
          playbackRate: audio.playbackRate,
          volume: audio.volume,
        });
      }

      lastKnownTimeRef.current = now;
    };

    const updateDuration = () => setDuration(audio.duration);

    const handleEnded = () => {
      setIsPlaying(false);
      if (episodeIdRef.current) {
        void recordPlayProgress({
          episodeId: episodeIdRef.current,
          position: audio.duration || audio.currentTime,
          playbackRate: audio.playbackRate,
          volume: audio.volume,
          completed: true,
        });
      }
    };

    // seeked: ユーザー/APIによるシーク完了。小さなスキップは jump としない
    const handleSeeked = () => {
      const now = audio.currentTime;
      const prev = lastKnownTimeRef.current;
      const delta = Math.abs(now - prev);
      if (
        episodeIdRef.current &&
        delta >= jumpThresholdSec
      ) {
        void recordChapterJump({
          episodeId: episodeIdRef.current,
          fromPosition: prev,
          toPosition: now,
          playbackRate: audio.playbackRate,
        });
      }
      // ジャンプとして扱わない場合も、保存基準は更新
      lastSavedAtRef.current = now;
      lastKnownTimeRef.current = now;
    };

    const handleError = () => {
      setIsPlaying(false);
    };

    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("loadedmetadata", updateDuration);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("seeked", handleSeeked);
    audio.addEventListener("error", handleError);

    return () => {
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("loadedmetadata", updateDuration);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("seeked", handleSeeked);
      audio.removeEventListener("error", handleError);
    };
  }, [progressSaveIntervalSec, jumpThresholdSec]);

  // auto resume: episodeId が変わったら最新位置を取得してシーク
  useEffect(() => {
    if (!episodeId || !autoResume) return;
    let cancelled = false;
    (async () => {
      const result = await getLatestPosition(episodeId);
      if (cancelled) return;
      if (result.success && result.data && audioRef.current) {
        const { position, completed } = result.data;
        // 完了済みは先頭から、未完了は続きから
        if (!completed && position > 0) {
          audioRef.current.currentTime = position;
          setCurrentTime(position);
          lastSavedAtRef.current = position;
          lastKnownTimeRef.current = position;
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [episodeId, autoResume]);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const result = audio.play();
    setIsPlaying(true);
    // play() returns a Promise that may reject (autoplay policy, src errors, etc.)
    if (result && typeof result.catch === "function") {
      result.catch((err) => {
        console.warn("Audio play() rejected:", err);
        setIsPlaying(false);
      });
    }
  }, []);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    setIsPlaying(false);
    // 一時停止時に現位置を必ず記録
    const audio = audioRef.current;
    if (audio && episodeIdRef.current) {
      void recordPlayProgress({
        episodeId: episodeIdRef.current,
        position: audio.currentTime,
        playbackRate: audio.playbackRate,
        volume: audio.volume,
      });
      lastSavedAtRef.current = audio.currentTime;
    }
  }, []);

  const seek = useCallback((time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  const changePlaybackRate = useCallback((rate: number) => {
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
      setPlaybackRate(rate);
    }
  }, []);

  const load = useCallback((url: string) => {
    if (audioRef.current) {
      audioRef.current.src = url;
      audioRef.current.load();
    }
  }, []);

  return {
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
  };
}
