/**
 * SCHOOL MANAGEMENT API - JAVASCRIPT EXAMPLES
 * 
 * This file contains JavaScript/Node.js examples for interacting
 * with the School Management API.
 */

// ================================================================
// 1. BASIC SETUP
// ================================================================

const BASE_URL = 'http://localhost:3000';

/**
 * Helper function to make API requests
 */
async function apiRequest(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const response = await fetch(url, { ...defaultOptions, ...options });
  const data = await response.json();

  if (!response.ok) {
    console.error(`API Error (${response.status}):`, data);
    throw new Error(data.message || 'API request failed');
  }

  return data;
}


// ================================================================
// 2. ADD SCHOOL EXAMPLES
// ================================================================

/**
 * Example 1: Add a single school
 */
async function addSingleSchool() {
  try {
    const result = await apiRequest('/api/addSchool', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Central High School',
        address: '123 Main Street, New York, NY',
        latitude: 40.7128,
        longitude: -74.0060
      })
    });

    console.log('School added successfully:', result);
    return result.schoolId;
  } catch (error) {
    console.error('Failed to add school:', error.message);
  }
}


/**
 * Example 2: Add multiple schools
 */
async function addMultipleSchools() {
  const schools = [
    {
      name: 'West Valley Academy',
      address: '456 Sunset Boulevard, Los Angeles, CA',
      latitude: 34.0522,
      longitude: -118.2437
    },
    {
      name: 'Chicago Central High',
      address: '789 Washington Ave, Chicago, IL',
      latitude: 41.8781,
      longitude: -87.6298
    },
    {
      name: 'Boston Latin School',
      address: '321 Charles Street, Boston, MA',
      latitude: 42.3601,
      longitude: -71.0589
    }
  ];

  for (const school of schools) {
    try {
      const result = await apiRequest('/api/addSchool', {
        method: 'POST',
        body: JSON.stringify(school)
      });
      console.log(`✓ Added: ${school.name} (ID: ${result.schoolId})`);
    } catch (error) {
      console.error(`✗ Failed to add ${school.name}:`, error.message);
    }
  }
}


/**
 * Example 3: Add school with error handling
 */
async function addSchoolWithValidation() {
  const schoolData = {
    name: 'New School',
    address: '999 Main Street',
    latitude: 40.7128,
    longitude: -74.0060
  };

  // Validate before sending
  if (!schoolData.name || !schoolData.address) {
    console.error('Name and address are required');
    return;
  }

  if (schoolData.latitude < -90 || schoolData.latitude > 90) {
    console.error('Latitude must be between -90 and 90');
    return;
  }

  if (schoolData.longitude < -180 || schoolData.longitude > 180) {
    console.error('Longitude must be between -180 and 180');
    return;
  }

  try {
    const result = await apiRequest('/api/addSchool', {
      method: 'POST',
      body: JSON.stringify(schoolData)
    });
    console.log('School added:', result);
  } catch (error) {
    console.error('Error:', error.message);
  }
}


/**
 * Example 4: Batch add schools with retry logic
 */
async function batchAddSchoolsWithRetry(schools, maxRetries = 3) {
  const results = {
    successful: [],
    failed: []
  };

  for (const school of schools) {
    let retries = 0;
    let success = false;

    while (retries < maxRetries && !success) {
      try {
        const result = await apiRequest('/api/addSchool', {
          method: 'POST',
          body: JSON.stringify(school)
        });
        results.successful.push({ school, result });
        success = true;
      } catch (error) {
        retries++;
        if (retries < maxRetries) {
          console.log(`Retry ${retries}/${maxRetries} for ${school.name}...`);
          await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
        } else {
          results.failed.push({ school, error: error.message });
        }
      }
    }
  }

  return results;
}


// ================================================================
// 3. LIST SCHOOLS EXAMPLES
// ================================================================

/**
 * Example 1: List schools from a specific location
 */
