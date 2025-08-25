"use client";

import Image from 'next/image';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import type { Analysis } from '@/types';
import { Bot, Smile, Frown, Copy, Upload, Leaf, Dog } from 'lucide-react';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import { Separator } from './ui/separator';

interface ResultCardProps {
  analysis: Analysis;
  onNewUpload: () => void;
}

export function ResultCard({ analysis, onNewUpload }: ResultCardProps) {
  const { toast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(analysis.aiComment);
    toast({
      title: "Berhasil!",
      description: "Komentar AI telah disalin ke clipboard.",
    });
  };

  return (
    <Card className="w-full overflow-hidden shadow-lg animate-in fade-in-50 duration-500">
      <CardHeader className="p-0">
        <div className="relative w-full aspect-[4/3]">
          <Image
            src={analysis.photoDataUri}
            alt="Foto yang dianalisis"
            fill
            className="object-cover"
            data-ai-hint="analyzed photo"
          />
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <CardTitle className="font-headline text-2xl mb-4">Analisis Vibe</CardTitle>
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm font-medium">
              <span className="flex items-center"><Smile className="w-4 h-4 mr-2 text-green-500" />Kebahagiaan</span>
              <Badge variant="secondary" className="font-bold">{analysis.happinessPercentage}%</Badge>
            </div>
            <Progress value={analysis.happinessPercentage} className="h-3 [&>div]:bg-gradient-to-r [&>div]:from-green-400 [&>div]:to-emerald-500" />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm font-medium">
              <span className="flex items-center"><Frown className="w-4 h-4 mr-2 text-red-500" />Stres</span>
              <Badge variant="secondary" className="font-bold">{analysis.stressPercentage}%</Badge>
            </div>
            <Progress value={analysis.stressPercentage} className="h-3 [&>div]:bg-gradient-to-r [&>div]:from-red-400 [&>div]:to-rose-500" />
          </div>
        </div>
        {analysis.identification?.isPlantOrAnimal && (
          <>
            <Separator className="my-6" />
            <div className="space-y-3">
              <h3 className="font-headline text-lg flex items-center"><Leaf className="w-5 h-5 mr-2 text-primary" />Identifikasi</h3>
              <div className="flex justify-between text-sm">
                <span className="font-medium text-muted-foreground">Nama</span>
                <span className="font-semibold">{analysis.identification.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="font-medium text-muted-foreground">Spesies</span>
                <span className="font-semibold italic">{analysis.identification.species}</span>
              </div>
            </div>
          </>
        )}
      </CardContent>
      <CardFooter className="flex-col items-start gap-3 bg-secondary/50 p-6">
        <div className="w-full flex justify-between items-center">
          <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
            <Bot className="w-5 h-5 text-primary" />
            <h3 className="font-headline">Komentar AI</h3>
          </div>
          <Button variant="ghost" size="icon" onClick={handleCopy} className="h-8 w-8">
            <Copy className="w-4 h-4" />
            <span className="sr-only">Salin Komentar</span>
          </Button>
        </div>
        <div className="text-sm text-foreground/90 whitespace-pre-wrap font-body w-full">
          {analysis.aiComment}
        </div>
        <Button onClick={onNewUpload} className="w-full mt-4 font-bold">
            <Upload className="mr-2"/>
            Analisis Vibe Baru
        </Button>
      </CardFooter>
    </Card>
  );
}
