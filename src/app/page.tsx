import VibeCheckr from "@/components/vibe-checkr";
import { Sparkles } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="flex items-center gap-2 mb-8">
        <Sparkles className="w-8 h-8 text-primary" />
        <h1 className="font-headline text-4xl font-bold text-center">
          VibeChecker
        </h1>
      </div>
      <VibeCheckr />
    </div>
  );
}
