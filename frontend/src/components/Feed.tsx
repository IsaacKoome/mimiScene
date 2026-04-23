'use client';

import { Heart, MessageCircle, Share2, Play, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import axios from 'axios';

interface Movie {
  id: string;
  title: string;
  author: string;
  template_id: string;
  result_url: string;
  likes: number;
  views: number;
}

export default function Feed() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFeed = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/feed');
      setMovies(res.data);
    } catch (err) {
      console.error("Failed to fetch feed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeed();
  }, []);

  const handleLike = async (id: string) => {
    try {
      const res = await axios.post(`http://localhost:8000/api/like/${id}`);
      setMovies(movies.map(m => m.id === id ? { ...m, likes: res.data.likes } : m));
    } catch (err) {
      console.error("Failed to like:", err);
    }
  };

  if (loading) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center gap-4 text-zinc-500">
        <Loader2 className="w-12 h-12 animate-spin text-red-600" />
        <p className="font-bold uppercase tracking-widest text-xs">Loading Trending Scenes...</p>
      </div>
    );
  }

  if (movies.length === 0) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center gap-4 text-zinc-500 p-12 text-center">
        <Play className="w-16 h-16 text-zinc-800" />
        <h3 className="text-xl font-bold text-white">No movies yet!</h3>
        <p>Be the first to create an AI masterpiece and claim the top spot on the feed.</p>
      </div>
    );
  }

  return (
    <div className="h-full w-full overflow-y-scroll snap-y snap-mandatory hide-scrollbar">
      {movies.map((movie) => (
        <div key={movie.id} className="h-full w-full snap-start relative bg-black border-b border-zinc-900">
          {/* Real Video Player */}
          <video 
            src={movie.result_url}
            autoPlay
            loop
            muted
            playsInline
            className="h-full w-full object-cover"
          />

          {/* Social Actions */}
          <div className="absolute right-4 bottom-24 flex flex-col gap-6 z-10">
            <button 
              onClick={() => handleLike(movie.id)}
              className="flex flex-col items-center gap-1 group"
            >
              <div className="p-3 bg-zinc-800/50 backdrop-blur-md rounded-full group-hover:bg-red-600/20 transition-colors">
                <Heart className="w-6 h-6 text-white group-hover:text-red-600 fill-current" />
              </div>
              <span className="text-xs font-bold shadow-sm">{movie.likes}</span>
            </button>
            
            <button className="flex flex-col items-center gap-1 group">
              <div className="p-3 bg-zinc-800/50 backdrop-blur-md rounded-full group-hover:bg-blue-600/20 transition-colors">
                <MessageCircle className="w-6 h-6 text-white group-hover:text-blue-600" />
              </div>
              <span className="text-xs font-bold">42</span>
            </button>
            
            <button className="flex flex-col items-center gap-1 group">
              <div className="p-3 bg-zinc-800/50 backdrop-blur-md rounded-full group-hover:bg-green-600/20 transition-colors">
                <Share2 className="w-6 h-6 text-white group-hover:text-green-600" />
              </div>
              <span className="text-xs font-bold">Share</span>
            </button>
          </div>

          {/* Info Overlay */}
          <div className="absolute bottom-6 left-6 right-16 z-10">
            <div className="flex items-center gap-2 mb-2">
                <div className="px-2 py-0.5 bg-red-600 rounded flex items-center gap-1">
                    <div className="w-1 h-1 bg-white rounded-full animate-pulse"></div>
                    <span className="text-[8px] font-black uppercase tracking-tighter text-white">Trending</span>
                </div>
                <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest bg-black/40 px-2 py-0.5 rounded backdrop-blur-sm">
                    {movie.template_id?.replace('_', ' ')}
                </span>
            </div>
            <p className="font-black text-2xl mb-1 uppercase tracking-tighter text-white drop-shadow-2xl">
              {movie.title}
            </p>
            <p className="text-zinc-300 text-sm drop-shadow-md">@{movie.author}</p>
          </div>
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent pointer-events-none"></div>
        </div>
      ))}
    </div>
  );
}
