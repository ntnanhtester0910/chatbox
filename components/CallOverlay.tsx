import React, { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';
import Avatar from './Avatar';
import Button from './Button';
import { CallStatus } from '../types';

const CallOverlay: React.FC = () => {
  const { state, dispatch } = useStore();
  const { call } = state;
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (call.status === CallStatus.CONNECTED) {
        interval = setInterval(() => setDuration(d => d + 1), 1000);
    } else {
        setDuration(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [call.status]);

  if (call.status === CallStatus.IDLE || call.status === CallStatus.ENDED) return null;

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleEndCall = () => {
      dispatch({ type: 'SET_CALL_STATUS', payload: CallStatus.ENDED });
      setTimeout(() => dispatch({ type: 'SET_CALL_STATUS', payload: CallStatus.IDLE }), 1000);
  };

  const handleAnswer = () => {
      dispatch({ type: 'SET_CALL_STATUS', payload: CallStatus.CONNECTED });
  };

  return (
    <div className="fixed inset-0 z-50 bg-gray-900/95 flex flex-col items-center justify-center text-white backdrop-blur-sm animate-fade-in">
      
      {/* Background Video Placeholder */}
      {call.status === CallStatus.CONNECTED && call.isVideo && (
          <div className="absolute inset-0 opacity-40">
             <img src="https://picsum.photos/seed/callbg/1000/1000" className="w-full h-full object-cover" alt="call bg" />
          </div>
      )}

      {/* Main Content */}
      <div className="z-10 flex flex-col items-center space-y-8 w-full max-w-md p-6">
        
        {/* User Info */}
        <div className="flex flex-col items-center animate-bounce-short">
            <div className="p-1 rounded-full border-4 border-white/20 shadow-[0_0_30px_rgba(255,255,255,0.3)]">
                <Avatar user={call.caller} size="xl" showStatus={false} />
            </div>
            <h2 className="mt-4 text-3xl font-bold tracking-wide">{call.caller?.username}</h2>
            <p className="text-white/70 mt-1 text-lg">
                {call.status === CallStatus.INCOMING ? 'Incoming Call...' : 
                 call.status === CallStatus.CALLING ? 'Calling...' : 
                 formatTime(duration)}
            </p>
        </div>

        {/* Local Video Preview (Mini) */}
        {call.status === CallStatus.CONNECTED && call.isVideo && !call.isCameraOff && (
            <div className="absolute top-4 right-4 w-32 h-48 bg-black rounded-xl overflow-hidden shadow-2xl border-2 border-white/30">
                <img src="https://picsum.photos/seed/me/200/300" className="w-full h-full object-cover transform scale-x-[-1]" alt="me" />
            </div>
        )}

        {/* Controls */}
        <div className="flex items-center gap-6 mt-10">
            {call.status === CallStatus.INCOMING ? (
                <>
                    <Button 
                        variant="danger" 
                        size="lg" 
                        className="rounded-full w-16 h-16 flex items-center justify-center animate-pulse"
                        onClick={handleEndCall}
                    >
                         <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </Button>
                    <Button 
                        variant="primary" 
                        size="lg" 
                        className="rounded-full w-16 h-16 flex items-center justify-center bg-green-500 hover:bg-green-600 animate-bounce"
                        onClick={handleAnswer}
                    >
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                    </Button>
                </>
            ) : (
                <>
                    <button 
                        onClick={() => dispatch({type: 'TOGGLE_MUTE'})}
                        className={`p-4 rounded-full transition-all ${call.isMuted ? 'bg-white text-gray-900' : 'bg-white/20 text-white hover:bg-white/30'}`}
                    >
                        {/* Mute Icon */}
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={call.isMuted ? "M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" : "M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"} /></svg>
                    </button>
                    
                    <Button 
                        variant="danger" 
                        size="lg" 
                        className="rounded-full w-20 h-20 flex items-center justify-center shadow-red-500/50"
                        onClick={handleEndCall}
                    >
                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M5 3a2 2 0 00-2 2v1c0 8.284 6.716 15 15 15h1a2 2 0 002-2v-3.28a1 1 0 00-.684-.948l-4.493-1.498a1 1 0 00-1.21.502l-1.13 2.257a11.042 11.042 0 01-5.516-5.516l2.257-1.13a1 1 0 00.502-1.21l-1.498-4.493A1 1 0 0010.28 2H6z" /></svg>
                    </Button>

                    <button 
                         onClick={() => dispatch({type: 'TOGGLE_CAMERA'})}
                         className={`p-4 rounded-full transition-all ${call.isCameraOff ? 'bg-white text-gray-900' : 'bg-white/20 text-white hover:bg-white/30'}`}
                    >
                        {/* Camera Icon */}
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={call.isCameraOff ? "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z M3 3l18 18" : "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"} /></svg>
                    </button>
                </>
            )}
        </div>

      </div>
    </div>
  );
};

export default CallOverlay;