async function listSchoolsByLocation(latitude, longitude) {
  try {
    const result = await apiRequest(
      `/api/listSchools?latitude=${latitude}&longitude=${longitude}`
    );

    console.log(`Found ${result.count} schools sorted by proximity:`);
    result.schools.forEach((school, index) => {
      console.log(`${index + 1}. ${school.name} - ${school.distance} km away`);
    });

    return result.schools;
  } catch (error) {
    console.error('Failed to list schools:', error.message);
  }
}


/**
 * Example 2: List schools from New York
 */
async function listSchoolsFromNewYork() {
  return listSchoolsByLocation(40.7128, -74.0060);
}


/**
 * Example 3: Find closest school to a location
 */
async function findClosestSchool(latitude, longitude) {
  try {
    const result = await apiRequest(
      `/api/listSchools?latitude=${latitude}&longitude=${longitude}`
    );

    if (result.schools.length === 0) {
      console.log('No schools found');
      return null;
    }

    const closest = result.schools[0];
    console.log(`Closest school: ${closest.name}`);
    console.log(`Distance: ${closest.distance} km`);
    console.log(`Address: ${closest.address}`);
    return closest;
  } catch (error) {
    console.error('Failed to find closest school:', error.message);
  }
}


/**
 * Example 4: Find schools within a radius
 */
async function findSchoolsWithinRadius(latitude, longitude, radiusKm) {
  try {
    const result = await apiRequest(
      `/api/listSchools?latitude=${latitude}&longitude=${longitude}`
    );

    const schoolsInRadius = result.schools.filter(school => 
      school.distance <= radiusKm
    );

    console.log(`Found ${schoolsInRadius.length} schools within ${radiusKm} km:`);
    schoolsInRadius.forEach(school => {
      console.log(`- ${school.name} (${school.distance} km)`);
    });

    return schoolsInRadius;
  } catch (error) {
    console.error('Failed to find schools within radius:', error.message);
  }
}


/**
 * Example 5: Compare school proximity between two locations
 */
async function compareLocations(loc1, loc2) {
  try {
    const results1 = await apiRequest(
      `/api/listSchools?latitude=${loc1.latitude}&longitude=${loc1.longitude}`
    );
    const results2 = await apiRequest(
      `/api/listSchools?latitude=${loc2.latitude}&longitude=${loc2.longitude}`
    );

    console.log('Location 1 - Top 3 closest schools:');
    results1.schools.slice(0, 3).forEach((school, index) => {
      console.log(`${index + 1}. ${school.name} - ${school.distance} km`);
    });

    console.log('\nLocation 2 - Top 3 closest schools:');
    results2.schools.slice(0, 3).forEach((school, index) => {
      console.log(`${index + 1}. ${school.name} - ${school.distance} km`);
    });
  } catch (error) {
    console.error('Failed to compare locations:', error.message);
  }
}


// ================================================================
// 4. ADVANCED EXAMPLES
// ================================================================

/**
 * Example 1: Real-time location tracking with periodic school list updates
 */
class SchoolFinder {
  constructor(updateInterval = 30000) { // 30 seconds
    this.updateInterval = updateInterval;
    this.intervalId = null;
    this.currentLocation = null;
    this.schools = [];
  }

  startTracking(latitude, longitude) {
    this.currentLocation = { latitude, longitude };
    this.updateSchools();
    this.intervalId = setInterval(() => this.updateSchools(), this.updateInterval);
  }

  stopTracking() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  async updateSchools() {
    if (!this.currentLocation) return;

    try {
      const result = await apiRequest(
        `/api/listSchools?latitude=${this.currentLocation.latitude}&longitude=${this.currentLocation.longitude}`
      );
      this.schools = result.schools;
      console.log(`Updated schools list (${this.schools.length} schools)`);
      this.onSchoolsUpdated(this.schools);
    } catch (error) {
      console.error('Failed to update schools:', error.message);
    }
  }

