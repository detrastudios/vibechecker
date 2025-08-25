"use client";

import React, { useRef, useEffect, useCallback, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (dataUri: string) => void;
}

export function CameraModal({ isOpen, onClose, onCapture }: CameraModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const { toast } = useToast();

  const stopStream = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    const getCameraPermission = async () => {
      if (isOpen) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
          setHasCameraPermission(true);

          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(err => {
              console.error("Error playing video:", err);
            });
          }
        } catch (error) {
          console.error('Error mengakses kamera:', error);
          setHasCameraPermission(false);
          toast({
            variant: 'destructive',
            title: 'Akses Kamera Ditolak',
            description: 'Mohon izinkan akses kamera di pengaturan browser Anda untuk menggunakan fitur ini.',
          });
        }
      } else {
        stopStream();
      }
    };

    getCameraPermission();

    return () => {
      stopStream();
    };
  }, [isOpen, stopStream, toast]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUri = canvas.toDataURL('image/png');
        onCapture(dataUri);
        onClose();
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="p-0 border-0 max-w-lg">
        <DialogHeader className="p-4 hidden">
          <DialogTitle>Ambil Foto</DialogTitle>
        </DialogHeader>
        <div className="relative">
          <video ref={videoRef} className="w-full h-auto rounded-t-lg" playsInline muted autoPlay/>
          <div className="absolute inset-0 bg-black/10 rounded-t-lg"></div>
        </div>
        {hasCameraPermission === false && (
          <div className="p-4">
            <Alert variant="destructive">
              <AlertTitle>Akses Kamera Diperlukan</AlertTitle>
              <AlertDescription>
                Mohon izinkan akses kamera untuk menggunakan fitur ini.
              </AlertDescription>
            </Alert>
          </div>
        )}
        <DialogFooter className="bg-background rounded-b-lg p-4">
          <Button onClick={handleCapture} size="lg" className="w-full font-bold" disabled={!hasCameraPermission}>
            <Zap className="mr-2" />
            Tangkap Vibe
          </Button>
        </DialogFooter>
        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </DialogContent>
    </Dialog>
  );
}
