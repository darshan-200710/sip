import { Target } from 'lucide-react';

export default function Header() {
  return (
    <header className="sticky top-0 z-30 flex h-auto items-center gap-4 border-b bg-background/95 px-4 py-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:px-6 no-print">
      <div className="flex items-center gap-3">
        <Target className="h-8 w-8 text-primary" />
        <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          WealthCompass
        </h1>
      </div>
    </header>
  );
}
