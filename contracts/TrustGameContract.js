class TrustGameContract {
  constructor() {
    this.games = new Map();
    this.playerStats = new Map();
    this.nextGameId = 1;
  }

  async initialize() {
    // Simulate contract initialization
    console.log('TrustGame contract initialized on Intuition Testnet');
    return true;
  }

  async getPlayerStats(playerAddress) {
    const stats = this.playerStats.get(playerAddress) || {
      gamesPlayed: 0,
      wins: 0,
      winRate: 0,
      totalBadges: 0
    };
    
    stats.winRate = stats.gamesPlayed > 0 ? Math.round((stats.wins / stats.gamesPlayed) * 100) : 0;
    return stats;
  }

  async createGame(playerRole) {
    const gameId = this.nextGameId++;
    const gameData = {
      gameId,
      playerRole,
      createdAt: Date.now(),
      status: 'active',
      rounds: [],
      hiddenMultipliers: this.generateHiddenMultipliers()
    };
    
    this.games.set(gameId, gameData);
    
    // Simulate blockchain transaction delay
    await this.simulateTransactionDelay();
    
    return gameData;
  }

  async makeMove(gameId, moveData) {
    const game = this.games.get(gameId);
    if (!game) throw new Error('Game not found');
    
    // Generate hidden multiplier for this round
    const multiplier = game.hiddenMultipliers[moveData.round - 1] || (2 + Math.random() * 3);
    
    // Store move with hidden data
    const roundData = {
      ...moveData,
      hiddenMultiplier: multiplier,
      blockNumber: Math.floor(Math.random() * 1000000) + 1000000,
      transactionHash: this.generateTxHash()
    };
    
    game.rounds.push(roundData);
    this.games.set(gameId, game);
    
    // Simulate blockchain transaction delay
    await this.simulateTransactionDelay();
    
    return roundData;
  }

  async finishGame(gameId, gameHistory) {
    const game = this.games.get(gameId);
    if (!game) throw new Error('Game not found');
    
    // Calculate final scores and reputation
    const results = this.calculateGameResults(game, gameHistory);
    
    game.status = 'completed';
    game.results = results;
    game.completedAt = Date.now();
    
    this.games.set(gameId, game);
    
    // Update player stats
    await this.updatePlayerStats(game.playerAddress, results);
    
    // Simulate blockchain transaction delay
    await this.simulateTransactionDelay();
    
    return { ...game, results };
  }

  async mintTrustBadge(playerAddress, gameResults) {
    if (!gameResults.playerWon) {
      throw new Error('Player did not win the game');
    }
    
    // Simulate NFT minting
    const tokenId = Math.floor(Math.random() * 1000000);
    const badgeMetadata = {
      name: "TRUSTworthy Badge",
      description: `Awarded for demonstrating exceptional trust and reciprocity in the TRUST Game. Trust Score: ${gameResults.playerTrustScore}`,
      image: this.generateBadgeImage(gameResults),
      attributes: [
        { trait_type: "Trust Score", value: gameResults.playerTrustScore },
        { trait_type: "Reputation", value: gameResults.reputationScore },
        { trait_type: "Game Date", value: new Date().toISOString() }
      ]
    };
    
    // Update player stats
    const stats = await this.getPlayerStats(playerAddress);
    stats.totalBadges++;
    this.playerStats.set(playerAddress, stats);
    
    // Simulate blockchain transaction delay
    await this.simulateTransactionDelay();
    
    return {
      tokenId,
      metadata: badgeMetadata,
      transactionHash: this.generateTxHash(),
      cost: '0.00001' // TRUST tokens
    };
  }

  generateHiddenMultipliers() {
    // Pre-generate 5 random multipliers for the game
    return Array(5).fill().map(() => 2 + Math.random() * 3);
  }

  calculateGameResults(game, gameHistory) {
    let playerTrustScore = 0;
    let aiTrustScore = 0;
    
    gameHistory.forEach(round => {
      if (game.playerRole === 'trustor') {
        playerTrustScore += round.trustorSent;
        aiTrustScore += round.trusteeSent;
      } else {
        playerTrustScore += round.trusteeSent;
        aiTrustScore += round.trustorSent;
      }
    });
    
    const playerWon = playerTrustScore > aiTrustScore;
    const reputationScore = Math.floor((playerTrustScore / Math.max(250, playerTrustScore + aiTrustScore)) * 100);
    
    return {
      playerTrustScore,
      aiTrustScore,
      playerWon,
      reputationScore,
      gameHistory,
      hiddenVariablesRevealed: {
        multipliers: game.hiddenMultipliers,
        finalReputation: reputationScore
      }
    };
  }

  async updatePlayerStats(playerAddress, results) {
    const stats = this.playerStats.get(playerAddress) || {
      gamesPlayed: 0,
      wins: 0,
      winRate: 0,
      totalBadges: 0
    };
    
    stats.gamesPlayed++;
    if (results.playerWon) {
      stats.wins++;
    }
    stats.winRate = Math.round((stats.wins / stats.gamesPlayed) * 100);
    
    this.playerStats.set(playerAddress, stats);
  }

  generateBadgeImage(gameResults) {
    // Generate SVG badge based on results
    return `data:image/svg+xml;base64,${btoa(`
      <svg width="300" height="300" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="badgeGradient" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFD700"/>
            <stop offset="100%" stop-color="#FFA500"/>
          </radialGradient>
        </defs>
        <circle cx="150" cy="150" r="140" fill="url(#badgeGradient)" stroke="#FFD700" stroke-width="4"/>
        <text x="150" y="130" font-family="Arial, sans-serif" font-size="24" font-weight="bold" text-anchor="middle" fill="#8B4513">TRUSTworthy</text>
        <text x="150" y="160" font-family="Arial, sans-serif" font-size="18" text-anchor="middle" fill="#8B4513">Badge</text>
        <text x="150" y="190" font-family="Arial, sans-serif" font-size="16" text-anchor="middle" fill="#8B4513">Score: ${gameResults.playerTrustScore}</text>
        <text x="150" y="210" font-family="Arial, sans-serif" font-size="14" text-anchor="middle" fill="#8B4513">Rep: ${gameResults.reputationScore}%</text>
        <path d="M 120 100 L 130 120 L 150 115 L 170 120 L 180 100 L 165 85 L 150 90 L 135 85 Z" fill="#8B4513"/>
      </svg>
    `)}`;
  }

  generateTxHash() {
    return '0x' + Array(64).fill().map(() => Math.floor(Math.random() * 16).toString(16)).join('');
  }

  async simulateTransactionDelay() {
    // Simulate blockchain transaction time (1-3 seconds)
    const delay = 1000 + Math.random() * 2000;
    return new Promise(resolve => setTimeout(resolve, delay));
  }
}

export default TrustGameContract;
window.TrustGameContract = TrustGameContract;