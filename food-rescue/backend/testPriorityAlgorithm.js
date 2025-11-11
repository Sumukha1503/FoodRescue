const { 
  prioritizeDonations, 
  optimizeDeliveryRoutes,
  calculatePriorityScore,
  getPriorityLevel,
  getTimeToUnsafe
} = require('./utils/priorityAlgorithm');

// Sample test data
const sampleDonations = [
  {
    _id: '1',
    title: 'Freshly Cooked Meals',
    category: 'cooked',
    expiryDate: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
    storageCondition: 'hot',
    urgency: 'high',
    distance: 5,
    quantity: {
      value: 50,
      unit: 'servings'
    },
    donor: {
      name: 'Local Restaurant',
      organization: 'Tasty Bites',
      phone: '123-456-7890'
    }
  },
  {
    _id: '2',
    title: 'Dairy Products',
    category: 'dairy',
    expiryDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    storageCondition: 'refrigerated',
    urgency: 'medium',
    distance: 12,
    quantity: {
      value: 30,
      unit: 'kg'
    },
    donor: {
      name: 'Dairy Farm',
      organization: 'Fresh Milk Co.',
      phone: '098-765-4321'
    }
  },
  {
    _id: '3',
    title: 'Bakery Items',
    category: 'bakery',
    expiryDate: new Date(Date.now() - 2 * 60 * 60 * 1000), // Expired 2 hours ago
    createdAt: new Date(Date.now() - 10 * 60 * 60 * 1000), // 10 hours ago
    storageCondition: 'room_temperature',
    urgency: 'critical',
    distance: 8,
    quantity: {
      value: 100,
      unit: 'pieces'
    },
    donor: {
      name: 'City Bakery',
      organization: 'Golden Crust',
      phone: '555-123-4567'
    }
  },
  {
    _id: '4',
    title: 'Fresh Vegetables',
    category: 'raw',
    expiryDate: new Date(Date.now() + 48 * 60 * 60 * 1000), // 48 hours from now
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
    storageCondition: 'refrigerated',
    urgency: 'low',
    distance: 20,
    quantity: {
      value: 25,
      unit: 'kg'
    },
    donor: {
      name: 'Organic Farm',
      organization: 'Green Acres',
      phone: '444-987-6543'
    }
  },
  {
    _id: '5',
    title: 'Canned Goods',
    category: 'packaged',
    expiryDate: new Date(Date.now() + 168 * 60 * 60 * 1000), // 1 week from now
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 24 hours ago
    storageCondition: 'room_temperature',
    urgency: 'medium',
    distance: 15,
    quantity: {
      value: 75,
      unit: 'pieces'
    },
    donor: {
      name: 'Food Distributor',
      organization: 'Pantry Plus',
      phone: '333-654-0987'
    }
  }
];

console.log('🧪 Testing Priority Algorithm...\n');

// Test 1: Calculate priority scores for all donations
console.log('Test 1: Calculating priority scores for all donations...\n');
sampleDonations.forEach(donation => {
  const score = calculatePriorityScore(donation);
  const level = getPriorityLevel(score);
  console.log(`  ${donation.title}:`);
  console.log(`    Priority Score: ${score}`);
  console.log(`    Priority Level: ${level}`);
  console.log(`    Time to Unsafe: ${getTimeToUnsafe(donation)}`);
  console.log('');
});

// Test 2: Prioritize and sort donations
console.log('Test 2: Prioritizing and sorting donations...\n');
const prioritized = prioritizeDonations(sampleDonations);

console.log('Sorted Donations by Priority:');
console.log('─'.repeat(50));
prioritized.forEach((donation, index) => {
  console.log(`${index + 1}. ${donation.title}`);
  console.log(`   Priority Score: ${donation.priorityScore}`);
  console.log(`   Priority Level: ${donation.priorityLevel}`);
  console.log(`   Current Quality: ${donation.currentQuality}%`);
  console.log(`   Hours Until Expiry: ${donation.hoursUntilExpiry}`);
  console.log(`   Time to Unsafe: ${donation.timeToUnsafe}`);
  console.log('');
});

// Test 3: Optimize delivery routes
console.log('Test 3: Optimizing delivery routes...\n');
const routes = optimizeDeliveryRoutes(sampleDonations);

console.log('Optimized Delivery Routes:');
console.log('─'.repeat(50));
routes.forEach(route => {
  console.log(`Route ${route.routeId} (${route.priority}):`);
  console.log(`  Items: ${route.totalItems}`);
  console.log(`  Estimated Time: ${route.estimatedTime} minutes`);
  console.log(`  Donations:`);
  route.donations.forEach(donation => {
    console.log(`    - ${donation.title}`);
  });
  console.log('');
});

console.log('✨ All tests completed successfully!');