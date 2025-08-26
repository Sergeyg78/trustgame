import React, { useState } from 'react';
import { useAccount, useContractWrite, useContractRead } from 'wagmi';

const NFTBadgeSystem = ({ gameState }) => {
  const { address, isConnected } = useAccount();
  const [isMinting, setIsMinting] = useState(false);
  const [mintedBadges, setMintedBadges] = useState([]);

  // Mock badge data - in a real implementation, this would come from the blockchain
  const availableBadges = [
    {
      id: 'trustworthy',
      name: 'TRUSTworthy Badge',
      description: 'Awarded for demonstrating exceptional trust and reciprocity',
      image: generateTrustBadgeSVG(),
      cost: '0.00001',
      eligible: gameState.trustworthyBadgeEligible,
      rarity: 'Legendary'
    },
    {
      id: 'first_game',
      name: 'First Steps',
      description: 'Completed your first TRUST game',
      image: generateFirstGameBadgeSVG(),
      cost: '0.00001',
      eligible: gameState.gameComplete,
      rarity: 'Common'
    },
    {
      id: 'high_trust',
      name: 'High Trustor',
      description: 'Consistently sent high amounts as Trustor',
      image: generateHighTrustBadgeSVG(),
      cost: '0.00001',
      eligible: gameState.hiddenReputationScore > 35,
      rarity: 'Rare'
    }
  ];

  function generateTrustBadgeSVG() {
    return `data:image/svg+xml,${encodeURIComponent(`
      <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="trust-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#8B5CF6;stop-opacity:1" />
            <stop offset="50%" style="stop-color:#3B82F6;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#06B6D4;stop-opacity:1" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <circle cx="100" cy="100" r="90" fill="url(#trust-gradient)" filter="url(#glow)"/>
        <circle cx="100" cy="100" r="70" fill="none" stroke="white" stroke-width="3" opacity="0.8"/>
        <text x="100" y="85" text-anchor="middle" fill="white" font-size="24" font-weight="bold">👁️</text>
        <text x="100" y="115" text-anchor="middle" fill="white" font-size="16" font-weight="bold">TRUST</text>
        <text x="100" y="135" text-anchor="middle" fill="white" font-size="12">WORTHY</text>
      </svg>
    `)}`;
  }

  function generateFirstGameBadgeSVG() {
    return `data:image/svg+xml,${encodeURIComponent(`
      <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="first-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#10B981;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#059669;stop-opacity:1" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="90" fill="url(#first-gradient)"/>
        <circle cx="100" cy="100" r="70" fill="none" stroke="white" stroke-width="2" opacity="0.6"/>
        <text x="100" y="90" text-anchor="middle" fill="white" font-size="28">🎮</text>
        <text x="100" y="120" text-anchor="middle" fill="white" font-size="14" font-weight="bold">FIRST</text>
        <text x="100" y="135" text-anchor="middle" fill="white" font-size="14" font-weight="bold">STEPS</text>
      </svg>
    `)}`;
  }

  function generateHighTrustBadgeSVG() {
    return `data:image/svg+xml,${encodeURIComponent(`
      <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="high-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#F59E0B;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#D97706;stop-opacity:1" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="90" fill="url(#high-gradient)"/>
        <circle cx="100" cy="100" r="70" fill="none" stroke="white" stroke-width="2" opacity="0.6"/>
        <text x="100" y="90" text-anchor="middle" fill="white" font-size="28">💎</text>
        <text x="100" y="120" text-anchor="middle" fill="white" font-size="14" font-weight="bold">HIGH</text>
        <text x="100" y="135" text-anchor="middle" fill="white" font-size="14" font-weight="bold">TRUST</text>
      </svg>
    `)}`;
  }

  const mintBadge = async (badge) => {
    if (!isConnected) return;
    
    setIsMinting(true);
    try {
      // In a real implementation, this would interact with the smart contract
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate transaction
      
      setMintedBadges(prev => [...prev, {
        ...badge,
        mintedAt: Date.now(),
        tokenId: Math.floor(Math.random() * 10000),
        txHash: `0x${Math.random().toString(16).substr(2, 64)}`
      }]);
      
      console.log(`Minted ${badge.name} NFT`);
    } catch (error) {
      console.error('Minting failed:', error);
    }
    setIsMinting(false);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-4">🎖️ TRUSTworthy Badges</h2>
        <p className="text-gray-300 max-w-2xl mx-auto">
          Unique NFTs stored permanently on Intuition Testnet. Each badge represents your achievements
          in trust and reciprocity, mintable for just 0.00001 TRUST tokens.
        </p>
      </div>

      {/* Minted Badges */}
      {mintedBadges.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-white">Your Badge Collection</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mintedBadges.map((badge, index) => (
              <div key={index} className="glass-morphism rounded-xl p-6 border-2 border-green-500/30">
                <div className="text-center">
                  <img 
                    src={badge.image} 
                    alt={badge.name}
                    className="w-24 h-24 mx-auto mb-4 rounded-full shadow-lg shadow-green-500/25"
                  />
                  <h4 className="text-lg font-bold text-white mb-2">{badge.name}</h4>
                  <p className="text-green-400 text-sm mb-2">✅ Owned</p>
                  <p className="text-gray-400 text-xs">Token ID: #{badge.tokenId}</p>
                  <p className="text-gray-500 text-xs">
                    Minted: {new Date(badge.mintedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Available Badges */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-white">Available Badges</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {availableBadges.map((badge) => {
            const isOwned = mintedBadges.some(m => m.id === badge.id);
            
            return (
              <div 
                key={badge.id} 
                className={`glass-morphism rounded-xl p-6 transition-all duration-300 ${
                  badge.eligible && !isOwned 
                    ? 'border-2 border-purple-500/50 hover:border-purple-500' 
                    : 'border border-gray-600/30'
                }`}
              >
                <div className="text-center">
                  <div className="relative">
                    <img 
                      src={badge.image} 
                      alt={badge.name}
                      className={`w-24 h-24 mx-auto mb-4 rounded-full transition-all duration-300 ${
                        badge.eligible && !isOwned ? 'shadow-lg shadow-purple-500/25' : 'grayscale opacity-50'
                      }`}
                    />
                    {isOwned && (
                      <div className="absolute -top-2 -right-2 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-sm">✅</span>
                      </div>
                    )}
                  </div>
                  
                  <h4 className="text-lg font-bold text-white mb-2">{badge.name}</h4>
                  <p className="text-gray-300 text-sm mb-3">{badge.description}</p>
                  
                  <div className="flex justify-between items-center mb-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      badge.rarity === 'Legendary' ? 'bg-yellow-500/20 text-yellow-400' :
                      badge.rarity === 'Rare' ? 'bg-purple-500/20 text-purple-400' :
                      'bg-gray-500/20 text-gray-400'
                    }`}>
                      {badge.rarity}
                    </span>
                    <span className="text-cyan-400 text-sm font-bold">{badge.cost} TRUST</span>
                  </div>
                  
                  {isOwned ? (
                    <div className="bg-green-500/20 text-green-400 py-2 rounded-lg text-sm font-bold">
                      ✅ Owned
                    </div>
                  ) : badge.eligible ? (
                    <button
                      onClick={() => mintBadge(badge)}
                      disabled={isMinting}
                      className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 disabled:from-gray-600 disabled:to-gray-700 text-white py-3 rounded-lg font-bold transition-all duration-300 shadow-lg shadow-purple-500/25"
                    >
                      {isMinting ? '⏳ Minting...' : '🎖️ Mint Badge'}
                    </button>
                  ) : (
                    <div className="bg-gray-500/20 text-gray-400 py-2 rounded-lg text-sm">
                      Not Eligible Yet
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Badge Info */}
      <div className="glass-morphism rounded-xl p-6">
        <h3 className="text-xl font-bold text-white mb-4">ℹ️ About TRUSTworthy Badges</h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-lg font-bold text-purple-400 mb-3">What are TRUSTworthy Badges?</h4>
            <ul className="space-y-2 text-gray-300">
              <li>• Unique NFTs featuring your custom badge design</li>
              <li>• Permanently stored on Intuition Testnet blockchain</li>
              <li>• Metadata includes your game performance data</li>
              <li>• Awarded automatically to winners and high performers</li>
              <li>• Collectible proof of your trust-building achievements</li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-lg font-bold text-blue-400 mb-3">How to Earn Badges</h4>
            <ul className="space-y-2 text-gray-300">
              <li>• Win games by demonstrating trust and reciprocity</li>
              <li>• Maintain high reputation scores (25+ points)</li>
              <li>• Complete multiple games with consistent strategy</li>
              <li>• Show exceptional trust as Trustor or reciprocity as Trustee</li>
              <li>• Each badge has unique eligibility requirements</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Blockchain Info */}
      <div className="glass-morphism rounded-xl p-6">
        <h3 className="text-xl font-bold text-white mb-4">⛓️ On-Chain Information</h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-lg font-bold text-cyan-400 mb-3">Network Details</h4>
            <div className="space-y-2 text-gray-300 text-sm">
              <div className="flex justify-between">
                <span>Network:</span>
                <span className="text-white">Intuition Testnet</span>
              </div>
              <div className="flex justify-between">
                <span>Chain ID:</span>
                <span className="text-white">1025</span>
              </div>
              <div className="flex justify-between">
                <span>Currency:</span>
                <span className="text-white">TRUST</span>
              </div>
              <div className="flex justify-between">
                <span>Explorer:</span>
                <a 
                  href="https://testnet.explorer.intuition.systems" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  View on Explorer
                </a>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="text-lg font-bold text-yellow-400 mb-3">Smart Contract</h4>
            <div className="space-y-2 text-gray-300 text-sm">
              <div className="flex justify-between">
                <span>Badge Contract:</span>
                <span className="text-white font-mono text-xs">0x7890...badge</span>
              </div>
              <div className="flex justify-between">
                <span>Game Contract:</span>
                <span className="text-white font-mono text-xs">0xabcd...game</span>
              </div>
              <div className="flex justify-between">
                <span>Total Badges:</span>
                <span className="text-white">{mintedBadges.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Gas Fee:</span>
                <span className="text-white">~0.001 TRUST</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {!isConnected && (
        <div className="glass-morphism rounded-xl p-8 text-center">
          <div className="w-20 h-20 bg-gray-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">🔒</span>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Wallet Required</h3>
          <p className="text-gray-300">
            Connect your wallet to view and mint TRUSTworthy Badge NFTs
          </p>
        </div>
      )}
    </div>
  );
};

export default NFTBadgeSystem;
window.NFTBadgeSystem = NFTBadgeSystem;