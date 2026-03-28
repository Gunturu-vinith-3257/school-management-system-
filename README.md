# School Management API

A Node.js RESTful API for managing school data with location-based proximity sorting built with Express.js and MySQL.

## Features

- ✅ Add new schools with validation
- ✅ List all schools sorted by proximity to user location
- ✅ Distance calculation using Haversine formula
- ✅ Comprehensive input validation
- ✅ Error handling and logging
- ✅ RESTful API design

## Prerequisites

- **Node.js** (v14 or higher)
- **MySQL** (v5.7 or higher)
- **npm** (v6 or higher)

## Installation

### 1. Clone/Extract the Project
```bash
cd school-management
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup MySQL Database

#### Option A: Using MySQL Command Line
```bash
mysql -u root -p < setup.sql
```

#### Option B: Using MySQL Workbench
1. Open MySQL Workbench
2. Open the `setup.sql` file
3. Execute the script

#### Option C: Manual Setup
1. Create database: `CREATE DATABASE school_management;`
2. Create table with the structure from `setup.sql`
3. (Optional) Insert sample data

### 4. Configure Environment Variables

Edit the `.env` file with your MySQL credentials:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=school_management
DB_PORT=3306
PORT=3000
NODE_ENV=development
```

### 5. Start the Server

**Development mode (with auto-restart):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

You should see:
```
╔════════════════════════════════════════╗
║    School Management API Running       ║
╟────────────────────────────────────────╢
║ Server: http://localhost:3000
║ Environment: development
║ Database: school_management (localhost)
╚════════════════════════════════════════╝
```

---

## API Documentation

### 1. Health Check
**Endpoint:** `GET /health`

**Response:**
```json
{
  "status": "OK",
  "message": "School Management API is running",
  "timestamp": "2024-03-28T10:30:00.000Z"
}
```

---

### 2. Add School API

**Endpoint:** `POST /api/addSchool`

**Method:** POST

**Content-Type:** `application/json`

**Request Body:**
```json
{
  "name": "Central High School",
  "address": "123 Main Street, New York, NY",
  "latitude": 40.7128,
  "longitude": -74.0060
}
```

**Required Fields:**
- `name` (string, 1-255 characters): Name of the school
- `address` (string, 1-255 characters): Physical address of the school
- `latitude` (number, -90 to 90): Latitude coordinate
- `longitude` (number, -180 to 180): Longitude coordinate

**Success Response (201):**
```json
{
  "success": true,
  "message": "School added successfully",
  "schoolId": 6
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "School name is required and must be a non-empty string",
    "Latitude must be between -90 and 90"
  ]
}
```

**Validation Rules:**
- Name: Non-empty string, max 255 characters
- Address: Non-empty string, max 255 characters
- Latitude: Valid number between -90 and 90
- Longitude: Valid number between -180 and 180

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/addSchool \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Central High School",
    "address": "123 Main Street, New York, NY",
    "latitude": 40.7128,
    "longitude": -74.0060
  }'
```

---

### 3. List Schools API

**Endpoint:** `GET /api/listSchools`

**Method:** GET

**Query Parameters:**
- `latitude` (required): User's latitude coordinate
- `longitude` (required): User's longitude coordinate

**Example URL:**
```
GET /api/listSchools?latitude=40.7128&longitude=-74.0060
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Schools retrieved successfully",
  "count": 5,
  "schools": [
    {
      "id": 1,
      "name": "Central High School",
      "address": "123 Main St, New York, NY",
      "latitude": 40.7128,
      "longitude": -74.0060,
      "created_at": "2024-03-28T08:00:00.000Z",
      "updated_at": "2024-03-28T08:00:00.000Z",
      "distance": 0
    },
    {
      "id": 2,
      "name": "East Side Academy",
      "address": "456 Park Ave, New York, NY",
      "latitude": 40.7689,
      "longitude": -73.9830,
      "created_at": "2024-03-28T08:00:00.000Z",
      "updated_at": "2024-03-28T08:00:00.000Z",
      "distance": 6.28
    }
  ]
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Invalid user coordinates",
  "errors": [
    "Latitude must be between -90 and 90"
  ]
}
```

**Query Parameter Validation:**
- Latitude: Valid number between -90 and 90
- Longitude: Valid number between -180 and 180

**cURL Example:**
```bash
curl "http://localhost:3000/api/listSchools?latitude=40.7128&longitude=-74.0060"
```

**JavaScript Fetch Example:**
```javascript
fetch('/api/listSchools?latitude=40.7128&longitude=-74.0060')
  .then(response => response.json())
  .then(data => console.log(data));
