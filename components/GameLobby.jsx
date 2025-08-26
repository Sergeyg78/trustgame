import React, { useState, useEffect } from 'react';

function GameLobby({ account, gameContract, onGameStart }) {
  const [selectedRole, setSelectedRole] = useState(null);
  const [isStarting, setIsStarting] = useState(false);
  const [playerStats, setPlayerStats] = useState({ 
    gamesPlayed: 0, 
    winRate: 0, 
    totalBadges: 0 
  });

  useEffect(() => {
    loadPlayerStats();
  }, [account, gameContract]);

  const loadPlayerStats = async () => {
    if (!gameContract) return;
    
    try {
      const stats = await gameContract.getPlayerStats(account);
      setPlayerStats(stats);
    } catch (error) {
      console.error('Failed to load player stats:', error);
    }
  };

  const startGame = async () => {
    if (!selectedRole || !gameContract) return;
    
    setIsStarting(true);
    try {
      const gameData = await gameContract.createGame(selectedRole);
      onGameStart(selectedRole, gameData);
    } catch (error) {
      console.error('Failed to start game:', error);
      alert('Failed to start game. Please try again.');
    } finally {
      setIsStarting(false);
    }
  };

  const roleDescriptions = {
    trustor: {
      title: "Trustor (Player A)",
      icon: "💰",
      description: "You decide how many tokens to send to the Trustee. Your tokens will be multiplied by a hidden factor before being given to the Trustee.",
      strategy: "Send more to show trust, but the Trustee might not reciprocate"
    },
    trustee: {
      title: "Trustee (Player B)",
      icon: "🤲",
      description: "You receive tokens from the Trustor (multiplied by a hidden factor) and decide how many to return.",
      strategy: "Return more to build trust, but you could keep more for yourself"
    }
  };

  return (
    <div className="space-y-8">
      {/* Player Stats */}
      <div className="glass-morphism rounded-2xl p-6">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
          📊 Your Statistics
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-blue-500/20 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold text-blue-400">{playerStats.gamesPlayed}</div>
            <div className="text-sm text-gray-300">Games Played</div>
          </div>
          
          <div className="bg-green-500/20 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold text-green-400">{playerStats.winRate}%</div>
            <div className="text-sm text-gray-300">Win Rate</div>
          </div>
          
          <div className="bg-purple-500/20 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold text-purple-400">{playerStats.totalBadges}</div>
            <div className="text-sm text-gray-300">TRUSTworthy Badges</div>
          </div>
        </div>
      </div>

      {/* Role Selection */}
      <div className="glass-morphism rounded-2xl p-6">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
          🎭 Choose Your Role
        </h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {Object.entries(roleDescriptions).map(([role, info]) => (
            <div
              key={role}
              onClick={() => setSelectedRole(role)}
              className={`cursor-pointer rounded-xl p-6 border-2 transition-all duration-300 transform hover:scale-105 ${
                selectedRole === role
                  ? 'border-blue-400 bg-blue-500/20 shadow-lg shadow-blue-500/25'
                  : 'border-gray-600 bg-white/5 hover:border-gray-500'
              }`}
            >
              <div className="text-4xl mb-4">{info.icon}</div>
              <h3 className="text-xl font-bold text-white mb-3">{info.title}</h3>
              <p className="text-gray-300 mb-4 leading-relaxed">{info.description}</p>
              <div className="bg-white/10 rounded-lg p-3">
                <div className="text-sm font-medium text-yellow-400">Strategy:</div>
                <div className="text-sm text-gray-300">{info.strategy}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Game Rules */}
        <div className="bg-white/5 rounded-xl p-6 mb-8">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            📋 Game Rules
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-300">
            <div className="space-y-2">
              <div>• Game lasts exactly 5 rounds</div>
              <div>• AI opponent takes the opposite role</div>
              <div>• Tokens sent are multiplied by hidden factor</div>
            </div>
            <div className="space-y-2">
              <div>• Reputation score tracked secretly</div>
              <div>• Winner determined by trust demonstration</div>
              <div>• TRUSTworthy Badge NFT for winners</div>
            </div>
          </div>
        </div>

        {/* Start Game Button */}
        <div className="text-center">
          <button
            onClick={startGame}
            disabled={!selectedRole || isStarting}
            className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-12 py-4 rounded-xl font-bold text-xl transition-all duration-300 transform hover:scale-105"
          >
            {isStarting ? (
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 border-t-2 border-white rounded-full animate-spin"></div>
                Starting Game...
              </div>
            ) : (
              `🚀 Start Game as ${selectedRole ? roleDescriptions[selectedRole].title : 'Player'}`
            )}
          </button>
          
          {!selectedRole && (
            <p className="text-sm text-gray-400 mt-3">
              Please select a role to continue
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default GameLobby;
window.GameLobby = GameLobby;