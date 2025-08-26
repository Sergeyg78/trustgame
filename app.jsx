import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { WagmiConfig, createConfig } from 'wagmi';
import { ConnectKitProvider, ConnectKitButton, getDefaultConfig } from 'connectkit';
import { polygonMumbai, sepolia } from 'wagmi/chains';
const WalletConnection = window.WalletConnection;
const GameInterface = window.GameInterface;
const ReputationSystem = window.ReputationSystem;
const NFTBadgeSystem = window.NFTBadgeSystem;
const GameHistory = window.GameHistory;
// Define Intuition Testnet
const intuitionTestnet = {
  id: 1025,
  name: 'Intuition Testnet',
  network: 'intuition',
  nativeCurrency: {
    decimals: 18,
    name: 'TRUST',
    symbol: 'TRUST',
  },
  rpcUrls: {
    default: {
      http: ['https://rpc.intuition.systems'],
    },
    public: {
      http: ['https://rpc.intuition.systems'],
    },
  },
  blockExplorers: {
    default: {
      name: 'Intuition Explorer',
      url: 'https://testnet.explorer.intuition.systems',
    },
  },
  testnet: true,
};

const config = createConfig(
  getDefaultConfig({
    appName: 'TRUST Game',
    appDescription: 'Blockchain-based behavioral economics game exploring trust and reciprocity',
    appUrl: 'https://trustgame.intuition.systems',
    appIcon: 'https://trustgame.intuition.systems/icon.png',
    walletConnectProjectId: process.env.REACT_APP_WC_PROJECT_ID || '2b26c45f0123456789abcdef12345678',
    chains: [intuitionTestnet, sepolia],
  })
);

