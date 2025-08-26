import React, { useState } from 'react';
import { useAccount, useConnect, useDisconnect, useNetwork, useSwitchNetwork } from 'wagmi';
import { ConnectKitButton } from 'connectkit';

const WalletConnection = () => {
  const { address, isConnected } = useAccount();
  const { chain } = useNetwork();
  const { switchNetwork } = useSwitchNetwork();
  const [isNetworkSupported, setIsNetworkSupported] = useState(true);

  React.useEffect(() => {
    if (chain && chain.id !== 1025) {
      setIsNetworkSupported(false);
    } else {
      setIsNetworkSupported(true);
    }
  }, [chain]);

  const switchToIntuition = () => {
    if (switchNetwork) {
      switchNetwork(1025);
    }
  };

  if (!isConnected) {
    return (
      <div className="glass-morphism rounded-xl p-8 max-w-md mx-auto">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">🔗</span>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Connect Your Wallet</h2>
          <p className="text-gray-300 mb-6">
            Connect your EVM-compatible wallet to start playing the TRUST Game
          </p>
          <ConnectKitButton />
        </div>
      </div>
    );
  }

  if (!isNetworkSupported) {
    return (
      <div className="glass-morphism rounded-xl p-8 max-w-md mx-auto">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-r from-red-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">⚠️</span>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Wrong Network</h2>
          <p className="text-gray-300 mb-6">
            Please switch to Intuition Testnet to play the TRUST Game
          </p>
          <button
            onClick={switchToIntuition}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 shadow-lg shadow-purple-500/25"
          >
            Switch to Intuition Testnet
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-morphism rounded-xl p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center">
            <span className="text-white text-sm">✓</span>
          </div>
          <div>
            <p className="text-white font-medium">Connected to Intuition Testnet</p>
            <p className="text-gray-400 text-sm">{address?.slice(0, 6)}...{address?.slice(-4)}</p>
          </div>
        </div>
        <ConnectKitButton />
      </div>
    </div>
  );
};

export default WalletConnection;
window.WalletConnection = WalletConnection;