```

---

## Distance Calculation

The API uses the **Haversine formula** to calculate the great-circle distance between two points on a sphere given their longitudes and latitudes.

**Formula:**
```
a = sin²(Δlat/2) + cos(lat1) × cos(lat2) × sin²(Δlon/2)
c = 2 × atan2(√a, √(1−a))
d = R × c
```

Where:
- Δlat = lat2 - lat1
- Δlon = lon2 - lon1
- R = Earth's radius (≈ 6,371 km)
- d = distance in kilometers

**Distance is rounded to 2 decimal places.**

---

## Database Schema

### schools Table
```sql
CREATE TABLE schools (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address VARCHAR(255) NOT NULL,
  latitude FLOAT NOT NULL,
  longitude FLOAT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_latitude (latitude),
  INDEX idx_longitude (longitude),
  UNIQUE KEY unique_school (name, address, latitude, longitude)
);
```

**Indexes:**
- Primary Key: `id`
- Indexes: `latitude`, `longitude`
- Unique Constraint: Prevents duplicate schools

---

## Project Structure

```
school-management/
├── server.js                 # Main Express server
├── routes.js                 # API endpoints/routes
├── schoolController.js       # Business logic and validation
├── db.js                     # MySQL connection pool
├── setup.sql                 # Database setup script
├── package.json              # Dependencies and scripts
├── .env                      # Environment variables
└── README.md                 # This file
```

---

## Error Handling

The API provides comprehensive error handling:

### Error Response Status Codes
- `200`: Successful GET request
- `201`: Successful POST request (resource created)
- `400`: Bad request (validation errors, missing parameters)
- `404`: Endpoint not found
- `500`: Internal server error

### Error Response Format
```json
{
  "success": false,
  "message": "User-friendly error message",
  "errors": ["Specific error details"],
  "error": "Technical error details (development only)"
}
```

---

## Testing the API

### Using cURL

**Add a School:**
```bash
curl -X POST http://localhost:3000/api/addSchool \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Liberty High School",
    "address": "999 Freedom Ave, Boston, MA",
    "latitude": 42.3601,
    "longitude": -71.0589
  }'
```

**List Schools by Proximity:**
```bash
curl "http://localhost:3000/api/listSchools?latitude=42.3601&longitude=-71.0589"
```

### Using Postman

1. **Add School:**
   - Method: POST
   - URL: `http://localhost:3000/api/addSchool`
   - Body (raw JSON):
   ```json
   {
     "name": "Tech Academy",
     "address": "456 Innovation Drive, San Francisco, CA",
     "latitude": 37.7749,
     "longitude": -122.4194
   }
   ```

2. **List Schools:**
   - Method: GET
   - URL: `http://localhost:3000/api/listSchools?latitude=37.7749&longitude=-122.4194`

---

## Troubleshooting

### 1. Database Connection Failed
**Error:** `Error: connect ECONNREFUSED 127.0.0.1:3306`

**Solution:**
- Ensure MySQL is running
- Check DB credentials in `.env` file
- Verify MySQL port (default: 3306)

### 2. Database Not Found
**Error:** `Unknown database 'school_management'`

**Solution:**
- Run the `setup.sql` script
- Check database name in `.env`

### 3. Port Already in Use
**Error:** `Error: listen EADDRINUSE :::3000`

**Solution:**
- Change PORT in `.env` file
- Or kill the process using port 3000

### 4. Missing Dependencies
**Error:** `Cannot find module 'express'`

**Solution:**
```bash
npm install
```

---

## Performance Optimization

- **Connection Pooling**: MySQL connection pool with limit of 10
- **Indexes**: Database indexes on `latitude` and `longitude` for faster queries
- **Unique Constraint**: Prevents duplicate school records
- **Distance Caching**: Can be implemented for frequently accessed data

---

## Security Considerations

- Input validation on all endpoints
- SQL injection prevention using prepared statements
- CORS can be enabled if needed
- Environment variables for sensitive data
- Rate limiting can be added for production

---

## Future Enhancements

1. Authentication and Authorization (JWT)
2. Update and Delete school endpoints
3. Search by school name or address
4. Pagination for large result sets
5. Radius-based filtering (schools within X km)
6. Caching with Redis
7. Database query optimization
8. API rate limiting
9. Comprehensive logging
10. Unit and integration tests

---

## Sample Coordinates

For testing, here are some real-world coordinates:

| Location | Latitude | Longitude |
|----------|----------|-----------|
| New York, NY | 40.7128 | -74.0060 |
| Los Angeles, CA | 34.0522 | -118.2437 |
| Chicago, IL | 41.8781 | -87.6298 |
| Houston, TX | 29.7604 | -95.3698 |
| Phoenix, AZ | 33.4484 | -112.0742 |
| Boston, MA | 42.3601 | -71.0589 |
| San Francisco, CA | 37.7749 | -122.4194 |

---

## License

ISC

---

## Support

For issues or questions, please check the error messages in the console and refer to the troubleshooting section.

---

**Happy Coding! 🚀**
