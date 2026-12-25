"use client";

import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Mic,
  Play,
  Download,
  Copy,
  Check,
  Sparkles,
  Info,
  AudioLines,
  Pause,
} from "lucide-react";
import axios from "axios";
import { useCredits } from "@/providers/credits-provider";

const VOICES = [
  {
    id: "alloy",
    name: "Alloy",
    description: "Neutral, balanced modern voice",
    color: "from-purple-500/10 to-indigo-500/10 border-purple-500/20",
    text: "text-purple-300",
    emoji: "🔊",
  },
  {
    id: "echo",
    name: "Echo",
    description: "Warm, deep conversational voice",
    color: "from-blue-500/10 to-cyan-500/10 border-blue-500/20",
    text: "text-blue-300",
    emoji: "🎙️",
  },
  {
    id: "fable",
    name: "Fable",
    description: "Expressive British storyteller",
    color: "from-amber-500/10 to-orange-500/10 border-amber-500/20",
    text: "text-amber-300",
    emoji: "📖",
  },
  {
    id: "onyx",
    name: "Onyx",
    description: "Deep, confident narrator",
    color: "from-slate-500/10 to-zinc-500/10 border-slate-500/20",
    text: "text-slate-300",
    emoji: "🗿",
  },
  {
    id: "nova",
    name: "Nova",
    description: "Bright, friendly female voice",
    color: "from-pink-500/10 to-rose-500/10 border-pink-500/20",
    text: "text-pink-300",
    emoji: "✨",
  },
  {
    id: "shimmer",
    name: "Shimmer",
    description: "Warm, upbeat engaging voice",
    color: "from-teal-500/10 to-emerald-500/10 border-teal-500/20",
    text: "text-teal-300",
    emoji: "💫",
  },
];

