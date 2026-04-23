'use client';

import { useState, useEffect } from 'react';
import CameraCapture from '@/components/CameraCapture';
import { Film, ChevronRight, Loader2, CheckCircle2, AlertCircle, PlusSquare } from 'lucide-react';
import axios from 'axios';

type Step = 'template' | 'capture' | 'processing' | 'done';

export default function CreatePage() {
  const [step, setStep] = useState<Step>('template');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const templates = [
    { id: 'action_hero', name: 'Action Hero', description: 'Explosive stunts and heroic poses' },
    { id: 'sci_fi_noir', name: 'Sci-Fi Noir', description: 'Rainy neon streets and mystery' },
    { id: 'epic_fantasy', name: 'Epic Fantasy', description: 'Dragons, swords, and magic' },
  ];

  // Polling for job status
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (step === 'processing' && jobId) {
      interval = setInterval(async () => {
        try {
          const res = await axios.get(`http://localhost:8000/api/status/${jobId}`);
          if (res.data.status === 'completed') {
            setResultUrl(res.data.result_url);
            setStep('done');
            clearInterval(interval);
          } else if (res.data.status === 'failed') {
            setError(res.data.error || "Processing failed");
            setStep('capture');
            clearInterval(interval);
          } else {
            setProgress(res.data.progress || 0);
          }
        } catch (err) {
          console.error("Polling error:", err);
        }
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [step, jobId]);

  const handleTemplateSelect = (id: string) => {
    setSelectedTemplate(id);
    setStep('capture');
    setError(null);
  };

  const handleCapture = async (blob: Blob) => {
    setStep('processing');
    setError(null);
    setProgress(10);
    
    const formData = new FormData();
    formData.append('file', blob, 'capture.mp4');
    formData.append('template_id', selectedTemplate!);

    try {
      const response = await axios.post('http://localhost:8000/api/upload', formData, {
        params: { template_id: selectedTemplate }
      });
      setJobId(response.data.job_id);
    } catch (err) {
      console.error("Upload failed:", err);
      setError("Failed to upload video. Please ensure the backend server is running.");
      setStep('capture');
    }
  };

  return (
    <div className="flex flex-col min-h-full max-w-2xl mx-auto p-6">
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight mb-2">Create New Scene</h1>
        <div className="flex gap-2">
          {['template', 'capture', 'done'].map((s, i) => (
            <div 
              key={s} 
              className={`h-1 flex-1 rounded-full ${
                (step === s || (step === 'processing' && s === 'done')) ? 'bg-red-600' : 'bg-zinc-800'
              }`}
            ></div>
          ))}
        </div>
      </header>

      {error && (
        <div className="mb-6 p-4 bg-red-900/20 border border-red-900/50 rounded-xl flex items-center gap-3 text-red-200">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {step === 'template' && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h2 className="text-xl font-bold mb-4">Choose a Template</h2>
          <div className="grid gap-4">
            {templates.map((t) => (
              <button
                key={t.id}
                onClick={() => handleTemplateSelect(t.id)}
                className="flex items-center justify-between p-4 rounded-xl border border-zinc-800 bg-zinc-900 hover:border-red-600 transition-colors group text-left"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-zinc-800 rounded-lg flex items-center justify-center group-hover:bg-red-600/20 transition-colors">
                    <Film className="w-6 h-6 text-zinc-400 group-hover:text-red-600 transition-colors" />
                  </div>
                  <div>
                    <h3 className="font-bold">{t.name}</h3>
                    <p className="text-sm text-zinc-500">{t.description}</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-zinc-700 group-hover:text-white transition-colors" />
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 'capture' && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <button 
            onClick={() => setStep('template')}
            className="text-sm text-zinc-500 hover:text-white mb-4"
          >
            ← Back to templates
          </button>
          
          <div className="flex flex-col gap-8">
            <CameraCapture onCapture={handleCapture} />
            
            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-zinc-800"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-black px-2 text-zinc-500 font-bold tracking-widest">OR</span>
              </div>
            </div>

            <div className="flex flex-col items-center gap-4 p-6 border-2 border-dashed border-zinc-800 rounded-2xl hover:border-red-600 transition-colors cursor-pointer group relative">
              <input 
                type="file" 
                accept="video/*,image/*" 
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleCapture(file);
                }}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <div className="w-12 h-12 bg-zinc-900 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <PlusSquare className="w-6 h-6 text-zinc-400 group-hover:text-red-600" />
              </div>
              <div className="text-center">
                <p className="font-bold">Upload from Device</p>
                <p className="text-sm text-zinc-500">Pick a video or photo to transform</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {step === 'processing' && (
        <div className="flex flex-col items-center justify-center flex-1 py-12 animate-in fade-in duration-500">
          <div className="relative mb-8">
            <Loader2 className="w-16 h-16 text-red-600 animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center font-bold text-xs">
              {progress}%
            </div>
          </div>
          <h2 className="text-2xl font-bold mb-2">AI is working its magic...</h2>
          <p className="text-zinc-500 text-center max-w-xs">
            We're transforming your face into the {selectedTemplate?.replace('_', ' ')} template. This may take a minute.
          </p>
        </div>
      )}

      {step === 'done' && (
        <div className="flex flex-col items-center justify-center flex-1 py-12 animate-in zoom-in duration-500 text-center">
          <div className="w-20 h-20 bg-green-600/20 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Your Movie is Ready!</h2>
          <p className="text-zinc-500 mb-8">
            The transformation is complete. You can now view and share your scene.
          </p>
          <div className="w-full aspect-[9/16] bg-zinc-900 rounded-2xl mb-8 overflow-hidden border border-zinc-800">
            {resultUrl && (
              <video 
                src={resultUrl} 
                controls 
                autoPlay 
                loop 
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <div className="flex gap-4 w-full">
            <button 
              onClick={() => {
                setStep('template');
                setResultUrl(null);
                setJobId(null);
              }}
              className="flex-1 bg-zinc-800 text-white py-4 rounded-xl font-bold"
            >
              CREATE ANOTHER
            </button>
            <button className="flex-1 bg-white text-black py-4 rounded-xl font-bold">
              SHARE SCENE
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
