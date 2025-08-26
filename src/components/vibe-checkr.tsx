"use client";

import { useState, useRef, useEffect } from 'react';
import { Camera, Upload, History, Loader2, AlertTriangle, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import useLocalStorage from '@/hooks/use-local-storage';
import { analyzeMoodAndGenerateComment } from '@/ai/flows/analyze-mood-and-generate-comment';
import type { Analysis } from '@/types';
import { CameraModal } from './camera-modal';
import { ResultCard } from './result-card';
import Image from 'next/image';

export default function VibeCheckr() {
  const [currentAnalysis, setCurrentAnalysis] = useState<Analysis | null>(null);
  const [history, setHistory] = useLocalStorage<Analysis[]>('vibe-checkr-history', []);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const photoDataUri = e.target?.result as string;
        handleAnalyze(photoDataUri);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async (photoDataUri: string) => {
    setIsLoading(true);
    setCurrentAnalysis(null);
    setError(null);
    try {
      const result = await analyzeMoodAndGenerateComment({ photoDataUri });
      const newAnalysis: Analysis = {
        id: new Date().toISOString(),
        timestamp: Date.now(),
        photoDataUri,
        ...result,
      };
      setCurrentAnalysis(newAnalysis);
      setHistory([newAnalysis, ...history.slice(0, 9)]); // Simpan 10 terakhir
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'Terjadi kesalahan yang tidak diketahui.';
      setError('An error occurred in the Server Components render. The specific message is omitted in production builds to avoid leaking sensitive details.');
      toast({
        variant: "destructive",
        title: "Analisis Gagal",
        description: 'An error occurred in the Server Components render. The specific message is omitted in production builds to avoid leaking sensitive details.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    toast({
      title: "Riwayat Dihapus",
      description: "Semua riwayat analisis vibe telah dihapus.",
    });
  };

  const handleNewUpload = () => {
    setCurrentAnalysis(null);
    setError(null);
  };

  const WelcomeView = () => (
    <Card className="w-full text-center shadow-md animate-in fade-in-0 duration-500">
      <CardHeader>
        <CardTitle className="font-headline text-2xl mt-4">Analisis Vibe Anda</CardTitle>
        <CardDescription className="text-md">
          Unggah foto manusia, hewan, atau tumbuhan apa pun dan biarkan AI kami menganalisis suasananya!
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col sm:flex-row gap-4 p-6">
        <Button size="lg" className="w-full font-bold" onClick={() => fileInputRef.current?.click()}>
          <Upload className="mr-2" /> Unggah Foto
        </Button>
        <Button size="lg" variant="secondary" className="w-full font-bold" onClick={() => setIsCameraOpen(true)}>
          <Camera className="mr-2" /> Gunakan Kamera
        </Button>
      </CardContent>
    </Card>
  );

  return (
    <div className="w-full max-w-md space-y-8">
      <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
      <CameraModal isOpen={isCameraOpen} onClose={() => setIsCameraOpen(false)} onCapture={handleAnalyze} />

      <div className="space-y-4">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center gap-4 p-8 bg-card rounded-lg shadow-md">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
            <p className="font-headline text-lg">Menganalisis vibe...</p>
            <p className="text-sm text-muted-foreground">Ini mungkin akan memakan waktu sejenak.</p>
          </div>
        ) : currentAnalysis ? (
          <ResultCard analysis={currentAnalysis} onNewUpload={handleNewUpload} />
        ) : (
          <WelcomeView />
        )}
        
        {error && (
            <div className="flex flex-col items-center justify-center gap-2 p-4 bg-destructive/10 text-destructive border border-destructive/20 rounded-lg">
                <AlertTriangle className="w-6 h-6" />
                <p className="font-semibold">Ups! Terjadi kesalahan.</p>
                <p className="text-sm text-center">{error}</p>
            </div>
        )}
      </div>

      {isClient && history.length > 0 && !currentAnalysis && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <History className="w-5 h-5 text-muted-foreground" />
              <h2 className="font-headline text-xl font-semibold">Vibe Terkini</h2>
            </div>
            <Button variant="ghost" size="sm" onClick={handleClearHistory}>
              <Trash2 className="w-4 h-4 mr-2"/>
              Hapus Riwayat
            </Button>
          </div>
          <Separator />
          <div className="space-y-4">
            {history.map((item) => (
                <Card key={item.id} className="flex items-center gap-4 p-3 hover:bg-secondary/50 transition-colors cursor-pointer" onClick={() => setCurrentAnalysis(item)}>
                    <Image src={item.photoDataUri} alt="Item riwayat" width={64} height={64} className="rounded-md object-cover w-16 h-16" data-ai-hint="analyzed person"/>
                    <div className="flex-grow">
                        <p className="font-semibold text-sm">
                            <span className="text-green-500">B: {item.happinessPercentage}%</span> / <span className="text-red-500">S: {item.stressPercentage}%</span>
                        </p>
                        <p className="text-xs text-muted-foreground">{new Date(item.timestamp).toLocaleString()}</p>
                    </div>
                </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
