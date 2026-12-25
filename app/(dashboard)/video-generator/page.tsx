"use client";

import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Download, Play, Video as VideoIcon, Copy, Check, Info } from "lucide-react";
import axios from "axios";
import { useCredits } from "@/providers/credits-provider";

// Client-side video renderer using Canvas API + MediaRecorder
function renderVideo(
  imageUrl: string,
  duration: number,
  cameraMotion: string,
  aspectRatio: string,
  onProgress: (p: number) => void,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return reject(new Error('Canvas not supported'));

    // Set canvas dimensions based on aspect ratio
    if (aspectRatio === '9:16') {
      canvas.width = 720;
      canvas.height = 1280;
    } else if (aspectRatio === '1:1') {
      canvas.width = 1024;
      canvas.height = 1024;
    } else {
      canvas.width = 1280;
      canvas.height = 720;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const fps = 30;
      const totalFrames = duration * fps;
      const stream = canvas.captureStream(fps);

      // Try WebM with VP9, fall back to VP8
      let mimeType = 'video/webm;codecs=vp9';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/webm;codecs=vp8';
      }
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/webm';
      }

      const recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 5000000,
      });

      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        resolve(new Blob(chunks, { type: 'video/webm' }));
      };
      recorder.onerror = (e) => reject(e);

      recorder.start();

      const startedAt = performance.now();
      const drawFrame = () => {
        // Position comes from elapsed time, so the clip lasts the same on 60 Hz and 144 Hz screens.
        const frame = Math.min(totalFrames, ((performance.now() - startedAt) / 1000) * fps);

        const t = frame / totalFrames; // 0 to 1 progress
        const cw = canvas.width;
        const ch = canvas.height;

        // Calculate image draw dimensions (fill the canvas, then zoom/pan on top)
        const imgAspect = img.width / img.height;
        const canvasAspect = cw / ch;

        let drawW: number, drawH: number;
        if (imgAspect > canvasAspect) {
          drawH = ch;
          drawW = ch * imgAspect;
        } else {
          drawW = cw;
          drawH = cw / imgAspect;
        }

        // Scale up by 1.3x to have room for Ken Burns motion
        const scale = 1.3;
        drawW *= scale;
        drawH *= scale;

        // Calculate position offsets based on camera motion
        let dx = (cw - drawW) / 2;
        let dy = (ch - drawH) / 2;

        switch (cameraMotion) {
          case 'zoom-in': {
            const zoomScale = 1 + t * 0.3; // zoom from 1.0 to 1.3
            const zoomedW = drawW * zoomScale;
            const zoomedH = drawH * zoomScale;
            dx = (cw - zoomedW) / 2;
            dy = (ch - zoomedH) / 2;
            ctx.drawImage(img, dx, dy, zoomedW, zoomedH);
            break;
          }
          case 'zoom-out': {
            const zoomScale = 1.3 - t * 0.3; // zoom from 1.3 to 1.0
            const zoomedW = drawW * zoomScale;
            const zoomedH = drawH * zoomScale;
            dx = (cw - zoomedW) / 2;
            dy = (ch - zoomedH) / 2;
            ctx.drawImage(img, dx, dy, zoomedW, zoomedH);
            break;
          }
          case 'pan-left': {
            const panRange = drawW * 0.15;
            dx = (cw - drawW) / 2 + panRange * (1 - t);
            ctx.drawImage(img, dx, dy, drawW, drawH);
            break;
          }
          case 'pan-right': {
            const panRange = drawW * 0.15;
            dx = (cw - drawW) / 2 - panRange * (1 - t);
            ctx.drawImage(img, dx, dy, drawW, drawH);
            break;
          }
          case 'tilt-up': {
            const tiltRange = drawH * 0.1;
            dy = (ch - drawH) / 2 + tiltRange * (1 - t);
            ctx.drawImage(img, dx, dy, drawW, drawH);
            break;
          }
          case 'tilt-down': {
            const tiltRange = drawH * 0.1;
            dy = (ch - drawH) / 2 - tiltRange * (1 - t);
            ctx.drawImage(img, dx, dy, drawW, drawH);
            break;
          }
          default: {
            // Default: subtle zoom-in
            const zoomScale = 1 + t * 0.2;
            const zoomedW = drawW * zoomScale;
            const zoomedH = drawH * zoomScale;
            dx = (cw - zoomedW) / 2;
            dy = (ch - zoomedH) / 2;
            ctx.drawImage(img, dx, dy, zoomedW, zoomedH);
          }
        }

        onProgress(Math.round(t * 100));

        if (frame < totalFrames) {
          requestAnimationFrame(drawFrame);
        } else {
          recorder.stop();
          stream.getTracks().forEach((track) => track.stop());
        }
      };

      requestAnimationFrame(drawFrame);
    };

    img.onerror = () => reject(new Error('The image could not be loaded.'));
    img.src = imageUrl;
  });
}

