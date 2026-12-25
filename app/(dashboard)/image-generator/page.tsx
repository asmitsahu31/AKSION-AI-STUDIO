"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Download, Wand2, Plus, Image as ImageIcon, Copy, Check, RefreshCw } from "lucide-react";
import axios from "axios";
import { useCredits } from "@/providers/credits-provider";

export default function ImageGeneratorPage() {
  const [prompt, setPrompt] = useState("");
  const [aspectRatio, setAspectRatio] = useState("1:1");
  const [quality, setQuality] = useState("normal");
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [result, setResult] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const { fetchCredits } = useCredits();

  // Opened from the Prompt Library with a saved prompt.
  useEffect(() => {
    const saved = new URLSearchParams(window.location.search).get("prompt");
    if (saved) setPrompt(saved);
  }, []);

  const handleGenerate = async (isRegenerate = false, regenerateType: 'minor' | 'clothing' | 'all' = 'minor') => {
    if (!prompt) {
      setError("Please enter a prompt to generate an image.");
      return;
    }

    setError("");
    setIsGenerating(true);
    setProgress(0);

    // Dynamic progress bar calculation
    // Pollinations generates in ~2.5 - 3 seconds, so increment every 30ms to reach ~95%
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) {
          return prev;
        }
        // Slower steps near the end
        const step = prev > 80 ? 1 : prev > 50 ? 2 : 4;
        return prev + step;
      });
    }, 80);

    try {
      const clothingStyles = [
        ", wearing a stylish modern casual street outfit",
        ", wearing a formal elegant dark bespoke suit",
        ", wearing a vintage classic 1950s ensemble",
        ", wearing a tactical futuristic cyberpunk outfit",
        ", wearing cozy winter knitwear and a long coat",
        ", wearing athletic running gear",
        ", wearing bright avant-garde haute couture"
      ];

      const colorPalettes = [
        ", cyberpunk neon cyan and magenta color palette",
        ", warm autumnal amber and gold tones",
        ", cool pastel lavender and mint green color palette",
        ", classic black and white monochrome with a splash of red",
        ", vibrant sunset orange and deep purple gradient colors",
        ", earthy forest green and rustic brown color combination",
        ", oceanic turquoise, teal and coral accents"
      ];

      let finalPrompt = prompt;
      if (isRegenerate) {
        if (quality === 'real-time') {
          if (regenerateType === 'minor') {
            const colorsSearch = [
              " warm sunset lighting photo", " neon color tint photography", " dramatic shadow portrait", " bright day lighting picture"
            ];
            finalPrompt = prompt + colorsSearch[Math.floor(Math.random() * colorsSearch.length)];
          } else if (regenerateType === 'clothing') {
            const clothingSearch = [
              " casual street clothes portrait", " formal suit tuxedo photograph", " outdoor spots gear photo", " casual jacket style photo"
            ];
            finalPrompt = prompt + clothingSearch[Math.floor(Math.random() * clothingSearch.length)];
          } else if (regenerateType === 'all') {
            const allSearch = [
              " talking on press conference interview", " walking outdoor candid shot", " studio photoshoot magazine cover"
            ];
            finalPrompt = prompt + allSearch[Math.floor(Math.random() * allSearch.length)];
          }
        } else {
          // Standard AI Regeneration logic with variations
          if (regenerateType === 'minor') {
            const randomColor = colorPalettes[Math.floor(Math.random() * colorPalettes.length)];
            finalPrompt = prompt + randomColor;
          } else if (regenerateType === 'clothing') {
            const randomClothing = clothingStyles[Math.floor(Math.random() * clothingStyles.length)];
            finalPrompt = prompt + randomClothing;
          } else if (regenerateType === 'all') {
            finalPrompt = prompt;
          }
        }
      }

      const response = await axios.post('/api/generate/image', {
        prompt: finalPrompt,
        aspectRatio,
        quality,
        isRegenerate,
        regenerateType,
        ...((isRegenerate && regenerateType !== 'all' && result?.seed) ? { seed: result.seed } : {})
      });

      clearInterval(interval);
      setProgress(100);

      // Preload the image in browser memory first so it loads within a fraction of a second when the loader disappears
      const imgUrl = response.data.url;
      await new Promise((resolve) => {
        const img = new Image();
        img.src = imgUrl;
        img.onload = () => resolve(true);
        img.onerror = () => resolve(false); // resolve anyway to avoid getting stuck if something fails
      });

      setResult({ ...response.data, url: imgUrl });
      // Immediately fetch credits after generation to sync the sidebar
      await fetchCredits();
    } catch (err: any) {
      clearInterval(interval);
      setProgress(0);
      setError(err.response?.data?.error || "An error occurred while generating the image.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async (url: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `aksion-${Date.now()}.webp`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Download failed", error);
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
          <ImageIcon className="w-6 h-6 text-brand-purple-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">AI Image Studio</h2>
          <p className="text-sm text-muted-foreground">Generate photorealistic images using FLUX.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Controls Column */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="glass-card">
            <CardContent className="p-6 space-y-4">

              <div className="space-y-2">
                <label className="text-sm font-semibold tracking-wide text-white/90">Detailed Prompt</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="A cinematic shot of a cyberpunk city on mars, neon lights, highly detailed, 8k..."
                  className="w-full h-32 rounded-lg border border-input bg-background/50 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple-500 focus-visible:ring-offset-2 resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold tracking-wide text-white/90">Aspect Ratio</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: '1:1', label: 'Square' },
                    { id: '16:9', label: 'Landscape' },
                    { id: '9:16', label: 'Portrait' }
                  ].map((ratio) => (
                    <button
                      key={ratio.id}
                      onClick={() => setAspectRatio(ratio.id)}
                      className={`py-2 px-1 text-xs rounded-lg border font-medium transition-all ${aspectRatio === ratio.id ? 'bg-brand-purple-500/20 border-brand-purple-500/50 text-brand-purple-300' : 'bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10'}`}
                    >
                      {ratio.label} ({ratio.id})
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold tracking-wide text-white/90">Quality Mode</label>
                <div className="grid grid-cols-5 gap-1">
                  {[
                    { id: 'normal', label: 'Normal', credits: 1 },
                    { id: 'hd', label: 'HD', credits: 2 },
                    { id: '4k', label: '4K', credits: 3 },
                    { id: 'comic', label: 'Comic', credits: 4 },
                    { id: 'real-time', label: 'Real Photo', credits: 5 }
                  ].map((q) => (
                    <button
                      key={q.id}
                      onClick={() => setQuality(q.id)}
                      className={`py-2 px-0.5 text-[10px] rounded-lg border font-medium transition-all flex flex-col items-center justify-center gap-1 ${quality === q.id ? 'bg-brand-purple-500/20 border-brand-purple-500/50 text-brand-purple-300' : 'bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10'}`}
                    >
                      <span>{q.label}</span>
                      <span className="text-[8px] opacity-70">{q.credits} Cr</span>
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs text-center font-medium">
                  {error}
                </div>
              )}

              <Button
                onClick={() => handleGenerate(false)}
                disabled={isGenerating || !prompt}
                className="w-full bg-brand-gradient hover:opacity-90 font-semibold h-12 rounded-xl mt-4 border-0"
              >
                {isGenerating ? (
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 animate-spin" />
                    Generating...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Wand2 className="w-4 h-4" />
                    {quality === 'real-time' ? 'Search Web' : 'Generate Image'} - {quality === 'normal' ? 1 : quality === 'hd' ? 2 : quality === '4k' ? 3 : quality === 'comic' ? 4 : 5} Credit{quality !== 'normal' ? 's' : ''}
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
                {/* Visual Circle Loader or Glowing Icon */}
                <div className="flex justify-center">
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center border transition-all duration-500 ${
                    progress <= 40 ? 'bg-red-500/10 border-red-500/30 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.25)]' :
                    progress <= 80 ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.25)]' :
                    'bg-green-500/10 border-green-500/30 text-green-400 shadow-[0_0_15px_rgba(34,197,94,0.25)]'
                  }`}>
                    <Sparkles className={`w-8 h-8 ${progress === 100 ? 'scale-110' : 'animate-pulse'}`} />
                  </div>
                </div>

                {/* Progress Text */}
                <div className="space-y-2 text-center">
                  <h4 className="font-display font-semibold text-lg text-white">
                    {progress === 100 ? (quality === 'real-time' ? 'Search Complete!' : 'Generation Complete!') : (quality === 'real-time' ? 'Searching web for real image...' : 'Synthesizing image...')}
                  </h4>
                  <p className="text-sm font-semibold font-mono" style={{
                    color: progress <= 40 ? '#f87171' : progress <= 80 ? '#facc15' : '#4ade80'
                  }}>
                    {progress}% Done
                  </p>
                </div>

                {/* Progress Bar Container */}
                <div className="w-full bg-white/5 rounded-full h-3 overflow-hidden border border-white/5">
                  <div
                    className={`h-full transition-all duration-300 ease-out ${
                      progress <= 40 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' :
                      progress <= 80 ? 'bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]' :
                      'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]'
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="text-center text-xs text-muted-foreground/60 italic">
                  {quality === 'real-time' ? 'Scanning public web databases securely' : 'Running through FLUX engine & compiling assets'}
                </div>
              </div>
            </Card>
          ) : result ? (
             <Card className="glass-card overflow-hidden border-brand-purple-500/20 shadow-brand-sm group">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={result.url}
                  alt={result.prompt}
                  className="w-full h-auto object-cover max-h-[700px] bg-black/50"
                />

                {/* Image Overlay Controls */}
                <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button size="icon" variant="secondary" className="bg-black/50 hover:bg-black/80 backdrop-blur-md rounded-full shadow-lg" onClick={() => handleDownload(result.url)}>
                    <Download className="w-4 h-4 text-white" />
                  </Button>
                </div>
              </div>

              <CardContent className="p-6 bg-[#08070b]">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 overflow-hidden">
                    <p className="text-xs text-brand-purple-400 font-medium">Prompt</p>
                    <p className="text-sm text-muted-foreground truncate" title={result.prompt}>{result.prompt}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 justify-end max-w-sm">
                    <Button size="sm" variant="outline" className="shrink-0 border-white/10 hover:bg-white/5 rounded-lg flex-1" onClick={() => handleGenerate(true, 'minor')} disabled={isGenerating}>
                      <RefreshCw className={`w-3 h-3 mr-1.5 ${isGenerating ? 'animate-spin' : ''}`} />
                      Colors (1 Cr)
                    </Button>
                    <Button size="sm" variant="outline" className="shrink-0 border-brand-purple-500/30 hover:bg-brand-purple-500/10 text-brand-purple-300 rounded-lg flex-1" onClick={() => handleGenerate(true, 'clothing')} disabled={isGenerating}>
                      <RefreshCw className={`w-3 h-3 mr-1.5 ${isGenerating ? 'animate-spin' : ''}`} />
                      Outfit (2 Cr)
                    </Button>
                    <Button size="sm" variant="outline" className="shrink-0 border-brand-blue-500/30 hover:bg-brand-blue-500/10 text-brand-blue-300 rounded-lg flex-1" onClick={() => handleGenerate(true, 'all')} disabled={isGenerating}>
                      <RefreshCw className={`w-3 h-3 mr-1.5 ${isGenerating ? 'animate-spin' : ''}`} />
                      Remix All (3 Cr)
                    </Button>
                    <Button size="icon" variant="outline" className="shrink-0 border-white/10 hover:bg-white/5 rounded-lg h-9 w-9" onClick={copyPrompt} title="Copy Prompt">
                      {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="glass-card border-dashed border-white/10 flex flex-col items-center justify-center p-12 min-h-[500px]">
              <div className="flex flex-col items-center gap-4 text-center opacity-60 hover:opacity-100 transition-opacity">
                  <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center border border-white/5">
                    <ImageIcon className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-semibold text-white/90">Output Preview</h4>
                    <p className="text-sm text-muted-foreground max-w-[280px]">Your generated image will appear here in high fidelity once complete.</p>
                  </div>
              </div>
            </Card>
          )}
        </div>

      </div>
    </div>
  );
}