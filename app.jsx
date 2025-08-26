import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
const WalletConnection = window.WalletConnection;
const GameLobby = window.GameLobby;
const GameBoard = window.GameBoard;
const GameResults = window.GameResults;
const TrustGameContract = window.TrustGameContract;
function App() {
  const [account, setAccount] = useState(null);
  const [gameState, setGameState] = useState('lobby'); // lobby, playing, results
  const [currentGame, setCurrentGame] = useState(null);
  const [playerRole, setPlayerRole] = useState(null); // 'trustor' or 'trustee'
  const [gameContract, setGameContract] = useState(null);
  const [networkInfo, setNetworkInfo] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    if (account) {
      initializeContract();
      checkNetwork();
    }
  }, [account]);

  const initializeContract = async () => {
    try {
      const contract = new TrustGameContract();
      await contract.initialize();
      setGameContract(contract);
    } catch (error) {
      console.error('Contract initialization failed:', error);
    }
  };

  const checkNetwork = async () => {
    if (window.ethereum) {
      try {
        const chainId = await window.ethereum.request({ method: 'eth_chainId' });
        const INTUITION_TESTNET_ID = '0x16C7'; // 5831 in hex
        
        if (chainId !== INTUITION_TESTNET_ID) {
          try {
            await window.ethereum.request({
              method: 'wallet_switchEthereumChain',
              params: [{ chainId: INTUITION_TESTNET_ID }],
            });
          } catch (switchError) {
            if (switchError.code === 4902) {
              await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [{
                  chainId: INTUITION_TESTNET_ID,
                  chainName: 'Intuition Testnet',
                  nativeCurrency: {
                    name: 'TRUST',
                    symbol: 'TRUST',
                    decimals: 18
                  },
                  rpcUrls: ['https://rpc.testnet.intuition.team'],
                  blockExplorerUrls: ['https://explorer.testnet.intuition.team']
                }]
              });
            }
          }
        }
        
        setNetworkInfo({
          chainId,
          name: 'Intuition Testnet',
          currency: 'TRUST'
        });
      } catch (error) {
        console.error('Network check failed:', error);
      }
    }
  };

  const handleWalletConnect = (walletAccount) => {
    setAccount(walletAccount);
    setGameState('lobby');
  };

  const handleGameStart = (role, gameData) => {
    setPlayerRole(role);
    setCurrentGame(gameData);
    setGameState('playing');
  };

  const handleGameEnd = (results) => {
    setCurrentGame({ ...currentGame, results });
    setGameState('results');
  };

  const handleBackToLobby = () => {
    setGameState('lobby');
    setCurrentGame(null);
    setPlayerRole(null);
  };

  const renderHeader = () => (
    <div className="glass-morphism border-b border-white/20 p-6">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-green-400 bg-clip-text text-transparent animate-gradient">
            🤝 TRUST Game
          </h1>
          <p className="text-gray-300 mt-1">
            Blockchain-based behavioral economics • Explore trust & reciprocity
          </p>
        </div>
        
        {account && (
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-3">
              <div className="text-sm text-gray-300">
                {account.slice(0, 6)}...{account.slice(-4)}
              </div>
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
            </div>
            {networkInfo && (
              <div className="text-xs text-gray-400">
                {networkInfo.name} • {networkInfo.currency}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  const renderContent = () => {
    if (!account) {
      return <WalletConnection onConnect={handleWalletConnect} isConnecting={isConnecting} setIsConnecting={setIsConnecting} />;
    }

    switch (gameState) {
      case 'lobby':
        return (
          <GameLobby
            account={account}
            gameContract={gameContract}
            onGameStart={handleGameStart}
          />
        );
      case 'playing':
        return (
          <GameBoard
            account={account}
            gameContract={gameContract}
            currentGame={currentGame}
            playerRole={playerRole}
            onGameEnd={handleGameEnd}
          />
        );
      case 'results':
        return (
          <GameResults
            account={account}
            gameContract={gameContract}
            gameData={currentGame}
            onBackToLobby={handleBackToLobby}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      {renderHeader()}
      <div className="max-w-6xl mx-auto p-6">
        {renderContent()}
      </div>
      
      {/* Background Animation */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-10 w-32 h-32 bg-blue-500/10 rounded-full animate-float"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-purple-500/10 rounded-full animate-float" style={{animationDelay: '2s'}}></div>
        <div className="absolute bottom-20 left-1/4 w-40 h-40 bg-green-500/10 rounded-full animate-float" style={{animationDelay: '4s'}}></div>
      </div>
    </div>
  );
}

createRoot(document.getElementById('renderDiv')).render(<App />);