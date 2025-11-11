/**
 * FOOD RESCUE - SMART DELIVERY PRIORITIZATION ALGORITHM
 * Calculates priority scores based on multiple factors including real-time quality degradation
 */

// Perishability rates (quality loss per hour as percentage)
const PERISHABILITY_RATES = {
  cooked: 8.0,      // Cooked food degrades fastest (8% per hour)
  dairy: 6.0,       // Dairy products
  bakery: 5.0,      // Bread, pastries
  raw: 3.0,         // Raw vegetables, fruits
  packaged: 1.0,    // Packaged/preserved food
  other: 4.0        // Default category
};

// Storage condition multipliers
const STORAGE_CONDITIONS = {
  refrigerated: 0.5,      // Slows degradation by 50%
  frozen: 0.2,           // Slows degradation by 80%
  room_temperature: 1.0, // Normal degradation
  hot: 1.5              // Accelerates degradation by 50%
};

// Urgency multipliers
const URGENCY_MULTIPLIERS = {
  low: 1.0,
  medium: 1.5,
  high: 2.5,
  critical: 4.0
};

// Weight configuration for scoring
const SCORING_WEIGHTS = {
  quality: 0.40,      // 40% - Most important
  urgency: 0.25,      // 25%
  distance: 0.15,     // 15%
  impact: 0.12,       // 12%
  category: 0.08      // 8%
};

/**
 * Calculate time until expiry in hours
 */
function getTimeUntilExpiry(expiryDate) {
  const now = new Date();
  const expiry = new Date(expiryDate);
  const diffMs = expiry - now;
  const diffHours = diffMs / (1000 * 60 * 60);
  return Math.max(0, diffHours);
}

/**
 * Calculate current food quality (0-100)
 * Quality degrades over time based on food type and storage
 */
function calculateCurrentQuality(donation, currentTime = new Date()) {
  const {
    category,
    expiryDate,
    createdAt,
    storageCondition = 'room_temperature'
  } = donation;

  // Get base perishability rate
  const baseRate = PERISHABILITY_RATES[category] || PERISHABILITY_RATES.other;
  
  // Apply storage condition multiplier
  const storageMultiplier = STORAGE_CONDITIONS[storageCondition] || 1.0;
  const effectiveRate = baseRate * storageMultiplier;

  // Calculate hours since creation
  const created = new Date(createdAt);
  const hoursElapsed = (currentTime - created) / (1000 * 60 * 60);

  // Calculate hours until expiry
  const hoursUntilExpiry = getTimeUntilExpiry(expiryDate);

  // Calculate quality loss
  const qualityLoss = hoursElapsed * effectiveRate;
  
  // Starting quality is 100, degraded by loss percentage
  let currentQuality = 100 - qualityLoss;

  // If past expiry, quality drops dramatically
  if (hoursUntilExpiry <= 0) {
    currentQuality = Math.max(0, currentQuality - 50);
  }

  // Quality can't be negative or over 100
  return Math.max(0, Math.min(100, currentQuality));
}

/**
 * Calculate quality degradation score (0-100)
 * Higher score = more urgent (quality degrading faster)
 */
function calculateQualityScore(donation) {
  const currentQuality = calculateCurrentQuality(donation);
  const hoursUntilExpiry = getTimeUntilExpiry(donation.expiryDate);

  // If expired, maximum urgency
  if (hoursUntilExpiry <= 0) {
    return 100;
  }

  // Calculate degradation rate
  const category = donation.category || 'other';
  const perishabilityRate = PERISHABILITY_RATES[category];

  // Score based on current quality and time remaining
  let score = 0;

  // Lower quality = higher score (more urgent)
  if (currentQuality < 30) {
    score += 50;
  } else if (currentQuality < 50) {
    score += 35;
  } else if (currentQuality < 70) {
    score += 20;
  } else {
    score += 10;
  }

  // Less time = higher score
  if (hoursUntilExpiry < 2) {
    score += 40;
  } else if (hoursUntilExpiry < 6) {
    score += 30;
  } else if (hoursUntilExpiry < 12) {
    score += 20;
  } else if (hoursUntilExpiry < 24) {
    score += 10;
  }

  // Higher perishability = higher score
  score += (perishabilityRate / 10) * 10;

  return Math.min(100, score);
}

/**
 * Calculate urgency score based on manual urgency flag
 */
function calculateUrgencyScore(donation) {
  const urgency = donation.urgency || 'medium';
  const multiplier = URGENCY_MULTIPLIERS[urgency];
  return multiplier * 25; // Scale to 0-100 range
}

/**
 * Calculate distance score (mock implementation - replace with real coordinates)
 * Lower distance = higher score
 */
function calculateDistanceScore(donation, userLocation = null) {
  // In production, calculate actual distance using coordinates
  // For now, use a mock distance based on some factors
  
  if (donation.distance) {
    // Distance in km, closer is better
    // Max reasonable distance is 50km
    const normalizedDistance = Math.min(donation.distance, 50) / 50;
    return (1 - normalizedDistance) * 100;
  }

  // Default middle score if no distance data
  return 50;
}

/**
 * Calculate impact score based on quantity and beneficiaries
 */
function calculateImpactScore(donation) {
  const quantity = donation.quantity?.value || 0;
  const unit = donation.quantity?.unit || 'pieces';

  let score = 0;

  // Score based on quantity (assuming it feeds more people)
  if (unit === 'servings') {
    if (quantity >= 100) score = 100;
    else if (quantity >= 50) score = 80;
    else if (quantity >= 20) score = 60;
    else score = 40;
  } else if (unit === 'kg') {
    if (quantity >= 50) score = 100;
    else if (quantity >= 20) score = 80;
    else if (quantity >= 10) score = 60;
    else score = 40;
  } else {
    // Generic scoring
    if (quantity >= 100) score = 90;
    else if (quantity >= 50) score = 70;
    else score = 50;
  }

  return score;
}

