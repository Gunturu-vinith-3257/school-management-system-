const express = require('express');
const router = express.Router();
const { addSchool, listSchools } = require('./schoolController');

/**
 * POST /addSchool
 * Add a new school to the database
 * Body: { name, address, latitude, longitude }
 */
router.post('/addSchool', async (req, res) => {
  try {
    const { name, address, latitude, longitude } = req.body;

    // Check if all required fields are provided
    if (!name || !address || latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
        requiredFields: ['name', 'address', 'latitude', 'longitude']
      });
    }

    const result = await addSchool(name, address, latitude, longitude);

    if (result.success) {
      return res.status(201).json(result);
    } else {
      return res.status(400).json(result);
    }
  } catch (error) {
    console.error('Error in addSchool endpoint:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

/**
 * GET /listSchools
 * Retrieve all schools sorted by proximity to user location
 * Query params: latitude, longitude
 */
router.get('/listSchools', async (req, res) => {
  try {
    const { latitude, longitude } = req.query;

    // Check if coordinates are provided
    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Missing required query parameters',
        requiredParams: ['latitude', 'longitude'],
        example: '/listSchools?latitude=40.7128&longitude=-74.0060'
      });
    }

    const result = await listSchools(latitude, longitude);

    if (result.success) {
      return res.status(200).json(result);
    } else {
      return res.status(400).json(result);
    }
  } catch (error) {
    console.error('Error in listSchools endpoint:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

module.exports = router;