function App() {
  const [activeTab, setActiveTab] = useState('game');
  const [gameState, setGameState] = useState({
    currentRound: 0,
    totalRounds: 5,
    isGameActive: false,
    gameId: null,
    playerRole: null, // 'trustor' or 'trustee'
    playerTokens: 100,
    roundData: [],
    hiddenMultiplier: null,
    hiddenReputationScore: 0,
    gameComplete: false,
    winner: null,
    trustworthyBadgeEligible: false
  });

  const [aiOpponent, setAIOpponent] = useState({
    tokens: 100,
    strategy: 'random', // 'aggressive', 'conservative', 'random', 'reciprocal'
    trustLevel: 0.5
  });

  useEffect(() => {
    // Initialize game state
    const newGameId = `game_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setGameState(prev => ({
      ...prev,
      gameId: newGameId
    }));
  }, []);

  const startNewGame = () => {
    const newGameId = `game_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setGameState({
      currentRound: 0,
      totalRounds: 5,
      isGameActive: true,
      gameId: newGameId,
      playerRole: null,
      playerTokens: 100,
      roundData: [],
      hiddenMultiplier: null,
      hiddenReputationScore: 0,
      gameComplete: false,
      winner: null,
      trustworthyBadgeEligible: false
    });
    setAIOpponent({
      tokens: 100,
      strategy: ['aggressive', 'conservative', 'random', 'reciprocal'][Math.floor(Math.random() * 4)],
      trustLevel: Math.random()
    });
  };

  const selectRole = (role) => {
    setGameState(prev => ({
      ...prev,
      playerRole: role,
      currentRound: 1
    }));
  };

  const playRound = (playerAction) => {
    if (gameState.currentRound > gameState.totalRounds) return;

    // Generate hidden multiplier for this round
    const hiddenMultiplier = 1.5 + Math.random() * 2; // 1.5x to 3.5x
    
    // AI decision based on strategy
    let aiAction = 0;
    const { strategy, trustLevel } = aiOpponent;
    
    if (gameState.playerRole === 'trustor') {
      // Player sends, AI receives and decides how much to return
      const tokensReceived = playerAction * hiddenMultiplier;
      
      switch (strategy) {
        case 'aggressive':
          aiAction = Math.floor(tokensReceived * 0.2); // Returns 20%
          break;
        case 'conservative':
          aiAction = Math.floor(tokensReceived * 0.6); // Returns 60%
          break;
        case 'reciprocal':
          aiAction = Math.floor(tokensReceived * (playerAction / 50)); // Matches player's trust level
          break;
        default:
          aiAction = Math.floor(tokensReceived * Math.random()); // Random
      }
    } else {
      // AI sends, player receives
      switch (strategy) {
        case 'aggressive':
          aiAction = Math.floor(aiOpponent.tokens * 0.8); // Sends 80%
          break;
        case 'conservative':
          aiAction = Math.floor(aiOpponent.tokens * 0.3); // Sends 30%
          break;
        default:
          aiAction = Math.floor(aiOpponent.tokens * Math.random()); // Random
      }
    }

    // Calculate round results
    const roundData = {
      round: gameState.currentRound,
      playerAction,
      aiAction,
      hiddenMultiplier,
      playerRole: gameState.playerRole,
      tokensMultiplied: gameState.playerRole === 'trustor' ? playerAction * hiddenMultiplier : aiAction * hiddenMultiplier,
      playerTokensChange: 0,
      aiTokensChange: 0,
      timestamp: Date.now()
    };

    if (gameState.playerRole === 'trustor') {
      // Player sends tokens, receives back from AI
      roundData.playerTokensChange = -playerAction + aiAction;
      roundData.aiTokensChange = playerAction * hiddenMultiplier - aiAction;
    } else {
      // AI sends tokens, player decides how much to return
      const tokensReceived = aiAction * hiddenMultiplier;
      roundData.playerTokensChange = tokensReceived - playerAction;
      roundData.aiTokensChange = -aiAction + playerAction;
    }

    // Update reputation score (hidden)
    const trustRatio = gameState.playerRole === 'trustor' 
      ? playerAction / gameState.playerTokens 
      : playerAction / (aiAction * hiddenMultiplier);
    
    const reputationIncrease = Math.max(0, trustRatio * 10);

    // Update game state
    const newRoundData = [...gameState.roundData, roundData];
    const newPlayerTokens = gameState.playerTokens + roundData.playerTokensChange;
    const newAITokens = aiOpponent.tokens + roundData.aiTokensChange;
    const newReputationScore = gameState.hiddenReputationScore + reputationIncrease;

    setGameState(prev => ({
      ...prev,
      currentRound: prev.currentRound + 1,
      roundData: newRoundData,
      playerTokens: newPlayerTokens,
      hiddenReputationScore: newReputationScore,
      gameComplete: prev.currentRound >= prev.totalRounds,
      trustworthyBadgeEligible: newReputationScore > 25 // Threshold for badge eligibility
    }));

    setAIOpponent(prev => ({
      ...prev,
      tokens: newAITokens,
      trustLevel: Math.min(1, prev.trustLevel + (trustRatio * 0.1)) // AI learns from player behavior
    }));

    // Check if game is complete
    if (gameState.currentRound >= gameState.totalRounds) {
      determineWinner(newRoundData, newReputationScore);
    }
  };

  const determineWinner = (finalRoundData, finalReputationScore) => {
    // Calculate total trust demonstrated
    const playerTrustScore = finalRoundData.reduce((total, round) => {
      if (round.playerRole === 'trustor') {
        return total + (round.playerAction / 100); // Normalize trust given
      } else {
        return total + (round.playerAction / (round.aiAction * round.hiddenMultiplier)); // Reciprocity
      }
    }, 0);

    const aiTrustScore = finalRoundData.reduce((total, round) => {
      if (round.playerRole === 'trustor') {
        return total + (round.aiAction / round.tokensMultiplied); // AI reciprocity
      } else {
        return total + (round.aiAction / 100); // AI trust given
      }
    }, 0);

    const winner = playerTrustScore > aiTrustScore ? 'player' : 'ai';
    
    setGameState(prev => ({
      ...prev,
      winner,
      gameComplete: true,
      trustworthyBadgeEligible: winner === 'player' && finalReputationScore > 25
    }));
  };

  return (
    <WagmiConfig config={config}>
      <ConnectKitProvider theme="midnight">
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900">
          {/* Header */}
          <div className="p-6 border-b border-purple-500/30 backdrop-blur-lg bg-black/20">
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-xl">👁️</span>
                </div>
                <div>
                  <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                    TRUST Game
                  </h1>
                  <p className="text-gray-300 text-sm lg:text-base">
                    Blockchain-based behavioral economics on Intuition Testnet
                  </p>
                </div>
              </div>
              
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setActiveTab('game')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                    activeTab === 'game'
                      ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/25'
                      : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50'
                  }`}
                >
                  🎮 Game
                </button>
                
                <button
                  onClick={() => setActiveTab('reputation')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                    activeTab === 'reputation'
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                      : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50'
                  }`}
                >
                  🏆 Reputation
                </button>
                
                <button
                  onClick={() => setActiveTab('badges')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                    activeTab === 'badges'
                      ? 'bg-green-600 text-white shadow-lg shadow-green-500/25'
                      : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50'
                  }`}
                >
                  🎖️ Badges
                </button>

                <button
                  onClick={() => setActiveTab('history')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                    activeTab === 'history'
                      ? 'bg-yellow-600 text-white shadow-lg shadow-yellow-500/25'
                      : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50'
                  }`}
                >
                  📊 History
                </button>
                
                <ConnectKitButton />
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="max-w-7xl mx-auto p-6">
            {activeTab === 'game' && (
              <GameInterface 
                gameState={gameState}
                aiOpponent={aiOpponent}
                onStartGame={startNewGame}
                onSelectRole={selectRole}
                onPlayRound={playRound}
              />
            )}
            
            {activeTab === 'reputation' && (
              <ReputationSystem gameState={gameState} />
            )}
            
            {activeTab === 'badges' && (
              <NFTBadgeSystem gameState={gameState} />
            )}

            {activeTab === 'history' && (
              <GameHistory gameState={gameState} />
            )}
          </div>
        </div>
      </ConnectKitProvider>
    </WagmiConfig>
  );
}

createRoot(document.getElementById('renderDiv')).render(<App />);