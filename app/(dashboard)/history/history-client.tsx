"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Play, Copy, Check, Filter, Image as ImageIcon, Video, History } from "lucide-react";

interface Generation {
  id: string;
  type: string; // 'image' | 'video'
  url: string;
  prompt: string;
  aspectRatio: string | null;
  duration: number | null;
  createdAt: string;
}

interface HistoryClientProps {
  initialGenerations: Generation[];
}

export default function HistoryClient({ initialGenerations }: HistoryClientProps) {
  const [filter, setFilter] = useState<"all" | "image" | "video">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredGenerations = initialGenerations.filter(gen => {
    if (filter === "all") return true;
    return gen.type === filter;
  });

  const handleDownload = async (url: string, type: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `aksion-${type}-${Date.now()}.${type === 'video' ? 'mp4' : 'webp'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Download failed", error);
    }
  };

  const copyPrompt = (id: string, prompt: string) => {
    navigator.clipboard.writeText(prompt);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        <Button
          variant={filter === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("all")}
          className={`rounded-full px-5 ${filter === "all" ? "bg-white text-black hover:bg-white/90 border-0" : "bg-white/5 border-white/10 hover:bg-white/10"}`}
        >
          All Files
        </Button>
        <Button
          variant={filter === "image" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("image")}
          className={`rounded-full px-5 ${filter === "image" ? "bg-brand-purple-600 hover:bg-brand-purple-500 border-0 text-white" : "bg-white/5 border-white/10 hover:bg-white/10"}`}
        >
          <ImageIcon className="w-3.5 h-3.5 mr-2" />
          Images
        </Button>
        <Button
          variant={filter === "video" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("video")}
          className={`rounded-full px-5 ${filter === "video" ? "bg-brand-blue-600 hover:bg-brand-blue-500 border-0 text-white" : "bg-white/5 border-white/10 hover:bg-white/10"}`}
        >
          <Video className="w-3.5 h-3.5 mr-2" />
          Videos
        </Button>
      </div>

      {/* Grid view */}
      {filteredGenerations.length === 0 ? (
        <Card className="glass-card border-dashed border-white/10 flex flex-col items-center justify-center p-16 mt-8">
           <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center border border-white/5 mb-4">
              <History className="w-6 h-6 text-muted-foreground" />
           </div>
           <h3 className="text-lg font-semibold text-white/90">No history found</h3>
           <p className="text-sm text-muted-foreground mt-1 text-center max-w-sm">
             You haven't generated any items matching this filter yet. Try switching tabs or head to a generator to start creating!
           </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredGenerations.map((gen) => (
            <Card key={gen.id} className="glass-card overflow-hidden group">
              <div className="relative aspect-video bg-black/50 overflow-hidden flex items-center justify-center">
                {gen.type === 'video' ? (
                  <video
                    src={gen.url}
                    className="w-full h-full object-cover"
                    muted
                    loop
                    playsInline
                    onMouseOver={e => (e.target as HTMLVideoElement).play()}
                    onMouseOut={e => {
                      (e.target as HTMLVideoElement).pause();
                      (e.target as HTMLVideoElement).currentTime = 0;
                    }}
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`${gen.url}&timestamp=${new Date(gen.createdAt).getTime()}`}
                    alt={gen.prompt}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                )}

                {/* Badges Overlay */}
                <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-md text-[10px] font-semibold text-white uppercase tracking-wider flex items-center gap-1.5 border border-white/10">
                  {gen.type === 'video' ? <Video className="w-3 h-3 text-brand-blue-400" /> : <ImageIcon className="w-3 h-3 text-brand-purple-400" />}
                  {gen.type}
                </div>

                <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-2 py-1 rounded-md text-[10px] font-medium text-white/80 border border-white/10">
                  {formatDate(gen.createdAt)}
                </div>

                {/* Hover Actions Overlay */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Button size="icon" variant="secondary" className="bg-white hover:bg-gray-200 rounded-full shadow-xl" onClick={() => handleDownload(gen.url, gen.type)}>
                    <Download className="w-4 h-4 text-black" />
                  </Button>
                </div>
              </div>

              <CardContent className="p-4 bg-[#08070b]">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed flex-1" title={gen.prompt}>
                    {gen.prompt}
                  </p>
                  <Button
                    size="icon"
                    variant="outline"
                    className="w-7 h-7 shrink-0 border-white/10 hover:bg-white/5 rounded-md"
                    onClick={() => copyPrompt(gen.id, gen.prompt)}
                  >
                    {copiedId === gen.id ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}