export default function VoiceGeneratorPage() {
  const [prompt, setPrompt] = useState("");
  const [voice, setVoice] = useState("alloy");
  const [speed, setSpeed] = useState(1);
  const [model, setModel] = useState("tts-1");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    audioUrl: string;
    prompt: string;
    voice: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const { fetchCredits } = useCredits();
  const audioRef = useRef<HTMLAudioElement>(null);

  const creditCost = model === "tts-1-hd" ? 4 : 2;

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) {
      setError("Please enter the text you want converted to speech.");
      return;
    }

    setError("");
    setIsGenerating(true);

    try {
      const response = await axios.post('/api/generate/voice', {
        prompt: prompt.trim(),
        voice,
        speed,
        model
      });

      setResult({
        audioUrl: response.data.audioUrl,
        prompt: response.data.prompt,
        voice: response.data.voice,
      });
      await fetchCredits();
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || "An error occurred while generating the voice.");
    } finally {
      setIsGenerating(false);
    }
  }, [prompt, voice, speed, model, fetchCredits]);

  const handleDownload = () => {
    if (!result) return;
    const link = document.createElement('a');
    link.href = result.audioUrl;
    link.download = `aksion-voice-${Date.now()}.mp3`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
  };

  const copyPrompt = () => {
    if (result) {
      navigator.clipboard.writeText(result.prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-brand-purple-500/10 border border-brand-purple-500/20 rounded-xl">
          <Mic className="w-6 h-6 text-brand-purple-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">AI Voice Generator</h2>
          <p className="text-sm text-muted-foreground">
            Convert text into natural-sounding AI speech in seconds.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Controls Column */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="glass-card">
            <CardContent className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold tracking-wide text-white/90">
                  Text to Speak
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Welcome to AKSION AI Studio. Type anything you want to hear spoken aloud..."
                  className="w-full h-36 rounded-lg border border-input bg-background/50 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple-500 focus-visible:ring-offset-2 resize-none"
                />
                <p className="text-[10px] text-muted-foreground text-right">
                  {prompt.length} characters
                </p>
              </div>

              {/* Voice Selector */}
              <div className="space-y-2">
                <label className="text-sm font-semibold tracking-wide text-white/90">
                  Choose Voice
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {VOICES.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setVoice(v.id)}
                      className={`py-2.5 px-3 text-[11px] rounded-lg border font-medium transition-all flex flex-col items-start gap-0.5 ${
                        voice === v.id
                          ? `bg-gradient-to-br ${v.color} text-white border-white/30`
                          : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10"
                      }`}
                    >
                      <span className="flex items-center gap-1.5 font-semibold">
                        <span>{v.emoji}</span>
                        {v.name}
                      </span>
                      <span className="text-[9px] opacity-70 leading-tight">
                        {v.description}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Speed Control */}
              <div className="space-y-2">
                <label className="text-sm font-semibold tracking-wide text-white/90">
                  Playback Speed
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[0.5, 0.75, 1, 1.25].map((s) => (
                    <button
                      key={s}
                      onClick={() => setSpeed(s)}
                      className={`py-2 px-1 text-xs rounded-lg border font-medium transition-all ${
                        speed === s
                          ? "bg-brand-purple-500/20 border-brand-purple-500/50 text-brand-purple-300"
                          : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10"
                      }`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Model Selector */}
              <div className="space-y-2">
                <label className="text-sm font-semibold tracking-wide text-white/90">
                  Voice Model
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setModel("tts-1")}
                    className={`py-2.5 px-3 text-[11px] rounded-lg border font-medium transition-all flex flex-col items-center gap-0.5 ${
                      model === "tts-1"
                        ? "bg-brand-purple-500/20 border-brand-purple-500/50 text-brand-purple-300"
                        : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10"
                    }`}
                  >
                    <span className="font-semibold">Standard</span>
                    <span className="text-[9px] opacity-70">2 Credits</span>
                  </button>
                  <button
                    onClick={() => setModel("tts-1-hd")}
                    className={`py-2.5 px-3 text-[11px] rounded-lg border font-medium transition-all flex flex-col items-center gap-0.5 ${
                      model === "tts-1-hd"
                        ? "bg-brand-purple-500/20 border-brand-purple-500/50 text-brand-purple-300"
                        : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10"
                    }`}
                  >
                    <span className="font-semibold">HD Voice</span>
                    <span className="text-[9px] opacity-70">4 Credits</span>
                  </button>
                </div>
              </div>

              <div className="flex gap-2 p-3 bg-brand-purple-500/10 border border-brand-purple-500/20 rounded-xl">
                <Info className="w-4 h-4 text-brand-purple-400 shrink-0 mt-0.5" />
                <p className="text-[11px] text-brand-purple-200 leading-relaxed">
                  Your text is converted to natural AI speech. Choose from 6
                  distinct voices to match the tone you need.
                </p>
              </div>

              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs text-center font-medium">
                  {error}
                </div>
              )}

              <Button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className="w-full bg-brand-gradient hover:opacity-90 font-semibold h-12 rounded-xl mt-4 border-0"
              >
                {isGenerating ? (
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 animate-spin" />
                    Generating Voice...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <AudioLines className="w-4 h-4" />
                    Generate Voice - {creditCost} Credits
                  </span>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Output Column */}
        <div className="lg:col-span-2">
          {isGenerating ? (
            <Card className="glass-card flex flex-col items-center justify-center p-12 min-h-[500px] border-brand-purple-500/20">
              <div className="w-full max-w-md space-y-6">
                <div className="flex justify-center">
                  <div className="w-20 h-20 rounded-full bg-brand-purple-500/10 border border-brand-purple-500/30 flex items-center justify-center text-brand-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.25)]">
                    <AudioLines className="w-8 h-8 animate-pulse" />
                  </div>
                </div>
                <div className="space-y-2 text-center">
                  <h4 className="font-display font-semibold text-lg text-white">
                    Synthesizing Speech...
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Converting &ldquo;{prompt.length > 40 ? prompt.slice(0, 40) + "..." : prompt}&rdquo; to {VOICES.find(v => v.id === voice)?.name || voice} voice
                  </p>
                </div>
                <div className="flex justify-center gap-1.5">
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                    <div
                      key={i}
                      className="w-1.5 rounded-full bg-brand-purple-500/70 animate-pulse"
                      style={{
                        height: `${8 + (i % 4) * 5}px`,
                        animationDelay: `${i * 0.1}s`,
                        animationDuration: "0.8s",
                      }}
                    />
                  ))}
                </div>
              </div>
            </Card>
          ) : result ? (
            <Card className="glass-card overflow-hidden border-brand-purple-500/20 shadow-brand-sm group">
              <div className="p-8 bg-gradient-to-br from-purple-500/10 to-indigo-500/5 flex flex-col items-center justify-center min-h-[400px] gap-6">
                {/* Audio Visualizer */}
                <div className="flex items-end justify-center gap-1 h-20">
                  {[12, 8, 18, 14, 10, 20, 16, 9, 15, 11, 19, 13, 8, 17, 12].map((h, i) => (
                    <div
                      key={i}
                      className={`w-2 rounded-full transition-all duration-300 ${
                        isPlaying ? "bg-brand-purple-400" : "bg-brand-purple-500/40"
                      }`}
                      style={{
                        height: `${h}px`,
                        animation: isPlaying ? `pulse ${0.6 + (i % 5) * 0.12}s ease-in-out infinite` : "none",
                      }}
                    />
                  ))}
                </div>

                {/* Player Controls */}
                <div className="w-full max-w-md flex flex-col items-center gap-4">
                  <div className="flex items-center gap-3 w-full">
                    <Button
                      onClick={handlePlayPause}
                      size="icon"
                      className="w-14 h-14 rounded-full bg-brand-gradient hover:opacity-90 border-0 shadow-brand-sm"
                    >
                      {isPlaying ? (
                        <Pause className="w-6 h-6 fill-white" />
                      ) : (
                        <Play className="w-6 h-6 fill-white ml-0.5" />
                      )}
                    </Button>

                    <audio
                      ref={audioRef}
                      src={result.audioUrl}
                      className="flex-1"
                      controls
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                      onEnded={() => setIsPlaying(false)}
                    />
                  </div>

                  <div className="flex items-center gap-2 w-full justify-center">
                    <Button
                      size="sm"
                      variant="outline"
                      className="shrink-0 border-white/10 hover:bg-white/5 rounded-lg"
                      onClick={handleDownload}
                    >
                      <Download className="w-3.5 h-3.5 mr-1" />
                      Download MP3
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="shrink-0 border-white/10 hover:bg-white/5 rounded-lg"
                      onClick={copyPrompt}
                    >
                      {copied ? <Check className="w-3.5 h-3.5 mr-1 text-green-400" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                      {copied ? "Copied" : "Copy Text"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="shrink-0 border-white/10 hover:bg-white/5 rounded-lg"
                      onClick={() => { setResult(null); handleGenerate(); }}
                      disabled={isGenerating}
                    >
                      <Sparkles className="w-3.5 h-3.5 mr-1" />
                      Regenerate
                    </Button>
                  </div>
                </div>
              </div>

              <CardContent className="p-6 bg-[#08070b]">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 overflow-hidden">
                    <p className="text-xs text-brand-purple-400 font-medium">Spoken Text</p>
                    <p className="text-sm text-muted-foreground truncate" title={result.prompt}>
                      {result.prompt}
                    </p>
                    <p className="text-[10px] text-muted-foreground/70 mt-2">
                      Voice: {VOICES.find(v => v.id === result.voice)?.name || result.voice} • Speed: {speed}x • {model === "tts-1-hd" ? "HD Model" : "Standard Model"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="glass-card border-dashed border-white/10 flex flex-col items-center justify-center p-12 min-h-[500px]">
              <div className="flex flex-col items-center gap-4 text-center opacity-60 hover:opacity-100 transition-opacity">
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center border border-white/5">
                  <Mic className="w-6 h-6 text-muted-foreground" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-semibold text-white/90">Audio Preview</h4>
                  <p className="text-sm text-muted-foreground max-w-[280px]">
                    Your generated voice audio will appear here with playback controls.
                  </p>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* CSS animation for audio visualizer */}
      <style jsx>{`
        @keyframes pulse {
          0%, 100% { transform: scaleY(0.5); }
          50% { transform: scaleY(1.4); }
        }
      `}</style>
    </div>
  );
}
