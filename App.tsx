import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import LoginPage from './pages/LoginPage';
import ChatPage from './pages/ChatPage';
import CallOverlay from './components/CallOverlay';

const AppContent = () => {
  const { state } = useStore();

  return (
    <>
      <CallOverlay />
      {state.currentUser ? <ChatPage /> : <LoginPage />}
    </>
  );
};

const App = () => {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
};

export default App;