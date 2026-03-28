const pool = require('./db');

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return Math.round(distance * 100) / 100; // Round to 2 decimal places
}

/**
 * Validate input data for adding a school
 */
function validateSchoolData(data) {
  const errors = [];

  // Validate name
  if (!data.name || typeof data.name !== 'string' || data.name.trim() === '') {
    errors.push('School name is required and must be a non-empty string');
  } else if (data.name.length > 255) {
    errors.push('School name must not exceed 255 characters');
  }

  // Validate address
  if (!data.address || typeof data.address !== 'string' || data.address.trim() === '') {
    errors.push('School address is required and must be a non-empty string');
  } else if (data.address.length > 255) {
    errors.push('School address must not exceed 255 characters');
  }

  // Validate latitude
  if (data.latitude === undefined || data.latitude === null) {
    errors.push('Latitude is required');
  } else if (typeof data.latitude !== 'number' && isNaN(parseFloat(data.latitude))) {
    errors.push('Latitude must be a valid number');
  } else {
    const lat = parseFloat(data.latitude);
    if (lat < -90 || lat > 90) {
      errors.push('Latitude must be between -90 and 90');
    }
  }

  // Validate longitude
  if (data.longitude === undefined || data.longitude === null) {
    errors.push('Longitude is required');
  } else if (typeof data.longitude !== 'number' && isNaN(parseFloat(data.longitude))) {
    errors.push('Longitude must be a valid number');
  } else {
    const lon = parseFloat(data.longitude);
    if (lon < -180 || lon > 180) {
      errors.push('Longitude must be between -180 and 180');
    }
  }

  return {
    isValid: errors.length === 0,
    errors: errors
  };
}

/**
 * Add a new school to the database
 */
async function addSchool(name, address, latitude, longitude) {
  // Validate input data
  const validation = validateSchoolData({ name, address, latitude, longitude });
  if (!validation.isValid) {
    return {
      success: false,
      message: 'Validation failed',
      errors: validation.errors
    };
  }

  try {
    const connection = await pool.getConnection();
    
    const query = 'INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)';
    const [result] = await connection.execute(query, [
      name.trim(),
      address.trim(),
      parseFloat(latitude),
      parseFloat(longitude)
    ]);
    
    connection.release();

    return {
      success: true,
      message: 'School added successfully',
      schoolId: result.insertId
    };
  } catch (error) {
    console.error('Database error:', error);
    return {
      success: false,
      message: 'Failed to add school',
      error: error.message
    };
  }
}

/**
 * Get all schools sorted by distance from user location
 */
async function listSchools(userLatitude, userLongitude) {
  // Validate user coordinates
  const validation = validateSchoolData({
    name: 'dummy',
    address: 'dummy',
    latitude: userLatitude,
    longitude: userLongitude
  });

  if (!validation.isValid) {
    return {
      success: false,
      message: 'Invalid user coordinates',
      errors: validation.errors.filter(err => 
        err.includes('Latitude') || err.includes('Longitude')
      )
    };
  }

  try {
    const connection = await pool.getConnection();
    
    const query = 'SELECT * FROM schools';
    const [schools] = await connection.execute(query);
    
    connection.release();

    // Calculate distance for each school and sort by proximity
    const schoolsWithDistance = schools.map(school => ({
      ...school,
      distance: calculateDistance(
        parseFloat(userLatitude),
        parseFloat(userLongitude),
        school.latitude,
        school.longitude
      )
    }));

    // Sort by distance (ascending - closest first)
    schoolsWithDistance.sort((a, b) => a.distance - b.distance);

    return {
      success: true,
      message: 'Schools retrieved successfully',
      count: schoolsWithDistance.length,
      schools: schoolsWithDistance
    };
  } catch (error) {
    console.error('Database error:', error);
    return {
      success: false,
      message: 'Failed to retrieve schools',
      error: error.message
    };
  }
}

module.exports = {
  addSchool,
  listSchools,
  validateSchoolData,
  calculateDistance
};
