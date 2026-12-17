/** * Synchronized Cluster Game Configuration
 * Matches Python GameConfig v1.0
 */

const BASE_RTP = 0.97;
const WIN_CAP = 50000.0;

export default {
  providerName: 'sample_provider',
  gameName: 'Sample Cluster Game',
  gameID: '0_0_cluster',
  rtp: BASE_RTP,
  winType: 'cluster',
  numReels: 6,
  numRows: [5, 5, 5, 5, 5, 5],
  maxBoardMultiplier: 2048,

  // Added missing Super Spin and aligned properties
  betModes: {
    base: { 
        cost: 1.0, 
        rtp: BASE_RTP, 
        max_win: WIN_CAP, 
        isFeature: true, 
        isBuyBonus: false,
        autoCloseDisabled: false 
    },
    bonus: { 
        cost: 200.0, 
        rtp: BASE_RTP, 
        max_win: WIN_CAP, 
        isFeature: false, 
        isBuyBonus: true,
        autoCloseDisabled: false 
    },
    super_spin: { 
        cost: 150.0, 
        rtp: BASE_RTP, 
        max_win: WIN_CAP, 
        isFeature: true, 
        isBuyBonus: false,
        autoCloseDisabled: false 
    },
  },

  // Added missing trigger thresholds
  freespinTriggers: {
    basegame: { 4: 10, 5: 12, 6: 15, 7: 18, 8: 20 },
    freegame: { 3: 5, 4: 8, 5: 10, 6: 12, 7: 15, 8: 18 },
  },
  anticipationTriggers: {
    basegame: 3,
    freegame: 2
  },

  symbols: {
    W: { paytable: null, special_properties: ['wild', 'multiplier'] },
    S: { paytable: null, special_properties: ['scatter'] },
    H1: { paytable: createPay(1.5, 5.0, 50.0, 150.0) },
    H2: { paytable: createPay(1.2, 3.5, 35.0, 100.0) },
    H3: { paytable: createPay(1.0, 2.5, 25.0, 80.0) },
    H4: { paytable: createPay(0.7, 2.0, 15.0, 60.0) },
    L1: { paytable: createPay(0.5, 1.5, 12.0, 50.0) },
    L2: { paytable: createPay(0.4, 1.2, 9.0, 35.0) },
    L3: { paytable: createPay(0.3, 0.9, 6.0, 25.0) },
    L4: { paytable: createPay(0.2, 0.6, 4.0, 15.0) },
  },

  // Included the WCAP reel set
  reels: { 
    basegame: 'BR0.csv', 
    freegame: 'FR0.csv',
    wincap: 'WCAP.csv' 
  }
};

/**
 * Creates a paytable mapped to cluster sizes.
 * Logic: 5-5 (v1), 6-8 (v2), 9-12 (v3), 13-30 (v4)
 */
function createPay(v1, v2, v3, v4) {
  let pay = {};
  for (let count = 5; count <= 30; count++) {
    if (count <= 5) pay[count] = v1;
    else if (count <= 8) pay[count] = v2;
    else if (count <= 12) pay[count] = v3;
    else pay[count] = v4;
  }
  return pay;
}