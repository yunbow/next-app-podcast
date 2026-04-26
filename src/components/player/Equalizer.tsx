"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings2 } from "lucide-react";

interface EqualizerProps {
  onEqualizerChange: (preset: string, bands: number[]) => void;
}

const PRESETS = {
  flat: { label: "フラット", bands: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  vocal: { label: "ボーカル強調", bands: [-2, -1, 0, 1, 3, 3, 2, 1, 0, -1] },
  bass: { label: "低音ブースト", bands: [6, 5, 4, 2, 0, -1, -2, -2, -2, -2] },
  treble: { label: "高音ブースト", bands: [-2, -2, -2, -1, 0, 2, 4, 5, 6, 6] },
  podcast: { label: "ポッドキャスト", bands: [2, 3, 3, 2, 1, 0, -1, -1, -1, -1] },
  classical: { label: "クラシック", bands: [4, 3, 2, 0, -1, -1, 0, 2, 3, 4] },
  rock: { label: "ロック", bands: [5, 4, 3, 1, -1, -2, -1, 1, 3, 4] },
  jazz: { label: "ジャズ", bands: [3, 2, 1, 0, -1, -1, 0, 1, 2, 3] },
};

const FREQUENCY_LABELS = ["32", "64", "125", "250", "500", "1k", "2k", "4k", "8k", "16k"];

export function Equalizer({ onEqualizerChange }: EqualizerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [preset, setPreset] = useState<keyof typeof PRESETS>("flat");
  const [bands, setBands] = useState<number[]>(PRESETS.flat.bands);

  const handlePresetChange = (newPreset: keyof typeof PRESETS) => {
    setPreset(newPreset);
    const newBands = PRESETS[newPreset].bands;
    setBands(newBands);
    onEqualizerChange(newPreset, newBands);
  };

  const handleBandChange = (index: number, value: number[]) => {
    const newBands = [...bands];
    newBands[index] = value[0];
    setBands(newBands);
    setPreset("flat"); // Custom setting
    onEqualizerChange("custom", newBands);
  };

  const resetToFlat = () => {
    handlePresetChange("flat");
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="ghost">
          <Settings2 className="h-4 w-4" />
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>イコライザー</DialogTitle>
          <DialogDescription>
            音質を調整して、最適なリスニング体験を実現します
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Preset Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">プリセット</label>
            <div className="flex gap-2">
              <Select
                value={preset}
                onValueChange={(value) => handlePresetChange(value as keyof typeof PRESETS)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(PRESETS).map(([key, { label }]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={resetToFlat}>
                リセット
              </Button>
            </div>
          </div>

          {/* Equalizer Bands */}
          <div className="space-y-4">
            <label className="text-sm font-medium">周波数帯域 (Hz)</label>
            <div className="grid grid-cols-10 gap-3">
              {bands.map((value, index) => (
                <div key={index} className="flex flex-col items-center gap-2">
                  <div className="h-32 flex items-end">
                    <Slider
                      value={[value]}
                      min={-12}
                      max={12}
                      step={1}
                      orientation="vertical"
                      onValueChange={(newValue) => handleBandChange(index, newValue)}
                      className="h-full"
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {FREQUENCY_LABELS[index]}
                  </span>
                  <span className="text-xs font-mono">
                    {value > 0 ? "+" : ""}
                    {value}dB
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Info */}
          <div className="text-xs text-muted-foreground bg-muted p-3 rounded">
            <p>
              💡 ヒント: 低音を強調するには左側のスライダーを上げ、高音を強調するには右側のスライダーを上げます。
              ボーカルを強調するには中央付近のスライダーを調整してください。
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