export default function VideoGeneratorPage() {
  const [prompt, setPrompt] = useState("");
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [cameraMotion, setCameraMotion] = useState("zoom-in");
  const [duration, setDuration] = useState(4);
  const [isGenerating, setIsGenerating] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ videoBlob: Blob; videoUrl: string; prompt: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const { fetchCredits } = useCredits();
  const videoRef = useRef<HTMLVideoElement>(null);

  const durationOptions = [
    { seconds: 4, credits: 5, label: "4 Sec" },
    { seconds: 6, credits: 10, label: "6 Sec" },
    { seconds: 8, credits: 15, label: "8 Sec" },
  ];

  const currentCredits = durationOptions.find(d => d.seconds === duration)?.credits || 5;

  const handleGenerate = useCallback(async () => {
    if (!prompt) {
      setError("Please enter a prompt describing the video scene.");
      return;
    }

    setError("");
    setIsGenerating(true);
    setRenderProgress(0);

    try {
      // Step 1: Ask server to generate the source image and deduct credits
      const response = await axios.post('/api/generate/video', {
        prompt,
        aspectRatio,
        duration,
        cameraMotion
      });

      const imageUrl = response.data.imageUrl;

      // Step 2: Render the video client-side using Canvas + MediaRecorder
      setRenderProgress(5); // Small initial progress while image loads

      const videoBlob = await renderVideo(
        imageUrl,
        duration,
        cameraMotion,
        aspectRatio,
        (p) => setRenderProgress(p),
      );

      setRenderProgress(100);

      const videoUrl = URL.createObjectURL(videoBlob);
      setResult({ videoBlob, videoUrl, prompt: response.data.prompt });
      await fetchCredits();
    } catch (err: any) {
      setRenderProgress(0);
      setError(err.response?.data?.error || err.message || "An error occurred while generating the video.");
    } finally {
      setIsGenerating(false);
    }
  }, [prompt, aspectRatio, duration, cameraMotion, fetchCredits]);

  const handleDownload = () => {
    if (!result) return;
    const link = document.createElement('a');
    link.href = result.videoUrl;
    link.download = `aksion-video-${Date.now()}.webm`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
        <div className="p-3 bg-brand-blue-500/10 border border-brand-blue-500/20 rounded-xl">
          <VideoIcon className="w-6 h-6 text-brand-blue-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Animated Clips</h2>
          <p className="text-sm text-muted-foreground">Turn an AI image into a short clip with camera movement.</p>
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
                  placeholder="A futuristic spaceship flying through an asteroid field, particles, lens flare..."
                  className="w-full h-32 rounded-lg border border-input bg-background/50 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue-500 focus-visible:ring-offset-2 resize-none"
                />
              </div>

              {/* Duration Selector */}
              <div className="space-y-2">
                <label className="text-sm font-semibold tracking-wide text-white/90">Video Duration</label>
                <div className="grid grid-cols-3 gap-2">
                  {durationOptions.map((d) => (
                    <button
                      key={d.seconds}
                      onClick={() => setDuration(d.seconds)}
                      className={`py-2.5 px-1 text-[11px] rounded-lg border font-medium transition-all flex flex-col items-center justify-center gap-1 ${duration === d.seconds ? 'bg-brand-blue-500/20 border-brand-blue-500/50 text-brand-blue-300' : 'bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10'}`}
                    >
                      <span>{d.label}</span>
                      <span className="text-[9px] opacity-70">{d.credits} Credits</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold tracking-wide text-white/90">Camera Motion</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'zoom-in', label: 'Zoom In' },
                    { id: 'zoom-out', label: 'Zoom Out' },
                    { id: 'pan-left', label: 'Pan Left' },
                    { id: 'pan-right', label: 'Pan Right' },
                    { id: 'tilt-up', label: 'Tilt Up' },
                    { id: 'tilt-down', label: 'Tilt Down' }
                  ].map((motion) => (
                    <button
                      key={motion.id}
                      onClick={() => setCameraMotion(motion.id)}
                      className={`py-2 px-1 text-xs rounded-lg border font-medium transition-all ${cameraMotion === motion.id ? 'bg-brand-blue-500/20 border-brand-blue-500/50 text-brand-blue-300' : 'bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10'}`}
                    >
                      {motion.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold tracking-wide text-white/90">Aspect Ratio</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: '16:9', label: 'Landscape' },
                    { id: '9:16', label: 'Vertical' },
                    { id: '1:1', label: 'Square' }
                  ].map((ratio) => (
                    <button
                      key={ratio.id}
                      onClick={() => setAspectRatio(ratio.id)}
                      className={`py-2 px-1 text-xs rounded-lg border font-medium transition-all ${aspectRatio === ratio.id ? 'bg-brand-blue-500/20 border-brand-blue-500/50 text-brand-blue-300' : 'bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10'}`}
                    >
                      {ratio.label} ({ratio.id})
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 p-3 bg-brand-blue-500/10 border border-brand-blue-500/20 rounded-xl">
                 <Info className="w-4 h-4 text-brand-blue-400 shrink-0 mt-0.5" />
                 <p className="text-[11px] text-brand-blue-200 leading-relaxed">
                    Video is rendered in your browser using AI-generated source images with Ken Burns cinematic motion. Keep this tab open until it finishes.
                 </p>
              </div>

              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs text-center font-medium">
                  {error}
                </div>
              )}

              <Button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt}
                className="w-full bg-brand-gradient hover:opacity-90 font-semibold h-12 rounded-xl mt-4 border-0"
              >
                {isGenerating ? (
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 animate-spin" />
                    {renderProgress < 5 ? 'Generating Source Image...' : `Rendering Video ${renderProgress}%...`}
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Play className="w-4 h-4 fill-white" />
                    Generate Video - {currentCredits} Credits
                  </span>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Output Column */}
        <div className="lg:col-span-2">
          {isGenerating ? (
            <Card className="glass-card flex flex-col items-center justify-center p-12 min-h-[500px] border-brand-blue-500/20">
              <div className="w-full max-w-md space-y-6">
                <div className="flex justify-center">
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center border transition-all duration-500 ${
                    renderProgress <= 40 ? 'bg-red-500/10 border-red-500/30 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.25)]' :
                    renderProgress <= 80 ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.25)]' :
                    'bg-green-500/10 border-green-500/30 text-green-400 shadow-[0_0_15px_rgba(34,197,94,0.25)]'
                  }`}>
                    <VideoIcon className={`w-8 h-8 ${renderProgress === 100 ? 'scale-110' : 'animate-pulse'}`} />
                  </div>
                </div>

                <div className="space-y-2 text-center">
                  <h4 className="font-display font-semibold text-lg text-white">
                    {renderProgress < 5 ? 'Generating AI Source Image...' :
                     renderProgress === 100 ? 'Video Ready!' : 'Rendering Video Frames...'}
                  </h4>
                  <p className="text-sm font-semibold font-mono" style={{
                    color: renderProgress <= 40 ? '#f87171' : renderProgress <= 80 ? '#facc15' : '#4ade80'
                  }}>
                    {renderProgress}% Done
                  </p>
                </div>

                <div className="w-full bg-white/5 rounded-full h-3 overflow-hidden border border-white/5">
                  <div
                    className={`h-full transition-all duration-300 ease-out ${
                      renderProgress <= 40 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' :
                      renderProgress <= 80 ? 'bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]' :
                      'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]'
                    }`}
                    style={{ width: `${renderProgress}%` }}
                  />
                </div>

                <div className="text-center text-xs text-muted-foreground/60 italic">
                  Rendering {duration}s cinematic clip with {cameraMotion.replace('-', ' ')} effects
                </div>
              </div>
            </Card>
          ) : result ? (
             <Card className="glass-card overflow-hidden border-brand-blue-500/20 shadow-brand-sm group">
              <div className="relative bg-black flex items-center justify-center">
                <video
                  ref={videoRef}
                  src={result.videoUrl}
                  controls
                  autoPlay
                  loop
                  className="w-full h-auto max-h-[700px]"
                />

                <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button size="icon" variant="secondary" className="bg-black/50 hover:bg-black/80 backdrop-blur-md rounded-full shadow-lg" onClick={handleDownload}>
                    <Download className="w-4 h-4 text-white" />
                  </Button>
                </div>
              </div>

              <CardContent className="p-6 bg-[#08070b]">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 overflow-hidden">
                    <p className="text-xs text-brand-blue-400 font-medium">Prompt</p>
                    <p className="text-sm text-muted-foreground truncate" title={result.prompt}>{result.prompt}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="shrink-0 border-white/10 hover:bg-white/5 rounded-lg" onClick={() => { setResult(null); handleGenerate(); }} disabled={isGenerating}>
                      <span className={`w-3.5 h-3.5 mr-1`}>
                        <Sparkles className="w-3.5 h-3.5" />
                      </span>
                      Regenerate
                    </Button>
                    <Button size="sm" variant="outline" className="shrink-0 border-white/10 hover:bg-white/5 rounded-lg" onClick={copyPrompt}>
                      {copied ? <Check className="w-3.5 h-3.5 mr-1 text-green-400" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                      {copied ? "Copied" : "Copy"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="glass-card border-dashed border-white/10 flex flex-col items-center justify-center p-12 min-h-[500px]">
              <div className="flex flex-col items-center gap-4 text-center opacity-60 hover:opacity-100 transition-opacity">
                  <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center border border-white/5">
                    <VideoIcon className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-semibold text-white/90">Video Preview</h4>
                    <p className="text-sm text-muted-foreground max-w-[280px]">Your generated cinematic video will play here once completed.</p>
                  </div>
              </div>
            </Card>
          )}
        </div>

      </div>
    </div>
  );
}