/**
 * Calculate category/perishability score
 */
function calculateCategoryScore(donation) {
  const category = donation.category || 'other';
  const perishabilityRate = PERISHABILITY_RATES[category];
  
  // Higher perishability = higher priority score
  return (perishabilityRate / 8.0) * 100;
}

/**
 * MAIN PRIORITY CALCULATION
 * Returns a priority score between 0-100 (higher = more urgent)
 */
function calculatePriorityScore(donation, userLocation = null) {
  const qualityScore = calculateQualityScore(donation);
  const urgencyScore = calculateUrgencyScore(donation);
  const distanceScore = calculateDistanceScore(donation, userLocation);
  const impactScore = calculateImpactScore(donation);
  const categoryScore = calculateCategoryScore(donation);

  // Weighted sum
  const priorityScore = 
    (SCORING_WEIGHTS.quality * qualityScore) +
    (SCORING_WEIGHTS.urgency * urgencyScore) +
    (SCORING_WEIGHTS.distance * distanceScore) +
    (SCORING_WEIGHTS.impact * impactScore) +
    (SCORING_WEIGHTS.category * categoryScore);

  return Math.round(priorityScore * 100) / 100; // Round to 2 decimals
}

/**
 * Determine priority level based on score
 */
function getPriorityLevel(score) {
  if (score >= 80) return 'CRITICAL';
  if (score >= 60) return 'HIGH';
  if (score >= 40) return 'MEDIUM';
  return 'LOW';
}

/**
 * Get estimated time before food becomes unsafe
 */
function getTimeToUnsafe(donation) {
  const currentQuality = calculateCurrentQuality(donation);
  const category = donation.category || 'other';
  const degradationRate = PERISHABILITY_RATES[category];

  if (currentQuality < 30) {
    return 'URGENT - Less than 2 hours';
  }

  // Calculate hours until quality drops below 30%
  const hoursRemaining = (currentQuality - 30) / degradationRate;

  if (hoursRemaining < 2) {
    return `URGENT - Less than 2 hours`;
  } else if (hoursRemaining < 6) {
    return `${Math.round(hoursRemaining)} hours`;
  } else if (hoursRemaining < 24) {
    return `${Math.round(hoursRemaining)} hours`;
  } else {
    const days = Math.round(hoursRemaining / 24);
    return `${days} day${days > 1 ? 's' : ''}`;
  }
}

/**
 * MAIN FUNCTION: Prioritize and sort multiple donations
 */
function prioritizeDonations(donations, userLocation = null) {
  console.log('Prioritizing donations. Input donations:', donations.map(d => d.id));
  const currentTime = new Date();

  // Calculate scores for all donations
  const prioritizedDonations = donations.map(donation => {
    const priorityScore = calculatePriorityScore(donation, userLocation);
    const currentQuality = calculateCurrentQuality(donation, currentTime);
    const priorityLevel = getPriorityLevel(priorityScore);
    const timeToUnsafe = getTimeToUnsafe(donation);
    const hoursUntilExpiry = getTimeUntilExpiry(donation.expiryDate);

    const scoreBreakdown = {
      quality: calculateQualityScore(donation),
      urgency: calculateUrgencyScore(donation),
      distance: calculateDistanceScore(donation, userLocation),
      impact: calculateImpactScore(donation),
      category: calculateCategoryScore(donation)
    };

    console.log(`Donation ${donation.id}: Score ${priorityScore.toFixed(2)}, Level ${priorityLevel}, Breakdown:`, scoreBreakdown);

    return {
      ...donation,
      priorityScore,
      priorityLevel,
      currentQuality: Math.round(currentQuality),
      timeToUnsafe,
      hoursUntilExpiry: Math.round(hoursUntilExpiry * 10) / 10,
      scoreBreakdown
    };
  });

  // Sort by priority score (highest first)
  prioritizedDonations.sort((a, b) => b.priorityScore - a.priorityScore);

  console.log('Prioritization complete. Sorted donations:', prioritizedDonations.map(d => ({ id: d.id, score: d.priorityScore, level: d.priorityLevel })));

  return prioritizedDonations;
}

/**
 * Get recommended delivery routes (batch optimization)
 */
function optimizeDeliveryRoutes(donations, maxBatchSize = 5) {
  const prioritized = prioritizeDonations(donations);
  
  const routes = [];
  const criticalBatch = [];
  const highBatch = [];
  const normalBatch = [];

  prioritized.forEach(donation => {
    if (donation.priorityLevel === 'CRITICAL') {
      criticalBatch.push(donation);
    } else if (donation.priorityLevel === 'HIGH') {
      highBatch.push(donation);
    } else {
      normalBatch.push(donation);
    }
  });

  // Create routes with batch limits
  const createBatches = (items, priority) => {
    for (let i = 0; i < items.length; i += maxBatchSize) {
      routes.push({
        routeId: routes.length + 1,
        priority,
        donations: items.slice(i, i + maxBatchSize),
        totalItems: items.slice(i, i + maxBatchSize).length,
        estimatedTime: items.slice(i, i + maxBatchSize).length * 15 // 15 min per stop
      });
    }
  };

  createBatches(criticalBatch, 'CRITICAL');
  createBatches(highBatch, 'HIGH');
  createBatches(normalBatch, 'NORMAL');

  return routes;
}

module.exports = {
  calculateCurrentQuality,
  calculatePriorityScore,
  prioritizeDonations,
  optimizeDeliveryRoutes,
  getPriorityLevel,
  getTimeToUnsafe,
  PERISHABILITY_RATES,
  SCORING_WEIGHTS
};