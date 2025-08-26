import React from 'react';

const ReputationSystem = ({ gameState }) => {
  const getReputationLevel = (score) => {
    if (score >= 50) return { name: 'Legendary Trustee', color: 'text-yellow-400', icon: '👑' };
    if (score >= 40) return { name: 'Master Collaborator', color: 'text-purple-400', icon: '🏆' };
    if (score >= 30) return { name: 'Trusted Partner', color: 'text-blue-400', icon: '🤝' };
    if (score >= 20) return { name: 'Reliable Player', color: 'text-green-400', icon: '✅' };
    if (score >= 10) return { name: 'Emerging Trustor', color: 'text-orange-400', icon: '🌱' };
    return { name: 'Newcomer', color: 'text-gray-400', icon: '👤' };
  };

  const reputationLevel = getReputationLevel(gameState.hiddenReputationScore);
  
  const trustMetrics = gameState.roundData.map(round => {
    const trustGiven = round.playerRole === 'trustor' 
      ? round.playerAction / 100 
      : round.playerAction / (round.aiAction * round.hiddenMultiplier);
    return Math.min(1, Math.max(0, trustGiven));
  });

  const avgTrust = trustMetrics.length > 0 
    ? trustMetrics.reduce((a, b) => a + b, 0) / trustMetrics.length 
    : 0;

  return (
    <div className="space-y-8">
      {/* Reputation Overview */}
      <div className="glass-morphism rounded-xl p-8 text-center">
        <div className="w-24 h-24 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-4xl">{reputationLevel.icon}</span>
        </div>
        <h2 className={`text-3xl font-bold mb-2 ${reputationLevel.color}`}>
          {reputationLevel.name}
        </h2>
        <div className="text-2xl font-bold text-white mb-4">
          Reputation Score: {gameState.hiddenReputationScore.toFixed(1)}
        </div>
        
        {/* Progress to next level */}
        <div className="max-w-md mx-auto">
          <div className="flex justify-between text-sm text-gray-400 mb-2">
            <span>Current Level</span>
            <span>Next Level</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-3">
            <div 
              className="bg-gradient-to-r from-purple-500 to-blue-500 h-3 rounded-full transition-all duration-300"
              style={{ 
                width: `${Math.min(100, (gameState.hiddenReputationScore % 10) * 10)}%` 
              }}
            />
          </div>
        </div>
      </div>

      {/* Trust Metrics */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-morphism rounded-xl p-6 text-center">
          <div className="text-3xl font-bold text-purple-400 mb-2">
            {gameState.roundData.length}
          </div>
          <p className="text-gray-300">Games Played</p>
        </div>
        
        <div className="glass-morphism rounded-xl p-6 text-center">
          <div className="text-3xl font-bold text-blue-400 mb-2">
            {(avgTrust * 100).toFixed(0)}%
          </div>
          <p className="text-gray-300">Avg Trust Level</p>
        </div>
        
        <div className="glass-morphism rounded-xl p-6 text-center">
          <div className="text-3xl font-bold text-green-400 mb-2">
            {gameState.roundData.filter(r => r.playerTokensChange > 0).length}
          </div>
          <p className="text-gray-300">Profitable Rounds</p>
        </div>
        
        <div className="glass-morphism rounded-xl p-6 text-center">
          <div className="text-3xl font-bold text-yellow-400 mb-2">
            {gameState.gameComplete && gameState.winner === 'player' ? 1 : 0}
          </div>
          <p className="text-gray-300">Games Won</p>
        </div>
      </div>

      {/* Trust Journey */}
      {gameState.roundData.length > 0 && (
        <div className="glass-morphism rounded-xl p-6">
          <h3 className="text-xl font-bold text-white mb-6">📈 Trust Journey</h3>
          <div className="space-y-4">
            {gameState.roundData.map((round, index) => {
              const trustLevel = round.playerRole === 'trustor' 
                ? round.playerAction / 100 
                : round.playerAction / (round.aiAction * round.hiddenMultiplier);
              
              return (
                <div key={index} className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center text-white text-sm font-bold">
                    {round.round}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-gray-300">
                        Round {round.round} ({round.playerRole})
                      </span>
                      <span className="text-white font-bold">
                        Trust: {(trustLevel * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, trustLevel * 100)}%` }}
                      />
                    </div>
                  </div>
                  <div className={`text-sm font-bold ${round.playerTokensChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {round.playerTokensChange >= 0 ? '+' : ''}{round.playerTokensChange}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Behavioral Insights */}
      {gameState.gameComplete && (
        <div className="glass-morphism rounded-xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">🧠 Behavioral Analysis</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-lg font-bold text-purple-400 mb-3">Your Trust Pattern</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-300">Initial Trust Level:</span>
                  <span className="text-white">{(trustMetrics[0] * 100).toFixed(0)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Final Trust Level:</span>
                  <span className="text-white">{(trustMetrics[trustMetrics.length - 1] * 100).toFixed(0)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Trust Consistency:</span>
                  <span className="text-white">
                    {trustMetrics.length > 1 
                      ? (100 - (Math.abs(trustMetrics[0] - trustMetrics[trustMetrics.length - 1]) * 100)).toFixed(0) + '%'
                      : 'N/A'
                    }
                  </span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="text-lg font-bold text-blue-400 mb-3">AI Adaptation</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-300">AI Strategy:</span>
                  <span className="text-white capitalize">{gameState.aiStrategy}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Final AI Trust:</span>
                  <span className="text-white">{(aiOpponent.trustLevel * 100).toFixed(0)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">AI Learning:</span>
                  <span className="text-green-400">Adaptive</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReputationSystem;
window.ReputationSystem = ReputationSystem;