import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Volume2, Loader2 } from 'lucide-react';
import { connectLiveSession, createPCM16Blob, decodeAudioData, decodeAudio } from '../services/geminiService';

const VoiceAssistant: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'error'>('disconnected');
  const [visualizerData, setVisualizerData] = useState<number[]>(new Array(5).fill(10));
  
  // Refs for audio handling
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const outputNodeRef = useRef<GainNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  
  // Visualizer loop ref
  const visualizerRef = useRef<number>(0);

  const startSession = async () => {
    try {
        setStatus('connecting');
        
        // 1. Setup Audio Contexts
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const inputContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        
        // 2. Get Microphone Stream
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;

        // 3. Connect to Gemini Live
        const sessionPromise = connectLiveSession({
            onOpen: () => {
                setStatus('connected');
                setIsActive(true);
                
                // Start sending audio
                const source = inputContext.createMediaStreamSource(stream);
                const processor = inputContext.createScriptProcessor(4096, 1, 1);
                processorRef.current = processor;

                processor.onaudioprocess = (e) => {
                    const inputData = e.inputBuffer.getChannelData(0);
                    const pcmBlob = createPCM16Blob(inputData);
                    sessionPromise.then(session => {
                        session.sendRealtimeInput({ media: pcmBlob });
                    });
                };
                
                source.connect(processor);
                processor.connect(inputContext.destination);
            },
            onMessage: async (msg) => {
                // Handle incoming audio
                const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
                if (audioData && audioContextRef.current) {
                    const ctx = audioContextRef.current;
                    outputNodeRef.current = ctx.createGain();
                    outputNodeRef.current.connect(ctx.destination);
                    
                    nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
                    
                    const audioBuffer = await decodeAudioData(
                        decodeAudio(audioData),
                        ctx
                    );

                    const source = ctx.createBufferSource();
                    source.buffer = audioBuffer;
                    source.connect(outputNodeRef.current);
                    source.start(nextStartTimeRef.current);
                    nextStartTimeRef.current += audioBuffer.duration;
                }
            },
            onError: (e) => {
                console.error("Live API Error", e);
                setStatus('error');
                stopSession();
            },
            onClose: () => {
                console.log("Session closed");
                stopSession();
            }
        });

    } catch (e) {
        console.error("Failed to start voice session", e);
        setStatus('error');
    }
  };

  const stopSession = () => {
    setIsActive(false);
    setStatus('disconnected');
    
    // Clean up audio nodes
    if (processorRef.current) {
        processorRef.current.disconnect();
        processorRef.current = null;
    }
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }
    if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
    }
    nextStartTimeRef.current = 0;
  };

  // Simple visualizer effect
  useEffect(() => {
    if (isActive) {
        const animate = () => {
            setVisualizerData(prev => prev.map(() => Math.random() * 20 + 10));
            visualizerRef.current = requestAnimationFrame(animate);
        };
        animate();
    } else {
        cancelAnimationFrame(visualizerRef.current);
        setVisualizerData(new Array(5).fill(4));
    }
    return () => cancelAnimationFrame(visualizerRef.current);
  }, [isActive]);


  return (
    <div className="flex flex-col items-center justify-center h-full space-y-8 animate-in fade-in duration-500">
        <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-gray-800">Voice Assistant</h2>
            <p className="text-gray-500 max-w-md">Talk to the SRM Central AI to get updates on stock, production status, or employee whereabouts.</p>
        </div>

        <div className="relative">
            {/* Ripple Effects */}
            {isActive && (
                <>
                    <div className="absolute inset-0 bg-red-100 rounded-full animate-ping opacity-20 duration-1000 delay-75"></div>
                    <div className="absolute inset-0 bg-orange-100 rounded-full animate-ping opacity-20 duration-1000 delay-300"></div>
                </>
            )}
            
            <button
                onClick={isActive ? stopSession : startSession}
                className={`relative z-10 w-32 h-32 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 ${
                    isActive 
                    ? 'bg-gradient-to-br from-srm-red to-red-600 scale-110' 
                    : 'bg-white hover:bg-gray-50 text-gray-800'
                }`}
            >
                {status === 'connecting' ? (
                    <Loader2 size={48} className="animate-spin text-srm-red" />
                ) : isActive ? (
                    <Mic size={48} className="text-white" />
                ) : (
                    <MicOff size={48} className="text-gray-400" />
                )}
            </button>
        </div>

        {/* Visualizer */}
        <div className="h-12 flex items-end gap-1">
            {visualizerData.map((h, i) => (
                <div 
                    key={i} 
                    className={`w-3 rounded-full transition-all duration-100 ${isActive ? 'bg-srm-orange' : 'bg-gray-200'}`}
                    style={{ height: `${h}px` }}
                />
            ))}
        </div>

        <div className="bg-white px-6 py-3 rounded-full shadow-sm border border-gray-100 text-sm font-medium text-gray-600 flex items-center gap-2">
            {status === 'connected' ? (
                <><span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> Listening...</>
            ) : status === 'connecting' ? (
                <><span className="w-2 h-2 rounded-full bg-yellow-500" /> Connecting...</>
            ) : (
                <><span className="w-2 h-2 rounded-full bg-gray-300" /> Tap microphone to start</>
            )}
        </div>
        
        {status === 'error' && (
             <p className="text-red-500 text-sm">Connection failed. Check your microphone permissions.</p>
        )}
    </div>
  );
};

export default VoiceAssistant;