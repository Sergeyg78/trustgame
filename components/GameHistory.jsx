import React, { useState } from 'react';

const GameHistory = ({ gameState }) => {
  const [selectedRound, setSelectedRound] = useState(null);

  if (gameState.roundData.length === 0) {
    return (
      <div className="glass-morphism rounded-xl p-8 text-center">
        <div className="w-20 h-20 bg-gray-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl">📊</span>
        </div>
        <h3 className="text-xl font-bold text-white mb-2">No Game History</h3>
        <p className="text-gray-300">
          Play some games to see your detailed performance history and analytics.
        </p>
      </div>
    );
  }

  const totalGamesPlayed = Math.ceil(gameState.roundData.length / 5);
  const totalTokensWon = gameState.roundData.reduce((sum, round) => sum + Math.max(0, round.playerTokensChange), 0);
  const totalTokensLost = gameState.roundData.reduce((sum, round) => sum + Math.max(0, -round.playerTokensChange), 0);
  const winRate = gameState.gameComplete && gameState.winner === 'player' ? 100 : 0;

  return (
    <div className="space-y-8">
      {/* Statistics Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="glass-morphism rounded-xl p-6 text-center">
          <div className="text-3xl font-bold text-purple-400 mb-2">{totalGamesPlayed}</div>
          <p className="text-gray-300 text-sm">Games Played</p>
        </div>
        
        <div className="glass-morphism rounded-xl p-6 text-center">
          <div className="text-3xl font-bold text-green-400 mb-2">{totalTokensWon}</div>
          <p className="text-gray-300 text-sm">Tokens Won</p>
        </div>
        
        <div className="glass-morphism rounded-xl p-6 text-center">
          <div className="text-3xl font-bold text-red-400 mb-2">{totalTokensLost}</div>
          <p className="text-gray-300 text-sm">Tokens Lost</p>
        </div>
        
        <div className="glass-morphism rounded-xl p-6 text-center">
          <div className="text-3xl font-bold text-yellow-400 mb-2">{winRate.toFixed(0)}%</div>
          <p className="text-gray-300 text-sm">Win Rate</p>
        </div>
      </div>

      {/* Round History */}
      <div className="glass-morphism rounded-xl p-6">
        <h3 className="text-xl font-bold text-white mb-6">🎯 Round-by-Round Performance</h3>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-600">
                <th className="text-left text-gray-300 py-3">Round</th>
                <th className="text-left text-gray-300 py-3">Role</th>
                <th className="text-left text-gray-300 py-3">Your Action</th>
                <th className="text-left text-gray-300 py-3">AI Action</th>
                <th className="text-left text-gray-300 py-3">Multiplier</th>
                <th className="text-left text-gray-300 py-3">Result</th>
                <th className="text-left text-gray-300 py-3">Trust Level</th>
              </tr>
            </thead>
            <tbody>
              {gameState.roundData.map((round, index) => {
                const trustLevel = round.playerRole === 'trustor' 
                  ? round.playerAction / 100 
                  : round.playerAction / (round.aiAction * round.hiddenMultiplier);
                
                return (
                  <tr 
                    key={index} 
                    className={`border-b border-gray-700/50 cursor-pointer transition-colors ${
                      selectedRound === index ? 'bg-purple-500/10' : 'hover:bg-gray-800/30'
                    }`}
                    onClick={() => setSelectedRound(selectedRound === index ? null : index)}
                  >
                    <td className="text-white py-3 font-bold">{round.round}</td>
                    <td className="py-3">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        round.playerRole === 'trustor' 
                          ? 'bg-purple-500/20 text-purple-400' 
                          : 'bg-blue-500/20 text-blue-400'
                      }`}>
                        {round.playerRole}
                      </span>
                    </td>
                    <td className="text-purple-400 py-3 font-bold">{round.playerAction}</td>
                    <td className="text-cyan-400 py-3 font-bold">{round.aiAction}</td>
                    <td className="text-yellow-400 py-3 font-bold">
                      {gameState.gameComplete ? `${round.hiddenMultiplier.toFixed(2)}x` : '???'}
                    </td>
                    <td className={`py-3 font-bold ${round.playerTokensChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {round.playerTokensChange >= 0 ? '+' : ''}{round.playerTokensChange}
                    </td>
                    <td className="py-3">
                      <div className="w-16 bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full"
                          style={{ width: `${Math.min(100, trustLevel * 100)}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Detailed Round View */}
        {selectedRound !== null && (
          <div className="mt-6 bg-gray-800/30 rounded-lg p-6">
            <h4 className="text-lg font-bold text-white mb-4">
              Round {gameState.roundData[selectedRound].round} Details
            </h4>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h5 className="text-purple-400 font-bold mb-2">Your Performance</h5>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-300">Role:</span>
                    <span className="text-white capitalize">{gameState.roundData[selectedRound].playerRole}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Action:</span>
                    <span className="text-white">{gameState.roundData[selectedRound].playerAction} tokens</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Result:</span>
                    <span className={gameState.roundData[selectedRound].playerTokensChange >= 0 ? 'text-green-400' : 'text-red-400'}>
                      {gameState.roundData[selectedRound].playerTokensChange >= 0 ? '+' : ''}{gameState.roundData[selectedRound].playerTokensChange} tokens
                    </span>
                  </div>
                </div>
              </div>
              
              <div>
                <h5 className="text-cyan-400 font-bold mb-2">Round Context</h5>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-300">AI Action:</span>
                    <span className="text-white">{gameState.roundData[selectedRound].aiAction} tokens</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Hidden Multiplier:</span>
                    <span className="text-yellow-400">
                      {gameState.gameComplete 
                        ? `${gameState.roundData[selectedRound].hiddenMultiplier.toFixed(2)}x`
                        : 'Hidden'
                      }
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Timestamp:</span>
                    <span className="text-white">
                      {new Date(gameState.roundData[selectedRound].timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Performance Chart */}
      <div className="glass-morphism rounded-xl p-6">
        <h3 className="text-xl font-bold text-white mb-6">📈 Performance Trends</h3>
        <div className="space-y-6">
          {/* Trust Level Over Time */}
          <div>
            <h4 className="text-lg font-bold text-purple-400 mb-3">Trust Level by Round</h4>
            <div className="flex items-end gap-2 h-32">
              {gameState.roundData.map((round, index) => {
                const trustLevel = round.playerRole === 'trustor' 
                  ? round.playerAction / 100 
                  : round.playerAction / (round.aiAction * round.hiddenMultiplier);
                
                return (
                  <div key={index} className="flex-1 flex flex-col items-center">
                    <div 
                      className="w-full bg-gradient-to-t from-purple-500 to-blue-500 rounded-t-lg transition-all duration-300 hover:opacity-80"
                      style={{ height: `${Math.max(5, trustLevel * 100)}%` }}
                      title={`Round ${round.round}: ${(trustLevel * 100).toFixed(0)}% trust`}
                    />
                    <span className="text-gray-400 text-xs mt-1">R{round.round}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Token Changes Over Time */}
          <div>
            <h4 className="text-lg font-bold text-green-400 mb-3">Token Changes by Round</h4>
            <div className="flex items-center gap-2 h-20">
              {gameState.roundData.map((round, index) => {
                const isPositive = round.playerTokensChange >= 0;
                const height = Math.abs(round.playerTokensChange) * 2; // Scale for visibility
                
                return (
                  <div key={index} className="flex-1 flex flex-col items-center justify-center">
                    <div 
                      className={`w-full rounded transition-all duration-300 ${
                        isPositive 
                          ? 'bg-gradient-to-t from-green-500 to-green-400' 
                          : 'bg-gradient-to-t from-red-500 to-red-400'
                      }`}
                      style={{ 
                        height: `${Math.max(2, Math.min(100, height))}px`,
                        marginTop: isPositive ? 'auto' : '0',
                        marginBottom: isPositive ? '0' : 'auto'
                      }}
                      title={`Round ${round.round}: ${round.playerTokensChange >= 0 ? '+' : ''}${round.playerTokensChange} tokens`}
                    />
                    <span className="text-gray-400 text-xs mt-1">R{round.round}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameHistory;
window.GameHistory = GameHistory;