import Feed from '@/components/Feed';
import { PlusCircle } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="relative h-full w-full bg-black">
      {/* Sticky Top Bar */}
      <div className="absolute top-0 left-0 right-0 z-20 p-6 flex justify-between items-center bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
        <h1 className="text-2xl font-black tracking-tighter text-white pointer-events-auto">mimiScene</h1>
        <Link 
          href="/create" 
          className="pointer-events-auto flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-full font-bold text-xs hover:bg-red-700 transition-colors shadow-lg shadow-red-600/20"
        >
          <PlusCircle className="w-4 h-4" />
          CREATE
        </Link>
      </div>

      {/* Main Social Feed */}
      <div className="h-full w-full max-w-lg mx-auto border-x border-zinc-900">
        <Feed />
      </div>
    </div>
  );
}
