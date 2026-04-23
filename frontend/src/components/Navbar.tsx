import { Home, PlusSquare, User, Film } from 'lucide-react';
import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 bg-black border-t border-zinc-800 flex items-center justify-around z-50 md:top-0 md:left-0 md:bottom-0 md:w-20 md:h-full md:flex-col md:border-t-0 md:border-r">
      <div className="hidden md:flex items-center justify-center h-20">
        <Film className="w-8 h-8 text-red-600" />
      </div>
      
      <div className="flex w-full justify-around md:flex-col md:gap-8 md:items-center">
        <Link href="/" className="flex flex-col items-center gap-1 text-zinc-400 hover:text-white transition-colors">
          <Home className="w-6 h-6" />
          <span className="text-[10px] md:hidden">Home</span>
        </Link>
        
        <Link href="/create" className="flex flex-col items-center gap-1 text-zinc-400 hover:text-white transition-colors">
          <PlusSquare className="w-6 h-6" />
          <span className="text-[10px] md:hidden">Create</span>
        </Link>
        
        <Link href="/profile" className="flex flex-col items-center gap-1 text-zinc-400 hover:text-white transition-colors">
          <User className="w-6 h-6" />
          <span className="text-[10px] md:hidden">Profile</span>
        </Link>
      </div>
      
      <div className="hidden md:block h-20"></div>
    </nav>
  );
}
