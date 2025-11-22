import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { mockService } from '../services/mockServices';
import Button from '../components/Button';

const LoginPage: React.FC = () => {
  const { dispatch } = useStore();
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    setIsLoading(true);
    try {
      const user = await mockService.login(username);
      dispatch({ type: 'SET_USER', payload: user });
      
      // Trigger a fake incoming call after login for demo purposes
      mockService.simulateIncomingCall(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-xl animate-pop border-2 border-primary/10 relative overflow-hidden">
        
        {/* Decor */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/20 rounded-bl-full -mr-10 -mt-10" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/10 rounded-tr-full -ml-8 -mb-8" />

        <div className="relative text-center">
            <div className="text-6xl mb-2 animate-bounce-short inline-block">🐰</div>
            <h1 className="text-3xl font-bold text-primary mb-2">BannieFed Chat</h1>
            <p className="text-gray-500 mb-8">Join the cutest chat in the universe!</p>

            <form onSubmit={handleLogin} className="space-y-4">
                <div className="text-left">
                    <label className="block text-sm font-bold text-gray-700 mb-1 ml-1">Pick a username</label>
                    <input 
                        type="text" 
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="e.g. Bannie, CoolCat, Doggo..." 
                        className="w-full px-4 py-3 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-secondary focus:bg-white outline-none transition-all"
                    />
                </div>
                
                <Button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full py-4 text-lg shadow-primary/30 shadow-lg"
                >
                    {isLoading ? 'Hopping in...' : 'Let\'s Chat! 🚀'}
                </Button>
            </form>
            
            <p className="mt-6 text-xs text-gray-400">
                Hint: Try "Bannie" or "CoolCat"
            </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;