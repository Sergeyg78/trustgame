import React from 'react';

function WalletConnection({ onConnect, isConnecting, setIsConnecting }) {
  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      alert('Please install MetaMask to play the TRUST Game!');
      return;
    }

    setIsConnecting(true);
    try {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      });
      
      if (accounts.length > 0) {
        onConnect(accounts[0]);
      }
    } catch (error) {
      console.error('Wallet connection failed:', error);
      alert('Failed to connect wallet. Please try again.');
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center">
      <div className="glass-morphism rounded-3xl p-12 max-w-2xl mx-auto">
        <div className="text-8xl mb-8 animate-float">🤝</div>
        
        <h2 className="text-4xl font-bold text-white mb-6">
          Welcome to the TRUST Game
        </h2>
        
        <p className="text-xl text-gray-300 mb-8 leading-relaxed">
          Explore trust and reciprocity in this 5-round blockchain-based behavioral economics game. 
          Connect your wallet to start playing against our AI opponent.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white/5 rounded-xl p-6">
            <div className="text-3xl mb-3">🎮</div>
            <h3 className="font-bold text-white mb-2">5 Rounds</h3>
            <p className="text-sm text-gray-400">Fixed game length with strategic depth</p>
          </div>
          
          <div className="bg-white/5 rounded-xl p-6">
            <div className="text-3xl mb-3">🔒</div>
            <h3 className="font-bold text-white mb-2">On-Chain</h3>
            <p className="text-sm text-gray-400">Transparent game logic with hidden variables</p>
          </div>
          
          <div className="bg-white/5 rounded-xl p-6">
            <div className="text-3xl mb-3">🏆</div>
            <h3 className="font-bold text-white mb-2">NFT Rewards</h3>
            <p className="text-sm text-gray-400">Earn TRUSTworthy Badge for winning</p>
          </div>
        </div>
        
        <button
          onClick={connectWallet}
          disabled={isConnecting}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-12 py-4 rounded-xl font-bold text-xl transition-all duration-300 transform hover:scale-105 animate-pulse-glow"
        >
          {isConnecting ? (
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 border-t-2 border-white rounded-full animate-spin"></div>
              Connecting...
            </div>
          ) : (
            '🦊 Connect MetaMask'
          )}
        </button>
        
        <p className="text-sm text-gray-400 mt-6">
          Make sure you're on the Intuition Testnet
        </p>
      </div>
    </div>
  );
}

export default WalletConnection;
window.WalletConnection = WalletConnection;