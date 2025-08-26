import React, { useState, useEffect } from 'react';

function GameBoard({ account, gameContract, currentGame, playerRole, onGameEnd }) {
  const [currentRound, setCurrentRound] = useState(1);
  const [gameHistory, setGameHistory] = useState([]);
  const [pendingMove, setPendingMove] = useState(false);
  const [tokenAmount, setTokenAmount] = useState(10);
  const [aiThinking, setAiThinking] = useState(false);
  const [roundResults, setRoundResults] = useState(null);
  const [showRoundResult, setShowRoundResult] = useState(false);

  const maxTokens = 50;
  const minTokens = 0;

  useEffect(() => {
    if (currentRound > 5) {
      finishGame();
    }
  }, [currentRound]);

  const makeMove = async () => {
    if (pendingMove) return;
    
    setPendingMove(true);
    setAiThinking(true);
    
    try {
      // Player move
      const moveData = {
        round: currentRound,
        playerRole,
        tokenAmount,
        timestamp: Date.now()
      };

      // Simulate on-chain transaction
      await gameContract.makeMove(currentGame.gameId, moveData);
      
      // AI response (with delay for realism)
      setTimeout(async () => {
        const aiMove = await generateAIMove();
        const roundResult = await processRound(moveData, aiMove);
        
        setRoundResults(roundResult);
        setShowRoundResult(true);
        setAiThinking(false);
        
        // Auto-advance after showing results
        setTimeout(() => {
          setGameHistory(prev => [...prev, roundResult]);
          setCurrentRound(prev => prev + 1);
          setShowRoundResult(false);
          setRoundResults(null);
          setPendingMove(false);
          setTokenAmount(10); // Reset to default
        }, 3000);
      }, 2000 + Math.random() * 2000); // 2-4 second AI thinking time
      
    } catch (error) {
      console.error('Move failed:', error);
      setPendingMove(false);
      setAiThinking(false);
    }
  };

  const generateAIMove = async () => {
    // AI makes random decisions to ensure variability
    const aiAmount = Math.floor(Math.random() * (maxTokens + 1));
    return {
      tokenAmount: aiAmount,
      timestamp: Date.now()
    };
  };

  const processRound = async (playerMove, aiMove) => {
    // Generate hidden multiplier (2-5x)
    const multiplier = 2 + Math.random() * 3;
    
    let trustorSent, trusteeSent, trustorReceived, trusteeReceived;
    
    if (playerRole === 'trustor') {
      trustorSent = playerMove.tokenAmount;
      const multipliedAmount = Math.floor(trustorSent * multiplier);
      trusteeSent = aiMove.tokenAmount;
      trustorReceived = trusteeSent;
      trusteeReceived = multipliedAmount - trusteeSent;
    } else {
      trustorSent = aiMove.tokenAmount;
      const multipliedAmount = Math.floor(trustorSent * multiplier);
      trusteeSent = playerMove.tokenAmount;
      trustorReceived = trusteeSent;
      trusteeReceived = multipliedAmount - trusteeSent;
    }

    return {
      round: currentRound,
      playerMove,
      aiMove,
      multiplier,
      trustorSent,
      trusteeSent,
      trustorReceived,
      trusteeReceived,
      playerRole
    };
  };

  const finishGame = async () => {
    try {
      const gameResults = await gameContract.finishGame(currentGame.gameId, gameHistory);
      onGameEnd(gameResults);
    } catch (error) {
      console.error('Failed to finish game:', error);
    }
  };

  const getRoundResultText = () => {
    if (!roundResults) return '';
    
    if (playerRole === 'trustor') {
      return `You sent ${roundResults.trustorSent} tokens. They were multiplied by ${roundResults.multiplier.toFixed(2)}x to ${Math.floor(roundResults.trustorSent * roundResults.multiplier)}. AI returned ${roundResults.trusteeSent} tokens to you.`;
    } else {
      return `AI sent ${roundResults.trustorSent} tokens. They were multiplied by ${roundResults.multiplier.toFixed(2)}x to ${Math.floor(roundResults.trustorSent * roundResults.multiplier)}. You returned ${roundResults.trusteeSent} tokens.`;
    }
  };

  if (showRoundResult && roundResults) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="glass-morphism rounded-3xl p-12 max-w-2xl text-center">
          <div className="text-6xl mb-6">📊</div>
          <h2 className="text-2xl font-bold text-white mb-6">Round {roundResults.round} Results</h2>
          
          <div className="bg-white/10 rounded-xl p-6 mb-6">
            <p className="text-lg text-gray-300 leading-relaxed">
              {getRoundResultText()}
            </p>
          </div>
          
          <div className="text-gray-400">
            Moving to next round...
          </div>
          
          <div className="w-8 h-8 border-t-2 border-blue-400 rounded-full animate-spin mx-auto mt-4"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Game Progress */}
      <div className="glass-morphism rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <h2 className="text-2xl font-bold text-white">
            Round {currentRound} of 5
          </h2>
          <div className="text-lg text-gray-300">
            Playing as: <span className="text-blue-400 font-semibold">
              {playerRole === 'trustor' ? 'Trustor (Sender)' : 'Trustee (Receiver)'}
            </span>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-gray-700 rounded-full h-3 mb-4">
          <div 
            className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-500"
            style={{ width: `${((currentRound - 1) / 5) * 100}%` }}
          ></div>
        </div>
        
        <div className="text-sm text-gray-400">
          Round progress: {currentRound - 1} completed, {6 - currentRound} remaining
        </div>
      </div>

      {/* Current Round Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Player Action */}
        <div className="glass-morphism rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
            {playerRole === 'trustor' ? '💰 Send Tokens' : '🤲 Return Tokens'}
          </h3>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">
                {playerRole === 'trustor' 
                  ? 'How many tokens do you want to send?' 
                  : 'How many tokens do you want to return?'}
              </label>
              
              <div className="space-y-4">
                <input
                  type="range"
                  min={minTokens}
                  max={maxTokens}
                  value={tokenAmount}
                  onChange={(e) => setTokenAmount(Number(e.target.value))}
                  disabled={pendingMove}
                  className="w-full h-3 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                />
                
                <div className="flex justify-between text-sm text-gray-400">
                  <span>{minTokens}</span>
                  <span className="font-bold text-white text-lg">{tokenAmount} tokens</span>
                  <span>{maxTokens}</span>
                </div>
              </div>
            </div>
            
            <div className="bg-yellow-500/20 border border-yellow-500/50 rounded-lg p-4">
              <div className="text-sm text-yellow-300">
                {playerRole === 'trustor' 
                  ? '⚠️ Your tokens will be multiplied by a hidden factor before reaching the Trustee'
                  : '⚠️ The tokens you receive have already been multiplied by a hidden factor'}
              </div>
            </div>
            
            <button
              onClick={makeMove}
              disabled={pendingMove}
              className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 rounded-xl font-bold text-lg transition-all duration-300"
            >
              {pendingMove ? 'Processing...' : `${playerRole === 'trustor' ? 'Send' : 'Return'} ${tokenAmount} Tokens`}
            </button>
          </div>
        </div>

        {/* AI Status & History */}
        <div className="space-y-6">
          {/* AI Status */}
          <div className="glass-morphism rounded-2xl p-6">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-3">
              🤖 AI Opponent
            </h3>
            
            <div className="text-center">
              {aiThinking ? (
                <div className="space-y-4">
                  <div className="text-4xl animate-pulse">🤔</div>
                  <div className="text-gray-300">AI is thinking...</div>
                  <div className="w-6 h-6 border-t-2 border-blue-400 rounded-full animate-spin mx-auto"></div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-4xl">🤖</div>
                  <div className="text-gray-300">
                    {pendingMove ? 'Waiting for your move' : 'Ready for next round'}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Game History */}
          <div className="glass-morphism rounded-2xl p-6">
            <h3 className="text-xl font-bold text-white mb-4">📈 Round History</h3>
            
            {gameHistory.length === 0 ? (
              <div className="text-center text-gray-400 py-8">
                No rounds completed yet
              </div>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {gameHistory.map((round, index) => (
                  <div key={index} className="bg-white/5 rounded-lg p-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold text-white">Round {round.round}</span>
                      <span className="text-sm text-gray-400">Multiplier: {round.multiplier.toFixed(2)}x</span>
                    </div>
                    <div className="text-sm text-gray-300">
                      {playerRole === 'trustor' 
                        ? `Sent: ${round.trustorSent} → Received: ${round.trustorReceived}`
                        : `Received: ${Math.floor(round.trustorSent * round.multiplier)} → Returned: ${round.trusteeSent}`
                      }
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default GameBoard;
window.GameBoard = GameBoard;