  onSchoolsUpdated(schools) {
    // Override this method to handle school updates
    console.log('Schools updated:', schools);
  }

  getClosestSchool() {
    return this.schools[0] || null;
  }

  getSchoolsWithin(radiusKm) {
    return this.schools.filter(school => school.distance <= radiusKm);
  }
}

// Usage:
// const finder = new SchoolFinder(60000); // Update every 60 seconds
// finder.startTracking(40.7128, -74.0060); // Start from New York
// ...later...
// finder.stopTracking();


/**
 * Example 2: Generate a report of schools with distance statistics
 */
async function generateProximityReport(latitude, longitude) {
  try {
    const result = await apiRequest(
      `/api/listSchools?latitude=${latitude}&longitude=${longitude}`
    );

    const schools = result.schools;
    const distances = schools.map(s => s.distance);

    const stats = {
      totalSchools: schools.length,
      averageDistance: (distances.reduce((a, b) => a + b, 0) / distances.length).toFixed(2),
      closestSchool: schools[0],
      farthestSchool: schools[schools.length - 1],
      medianDistance: distances.sort((a, b) => a - b)[Math.floor(distances.length / 2)],
      schoolsWithin5Km: schools.filter(s => s.distance <= 5).length,
      schoolsWithin10Km: schools.filter(s => s.distance <= 10).length,
      schoolsWithin20Km: schools.filter(s => s.distance <= 20).length
    };

    console.log('=== PROXIMITY REPORT ===');
    console.log(`Total Schools: ${stats.totalSchools}`);
    console.log(`Average Distance: ${stats.averageDistance} km`);
    console.log(`Median Distance: ${stats.medianDistance} km`);
    console.log(`Closest: ${stats.closestSchool.name} (${stats.closestSchool.distance} km)`);
    console.log(`Farthest: ${stats.farthestSchool.name} (${stats.farthestSchool.distance} km)`);
    console.log(`Within 5 km: ${stats.schoolsWithin5Km} schools`);
    console.log(`Within 10 km: ${stats.schoolsWithin10Km} schools`);
    console.log(`Within 20 km: ${stats.schoolsWithin20Km} schools`);

    return stats;
  } catch (error) {
    console.error('Failed to generate report:', error.message);
  }
}


// ================================================================
// 5. USAGE EXAMPLES / MAIN
// ================================================================

async function main() {
  console.log('=== SCHOOL MANAGEMENT API - JAVASCRIPT EXAMPLES ===\n');

  try {
    // Test 1: Add a school
    console.log('Test 1: Adding a school...');
    const schoolId = await addSingleSchool();
    console.log(`School ID: ${schoolId}\n`);

    // Test 2: Add multiple schools
    console.log('Test 2: Adding multiple schools...');
    await addMultipleSchools();
    console.log();

    // Test 3: List schools from New York
    console.log('Test 3: Listing schools from New York...');
    await listSchoolsFromNewYork();
    console.log();

    // Test 4: Find closest school to Boston
    console.log('Test 4: Finding closest school to Boston...');
    await findClosestSchool(42.3601, -71.0589);
    console.log();

    // Test 5: Find schools within 15 km of Los Angeles
    console.log('Test 5: Finding schools within 15 km of Los Angeles...');
    await findSchoolsWithinRadius(34.0522, -118.2437, 15);
    console.log();

    // Test 6: Generate proximity report
    console.log('Test 6: Generating proximity report for Chicago...');
    await generateProximityReport(41.8781, -87.6298);

  } catch (error) {
    console.error('Main error:', error);
  }
}

// Uncomment to run the main function
// main();

// ================================================================
// EXPORTS FOR MODULE USAGE
// ================================================================

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    apiRequest,
    addSingleSchool,
    addMultipleSchools,
    listSchoolsByLocation,
    listSchoolsFromNewYork,
    findClosestSchool,
    findSchoolsWithinRadius,
    compareLocations,
    SchoolFinder,
    generateProximityReport
  };
}
