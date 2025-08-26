import React, { useState } from 'react';
import { useAccount } from 'wagmi';
const WalletConnection = window.WalletConnection;
const GameInterface = ({ gameState, aiOpponent, onStartGame, onSelectRole, onPlayRound }) => {
  const { isConnected } = useAccount();
  const [currentAction, setCurrentAction] = useState(50);

  if (!isConnected) {
    return <WalletConnection />;
  }

  // Role Selection Screen
  if (gameState.isGameActive && !gameState.playerRole) {
    return (
      <div className="space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Choose Your Role</h2>
          <p className="text-gray-300 max-w-2xl mx-auto">
            Select your role for this 5-round game. The AI will take the opposite role.
            Hidden multipliers and reputation scoring will be revealed at the end.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div 
            onClick={() => onSelectRole('trustor')}
            className="glass-morphism rounded-xl p-8 cursor-pointer transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/25 hover:scale-105"
          >
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">💰</span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">Trustor (Player A)</h3>
              <p className="text-gray-300 mb-4">
                You decide how many tokens to send to the AI. Your tokens will be multiplied by a hidden factor.
              </p>
              <div className="bg-purple-500/20 rounded-lg p-4">
                <p className="text-purple-300 text-sm">
                  <strong>Strategy:</strong> Balance trust and caution. Sending more shows trust but risks more tokens.
                </p>
              </div>
            </div>
          </div>

          <div 
            onClick={() => onSelectRole('trustee')}
            className="glass-morphism rounded-xl p-8 cursor-pointer transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/25 hover:scale-105"
          >
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🤝</span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">Trustee (Player B)</h3>
              <p className="text-gray-300 mb-4">
                The AI sends you multiplied tokens. You decide how many to return, demonstrating reciprocity.
              </p>
              <div className="bg-blue-500/20 rounded-lg p-4">
                <p className="text-blue-300 text-sm">
                  <strong>Strategy:</strong> Show reciprocity to build trust. Returning fair amounts encourages future cooperation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Game Play Screen
  if (gameState.isGameActive && gameState.currentRound <= gameState.totalRounds) {
    const currentRoundData = gameState.roundData[gameState.currentRound - 2]; // Previous round data
    
    return (
      <div className="space-y-8">
        {/* Game Progress */}
        <div className="glass-morphism rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-white">Round {gameState.currentRound} of {gameState.totalRounds}</h2>
            <div className="text-right">
              <p className="text-gray-300">Your Tokens</p>
              <p className="text-2xl font-bold text-green-400">{gameState.playerTokens}</p>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(gameState.currentRound / gameState.totalRounds) * 100}%` }}
            />
          </div>
        </div>

        {/* Previous Round Results */}
        {currentRoundData && (
          <div className="glass-morphism rounded-xl p-6">
            <h3 className="text-xl font-bold text-white mb-4">Previous Round Results</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-gray-400 text-sm">You {gameState.playerRole === 'trustor' ? 'Sent' : 'Returned'}</p>
                <p className="text-2xl font-bold text-purple-400">{currentRoundData.playerAction}</p>
              </div>
              <div className="text-center">
                <p className="text-gray-400 text-sm">AI {gameState.playerRole === 'trustor' ? 'Returned' : 'Sent'}</p>
                <p className="text-2xl font-bold text-blue-400">{currentRoundData.aiAction}</p>
              </div>
              <div className="text-center">
                <p className="text-gray-400 text-sm">Your Change</p>
                <p className={`text-2xl font-bold ${currentRoundData.playerTokensChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {currentRoundData.playerTokensChange >= 0 ? '+' : ''}{currentRoundData.playerTokensChange}
                </p>
              </div>
              <div className="text-center">
                <p className="text-gray-400 text-sm">Multiplier</p>
                <p className="text-2xl font-bold text-yellow-400">???</p>
              </div>
            </div>
          </div>
        )}

        {/* Current Round Action */}
        <div className="glass-morphism rounded-xl p-8">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-white mb-2">
              {gameState.playerRole === 'trustor' 
                ? 'How many tokens do you want to send?' 
                : 'How many tokens do you want to return?'
              }
            </h3>
            <p className="text-gray-300">
              {gameState.playerRole === 'trustor'
                ? 'Your tokens will be multiplied by a hidden factor before reaching the AI'
                : 'The AI sent you tokens (multiplied). Choose how many to return.'
              }
            </p>
          </div>

          {/* Token Slider */}
          <div className="max-w-md mx-auto mb-8">
            <div className="flex justify-between text-sm text-gray-400 mb-2">
              <span>0</span>
              <span className="text-white font-bold">{currentAction} TRUST</span>
              <span>{gameState.playerTokens}</span>
            </div>
            <input
              type="range"
              min="0"
              max={gameState.playerTokens}
              value={currentAction}
              onChange={(e) => setCurrentAction(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>

          {/* Strategy Hint */}
          <div className="bg-gray-800/50 rounded-lg p-4 mb-6">
            <p className="text-gray-300 text-center">
              💡 <strong>Strategic Tip:</strong> {gameState.playerRole === 'trustor' 
                ? 'Higher amounts show trust but risk more tokens. Consider the AI\'s past behavior.'
                : 'Returning fair amounts builds trust and encourages future cooperation.'
              }
            </p>
          </div>

          {/* Action Button */}
          <div className="text-center">
            <button
              onClick={() => onPlayRound(currentAction)}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 shadow-lg shadow-purple-500/25 hover:scale-105"
            >
              {gameState.playerRole === 'trustor' ? '📤 Send Tokens' : '🔄 Return Tokens'}
            </button>
          </div>
        </div>

        {/* AI Strategy Display */}
        <div className="glass-morphism rounded-xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">AI Opponent</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-gray-400 text-sm">AI Tokens</p>
              <p className="text-2xl font-bold text-cyan-400">{aiOpponent.tokens}</p>
            </div>
            <div className="text-center">
              <p className="text-gray-400 text-sm">Strategy</p>
              <p className="text-lg font-bold text-white capitalize">{aiOpponent.strategy}</p>
            </div>
            <div className="text-center">
              <p className="text-gray-400 text-sm">Trust Level</p>
              <p className="text-lg font-bold text-yellow-400">{(aiOpponent.trustLevel * 100).toFixed(0)}%</p>
            </div>
            <div className="text-center">
              <p className="text-gray-400 text-sm">Rounds Left</p>
              <p className="text-2xl font-bold text-orange-400">{gameState.totalRounds - gameState.currentRound + 1}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Game Complete Screen
  if (gameState.gameComplete) {
    return (
      <div className="space-y-8">
        <div className="text-center">
          <div className="w-24 h-24 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">🏆</span>
          </div>
          <h2 className="text-4xl font-bold text-white mb-4">Game Complete!</h2>
          <p className="text-xl text-gray-300 mb-2">
            Winner: {gameState.winner === 'player' ? '🎉 You Win!' : '🤖 AI Wins!'}
          </p>
        </div>

        {/* Final Results */}
        <div className="grid md:grid-cols-2 gap-8">
          <div className="glass-morphism rounded-xl p-6">
            <h3 className="text-xl font-bold text-white mb-4">🎯 Final Scores</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-300">Your Final Tokens:</span>
                <span className="text-green-400 font-bold">{gameState.playerTokens}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">AI Final Tokens:</span>
                <span className="text-cyan-400 font-bold">{aiOpponent.tokens}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">Your Reputation Score:</span>
                <span className="text-yellow-400 font-bold">{gameState.hiddenReputationScore.toFixed(1)}</span>
              </div>
            </div>
          </div>

          <div className="glass-morphism rounded-xl p-6">
            <h3 className="text-xl font-bold text-white mb-4">🎖️ Rewards</h3>
            {gameState.trustworthyBadgeEligible ? (
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-lg p-4 border border-yellow-500/30">
                  <p className="text-yellow-400 font-bold">🏆 TRUSTworthy Badge Eligible!</p>
                  <p className="text-gray-300 text-sm">You've demonstrated exceptional trust and reciprocity.</p>
                </div>
                <button className="w-full bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white py-3 rounded-lg font-bold transition-all duration-300">
                  🎖️ Mint TRUSTworthy Badge NFT (0.00001 TRUST)
                </button>
              </div>
            ) : (
              <div className="bg-gray-800/50 rounded-lg p-4">
                <p className="text-gray-400">No badge earned this game.</p>
                <p className="text-gray-500 text-sm">Build more trust and reciprocity to earn the TRUSTworthy Badge!</p>
              </div>
            )}
          </div>
        </div>

        {/* Hidden Information Revealed */}
        <div className="glass-morphism rounded-xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">🔍 Hidden Information Revealed</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-600">
                  <th className="text-left text-gray-300 py-2">Round</th>
                  <th className="text-left text-gray-300 py-2">Your Action</th>
                  <th className="text-left text-gray-300 py-2">AI Action</th>
                  <th className="text-left text-gray-300 py-2">Hidden Multiplier</th>
                  <th className="text-left text-gray-300 py-2">Your Change</th>
                </tr>
              </thead>
              <tbody>
                {gameState.roundData.map((round, index) => (
                  <tr key={index} className="border-b border-gray-700/50">
                    <td className="text-white py-2">{round.round}</td>
                    <td className="text-purple-400 py-2">{round.playerAction}</td>
                    <td className="text-cyan-400 py-2">{round.aiAction}</td>
                    <td className="text-yellow-400 py-2">{round.hiddenMultiplier.toFixed(2)}x</td>
                    <td className={`py-2 font-bold ${round.playerTokensChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {round.playerTokensChange >= 0 ? '+' : ''}{round.playerTokensChange}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* New Game Button */}
        <div className="text-center">
          <button
            onClick={onStartGame}
            className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 shadow-lg shadow-green-500/25"
          >
            🎮 Play Again
          </button>
        </div>
      </div>
    );
  }

  // Start Game Screen
  return (
    <div className="space-y-8">
      <div className="text-center">
        <div className="w-32 h-32 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
          <span className="text-5xl">👁️</span>
        </div>
        <h2 className="text-4xl font-bold text-white mb-4">Welcome to the TRUST Game</h2>
        <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-8">
          A 5-round blockchain-based behavioral economics experiment exploring trust and reciprocity in decision-making.
          Experience strategic depth through hidden multipliers and reputation scoring.
        </p>
      </div>

      {/* Game Features */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="glass-morphism rounded-xl p-6 text-center">
          <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
            <span className="text-2xl">🔒</span>
          </div>
          <h3 className="text-white font-bold mb-2">On-Chain Logic</h3>
          <p className="text-gray-400 text-sm">Transparent gameplay with hidden strategic elements</p>
        </div>
        
        <div className="glass-morphism rounded-xl p-6 text-center">
          <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
            <span className="text-2xl">🎲</span>
          </div>
          <h3 className="text-white font-bold mb-2">Hidden Multipliers</h3>
          <p className="text-gray-400 text-sm">Random factors keep gameplay strategic</p>
        </div>
        
        <div className="glass-morphism rounded-xl p-6 text-center">
          <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
            <span className="text-2xl">🤖</span>
          </div>
          <h3 className="text-white font-bold mb-2">AI Opponent</h3>
          <p className="text-gray-400 text-sm">Adaptive AI with multiple strategies</p>
        </div>
        
        <div className="glass-morphism rounded-xl p-6 text-center">
          <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
            <span className="text-2xl">🏆</span>
          </div>
          <h3 className="text-white font-bold mb-2">NFT Rewards</h3>
          <p className="text-gray-400 text-sm">Earn TRUSTworthy Badge for excellence</p>
        </div>
      </div>

      {/* Game Rules */}
      <div className="glass-morphism rounded-xl p-8">
        <h3 className="text-2xl font-bold text-white mb-6 text-center">🎯 Game Rules</h3>
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h4 className="text-lg font-bold text-purple-400 mb-3">🎮 Core Mechanics</h4>
            <ul className="space-y-2 text-gray-300">
              <li>• Choose to play as Trustor (sender) or Trustee (receiver)</li>
              <li>• AI takes the opposite role with adaptive strategy</li>
              <li>• Game lasts exactly 5 rounds per session</li>
              <li>• Hidden multipliers applied each round (1.5x - 3.5x)</li>
              <li>• Reputation score tracked but hidden until end</li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-lg font-bold text-blue-400 mb-3">🏆 Win Condition</h4>
            <ul className="space-y-2 text-gray-300">
              <li>• Winner shows more trust and reciprocity</li>
              <li>• Trustors: rewarded for sending more tokens</li>
              <li>• Trustees: rewarded for returning more tokens</li>
              <li>• High reputation scores earn TRUSTworthy Badge NFT</li>
              <li>• Badge costs 0.00001 TRUST tokens to mint</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Start Button */}
      <div className="text-center">
        <button
          onClick={onStartGame}
          className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-12 py-6 rounded-xl font-bold text-xl transition-all duration-300 shadow-lg shadow-purple-500/25 hover:scale-105"
        >
          🚀 Start New Game
        </button>
      </div>
    </div>
  );
};

export default GameInterface;
window.GameInterface = GameInterface;