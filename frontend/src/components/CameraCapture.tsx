'use client';

import { useState, useRef, useEffect } from 'react';
import { Camera, RefreshCw, Square, CheckCircle, Video } from 'lucide-react';

interface CameraCaptureProps {
  onCapture: (blob: Blob) => void;
}

export default function CameraCapture({ onCapture }: CameraCaptureProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [timeLeft, setTimeLeft] = useState(5);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    async function startCamera() {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: true });
        setStream(s);
        if (videoRef.current) {
          videoRef.current.srcObject = s;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
      }
    }
    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startRecording = () => {
    if (!stream) return;

    const mediaRecorder = new MediaRecorder(stream);
    mediaRecorderRef.current = mediaRecorder;
    const chunks: Blob[] = [];

    mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/mp4' });
      setRecordedBlob(blob);
    };

    mediaRecorder.start();
    setIsRecording(true);
    setTimeLeft(5);

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          stopRecording();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const handleConfirm = () => {
    if (recordedBlob) {
      onCapture(recordedBlob);
    }
  };

  const handleReset = () => {
    setRecordedBlob(null);
    setTimeLeft(5);
  };

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto gap-6 p-4">
      <div className="relative aspect-[3/4] w-full bg-zinc-900 rounded-2xl overflow-hidden border-2 border-zinc-800">
        {!recordedBlob ? (
          <>
            <video 
              ref={videoRef} 
              autoPlay 
              muted 
              playsInline 
              className="w-full h-full object-cover"
            />
            {isRecording && (
              <div className="absolute top-4 right-4 bg-red-600 px-3 py-1 rounded-full text-sm font-bold animate-pulse flex items-center gap-2">
                <div className="w-2 h-2 bg-white rounded-full"></div>
                00:0{timeLeft}
              </div>
            )}
            <div className="absolute bottom-8 left-0 right-0 flex justify-center">
              {!isRecording ? (
                <button 
                  onClick={startRecording}
                  className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-black hover:scale-105 transition-transform"
                >
                  <div className="w-14 h-14 rounded-full border-2 border-black border-dashed flex items-center justify-center">
                    <Video className="w-6 h-6" />
                  </div>
                </button>
              ) : (
                <button 
                  onClick={stopRecording}
                  className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center text-white"
                >
                  <Square className="w-6 h-6 fill-current" />
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <video 
              src={URL.createObjectURL(recordedBlob)} 
              controls 
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-4 px-8">
              <button 
                onClick={handleReset}
                className="flex-1 bg-zinc-800 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                RETAKE
              </button>
              <button 
                onClick={handleConfirm}
                className="flex-1 bg-white text-black py-3 rounded-xl font-bold flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                USE VIDEO
              </button>
            </div>
          </>
        )}
      </div>
      
      <div className="text-center">
        <h4 className="font-bold text-lg">
          {!recordedBlob ? "Record a 5-second clip" : "Looking good!"}
        </h4>
        <p className="text-zinc-500 text-sm">
          {!recordedBlob 
            ? "Position your face clearly in the center." 
            : "Review your clip or try again if you're not satisfied."}
        </p>
      </div>
    </div>
  );
}
