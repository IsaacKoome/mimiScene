'use client';

import { Settings, Grid, Heart, Bookmark, Film } from 'lucide-react';
import { useState } from 'react';

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState('movies');

  const myMovies = [
    { id: '1', title: 'Action Scene', template: 'Action Hero' },
    { id: '2', title: 'Noir Vibes', template: 'Sci-Fi Noir' },
    { id: '3', title: 'Dragon Rider', template: 'Epic Fantasy' },
  ];

  return (
    <div className="max-w-4xl mx-auto p-6 animate-in fade-in duration-500">
      {/* Profile Header */}
      <header className="flex flex-col items-center md:flex-row md:items-start gap-8 mb-12">
        <div className="w-32 h-32 bg-gradient-to-br from-red-600 to-orange-600 rounded-full flex items-center justify-center text-4xl font-black border-4 border-zinc-900 shadow-xl">
          I
        </div>
        
        <div className="flex-1 text-center md:text-left">
          <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
            <h1 className="text-2xl font-bold tracking-tight">@isaac_creator</h1>
            <button className="bg-zinc-800 hover:bg-zinc-700 px-6 py-2 rounded-lg font-bold text-sm transition-colors">
              Edit Profile
            </button>
            <Settings className="w-6 h-6 text-zinc-500 cursor-pointer hover:text-white transition-colors self-center" />
          </div>
          
          <div className="flex justify-center md:justify-start gap-8 mb-6">
            <div className="text-center md:text-left">
              <span className="block font-black text-xl">12</span>
              <span className="text-zinc-500 text-sm">Movies</span>
            </div>
            <div className="text-center md:text-left">
              <span className="block font-black text-xl">1.2k</span>
              <span className="text-zinc-500 text-sm">Followers</span>
            </div>
            <div className="text-center md:text-left">
              <span className="block font-black text-xl">450</span>
              <span className="text-zinc-500 text-sm">Following</span>
            </div>
          </div>
          
          <p className="max-w-md text-zinc-400">
            Filmmaker & AI Enthusiast. Turning my everyday life into cinematic masterpieces with mimiScene. 🎬✨
          </p>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex border-b border-zinc-800 mb-6">
        <button 
          onClick={() => setActiveTab('movies')}
          className={`flex-1 py-4 flex items-center justify-center gap-2 border-b-2 transition-colors ${
            activeTab === 'movies' ? 'border-red-600 text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <Grid className="w-4 h-4" />
          <span className="font-bold text-sm uppercase tracking-widest">My Movies</span>
        </button>
        <button 
          onClick={() => setActiveTab('likes')}
          className={`flex-1 py-4 flex items-center justify-center gap-2 border-b-2 transition-colors ${
            activeTab === 'likes' ? 'border-red-600 text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span className="font-bold text-sm uppercase tracking-widest">Liked</span>
        </button>
      </div>

      {/* Movie Grid */}
      <div className="grid grid-cols-3 gap-1 md:gap-4">
        {myMovies.map((movie) => (
          <div key={movie.id} className="aspect-[9/16] bg-zinc-900 rounded-sm md:rounded-xl relative group cursor-pointer overflow-hidden border border-zinc-800">
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10">
              <span className="text-[10px] font-black uppercase bg-red-600 px-2 py-1 rounded">
                {movie.template}
              </span>
            </div>
            {/* Placeholder for video thumbnail */}
            <div className="w-full h-full flex items-center justify-center text-zinc-800">
               <Film className="w-12 h-12" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
