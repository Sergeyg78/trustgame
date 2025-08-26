import React, { useState, useEffect } from 'react';

function GameResults({ account, gameContract, gameData, onBackToLobby }) {
  const [results, setResults] = useState(null);
  const [mintingBadge, setMintingBadge] = useState(false);
  const [badgeMinted, setBadgeMinted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    calculateResults();
  }, [gameData]);

  const calculateResults = async () => {
    if (!gameData?.results) return;
    
    try {
      // Calculate trust scores based on game history
      const playerMoves = gameData.results.gameHistory || [];
      let playerTrustScore = 0;
      let aiTrustScore = 0;
      let totalPlayerTokens = 0;
      let totalAITokens = 0;

      playerMoves.forEach(round => {
        if (gameData.playerRole === 'trustor') {
          playerTrustScore += round.trustorSent;
          totalPlayerTokens += round.trustorReceived;
          aiTrustScore += round.trusteeSent;
          totalAITokens += (round.trustorSent * round.multiplier) - round.trusteeSent;
        } else {
          playerTrustScore += round.trusteeSent;
          totalPlayerTokens += (round.trustorSent * round.multiplier) - round.trusteeSent;
          aiTrustScore += round.trustorSent;
          totalAITokens += round.trusteeSent;
        }
      });

      const playerWon = playerTrustScore > aiTrustScore;
      
      const gameResults = {
        playerTrustScore,
        aiTrustScore,
        totalPlayerTokens,
        totalAITokens,
        playerWon,
        reputationScore: Math.floor((playerTrustScore / Math.max(250, playerTrustScore + aiTrustScore)) * 100),
        roundsPlayed: playerMoves.length,
        averageMultiplier: playerMoves.reduce((sum, round) => sum + round.multiplier, 0) / playerMoves.length
      };

      setResults(gameResults);
      setIsLoading(false);
    } catch (error) {
      console.error('Failed to calculate results:', error);
      setIsLoading(false);
    }
  };

  const mintTRUSTBadge = async () => {
    if (!results?.playerWon || badgeMinted) return;
    
    setMintingBadge(true);
    try {
      await gameContract.mintTrustBadge(account, results);
      setBadgeMinted(true);
    } catch (error) {
      console.error('Failed to mint badge:', error);
      alert('Failed to mint TRUSTworthy Badge. Please try again.');
    } finally {
      setMintingBadge(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-16 h-16 border-t-4 border-blue-400 rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-xl text-white">Calculating results...</div>
        </div>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="text-center text-red-400 py-12">
        Failed to load game results. Please try again.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Main Results */}
      <div className="glass-morphism rounded-3xl p-8 text-center">
        <div className="text-8xl mb-6">
          {results.playerWon ? '🏆' : '🤖'}
        </div>
        
        <h2 className="text-4xl font-bold text-white mb-4">
          {results.playerWon ? 'You Won!' : 'AI Won!'}
        </h2>
        
        <p className="text-xl text-gray-300 mb-8">
          {results.playerWon 
            ? 'Congratulations! You demonstrated more trust and reciprocity.' 
            : 'Better luck next time! The AI showed more trustworthy behavior.'}
        </p>

        {/* Trust Scores */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className={`rounded-xl p-6 ${results.playerWon ? 'bg-green-500/20 border border-green-500/50' : 'bg-gray-500/20 border border-gray-500/50'}`}>
            <div className="text-3xl font-bold text-white">{results.playerTrustScore}</div>
            <div className="text-gray-300">Your Trust Score</div>
          </div>
          
          <div className={`rounded-xl p-6 ${!results.playerWon ? 'bg-green-500/20 border border-green-500/50' : 'bg-gray-500/20 border border-gray-500/50'}`}>
            <div className="text-3xl font-bold text-white">{results.aiTrustScore}</div>
            <div className="text-gray-300">AI Trust Score</div>
          </div>
        </div>

        {/* Win Badge */}
        {results.playerWon && (
          <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/50 rounded-xl p-6 mb-8">
            <h3 className="text-xl font-bold text-yellow-400 mb-4">🎖️ TRUSTworthy Badge Available!</h3>
            <p className="text-gray-300 mb-6">
              You've earned the right to mint a TRUSTworthy Badge NFT! 
              Cost: 0.00001 TRUST tokens
            </p>
            
            {badgeMinted ? (
              <div className="text-green-400 font-bold">
                ✅ Badge Successfully Minted!
              </div>
            ) : (
              <button
                onClick={mintTRUSTBadge}
                disabled={mintingBadge}
                className="bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 disabled:opacity-50 text-white px-8 py-3 rounded-xl font-bold transition-all duration-300"
              >
                {mintingBadge ? (
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-t-2 border-white rounded-full animate-spin"></div>
                    Minting Badge...
                  </div>
                ) : (
                  '🏅 Mint TRUSTworthy Badge'
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Detailed Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Game Statistics */}
        <div className="glass-morphism rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-6">📊 Game Statistics</h3>
          
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-300">Rounds Played:</span>
              <span className="text-white font-semibold">{results.roundsPlayed}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-300">Your Total Tokens:</span>
              <span className="text-white font-semibold">{results.totalPlayerTokens}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-300">AI Total Tokens:</span>
              <span className="text-white font-semibold">{results.totalAITokens}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-300">Average Multiplier:</span>
              <span className="text-white font-semibold">{results.averageMultiplier.toFixed(2)}x</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-300">Reputation Score:</span>
              <span className="text-white font-semibold">{results.reputationScore}%</span>
            </div>
          </div>
        </div>

        {/* Round Breakdown */}
        <div className="glass-morphism rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-6">📈 Round Breakdown</h3>
          
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {gameData.results?.gameHistory?.map((round, index) => (
              <div key={index} className="bg-white/5 rounded-lg p-3">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-semibold text-white">Round {round.round}</span>
                  <span className="text-sm text-gray-400">×{round.multiplier.toFixed(2)}</span>
                </div>
                <div className="text-sm text-gray-300">
                  {gameData.playerRole === 'trustor' 
                    ? `You sent ${round.trustorSent}, received ${round.trustorReceived} back`
                    : `You received ${Math.floor(round.trustorSent * round.multiplier)}, returned ${round.trusteeSent}`
                  }
                </div>
              </div>
            )) || (
              <div className="text-gray-400 text-center py-4">
                No round data available
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="text-center space-y-4">
        <button
          onClick={onBackToLobby}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-12 py-4 rounded-xl font-bold text-xl transition-all duration-300 transform hover:scale-105"
        >
          🔄 Play Again
        </button>
        
        <div className="text-sm text-gray-400">
          Challenge yourself to improve your trust score!
        </div>
      </div>
    </div>
  );
}

export default GameResults;
window.GameResults = GameResults;