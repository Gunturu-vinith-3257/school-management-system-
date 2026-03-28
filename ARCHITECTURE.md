# Architecture and Design Documentation

## Table of Contents
1. [System Architecture](#system-architecture)
2. [Technology Stack](#technology-stack)
3. [Design Patterns](#design-patterns)
4. [Distance Calculation](#distance-calculation)
5. [Data Flow](#data-flow)
6. [Performance Considerations](#performance-considerations)
7. [Security Implementation](#security-implementation)
8. [Error Handling Strategy](#error-handling-strategy)

---

## System Architecture

### High-Level Overview

```
┌─────────────┐
│   Client    │
│ (Browser/   │
│  Postman)   │
└──────┬──────┘
       │ HTTP Request
       ▼
┌──────────────────┐
│   Express.js     │
│   Server         │
│  (Node.js)       │
└────────┬─────────┘
         │
    ┌────┴─────────────────┐
    │                      │
    ▼                      ▼
┌────────────────┐   ┌──────────────┐
│ Route Handler  │   │ Controller   │
│  (routes.js)   │   │(school       │
│                │   │ Controller.js)
└────────┬───────┘   └────────┬─────┘
         │                    │
         │  Query/Insert      │
         └────────┬──────────┘
                  ▼
         ┌─────────────────┐
         │  MySQL Database │
         │  (schools table)│
         └─────────────────┘
```

### Layered Architecture

```
┌──────────────────────────────────┐
│      API Routes Layer            │  Where HTTP requests are mapped to handlers
│   (Express routes)               │
├──────────────────────────────────┤
│  Business Logic Layer            │  Where validation and business rules are applied
│  (schoolController.js)           │
├──────────────────────────────────┤
│   Data Access Layer              │  Where database operations occur
│   (MySQL connection pool)        │
├──────────────────────────────────┤
│    Database Layer                │  MySQL with schools table
│   (school_management DB)         │
└──────────────────────────────────┘
```

---

## Technology Stack

### Backend Framework
- **Express.js** (v4.18.2): Lightweight, fast, and flexible Node.js web framework
  - Handles HTTP routing
  - Middleware support for request processing
  - Error handling capabilities

### Database
- **MySQL** (v5.7+): Relational database management system
  - Structured data storage
  - ACID compliance for data integrity
  - Support for complex queries and indexing

### Database Driver
- **mysql2** (v3.6.5): Modern MySQL driver for Node.js
  - Promise-based API for async/await
  - Connection pooling for better performance
  - Prepared statements to prevent SQL injection

### Additional Dependencies
- **body-parser** (v1.20.2): Middleware to parse JSON request bodies
- **dotenv** (v16.3.1): Load environment variables from .env file
- **nodemon** (v3.0.2): Auto-restart development server on file changes

---

## Design Patterns

### 1. Model-View-Controller (MVC)
The application follows a simplified MVC pattern:

- **Model**: Database schema (schools table)
- **View**: JSON API responses
- **Controller**: `schoolController.js` with business logic

### 2. Connection Pooling
```javascript
const pool = mysql.createPool({
  connectionLimit: 10,
  waitForConnections: true,
  queueLimit: 0
});
```
- Reuses database connections instead of creating new ones
- Improves performance and resource utilization
- Handles concurrent requests efficiently

### 3. Input Validation Pattern
Two-layer validation approach:
1. **Endpoint validation**: Check required fields presence
2. **Controller validation**: Comprehensive data validation

```javascript
function validateSchoolData(data) {
  const errors = [];
  // Validate each field with specific rules
  return { isValid: errors.length === 0, errors };
}
```

### 4. Error Handling Pattern
Consistent error response format:
```javascript
{
  success: false,
  message: "User-friendly message",
  errors: ["Specific error details"],
  error: "Technical details (dev only)"
}
```

### 5. Middleware Pattern
Request pipeline:

```
Request → bodyParser → Logger → Routes → Response
```

---

## Distance Calculation

### Haversine Formula
The Haversine formula calculates the great-circle distance between two points on a sphere.

**Mathematical Formula:**
```
a = sin²(Δlat/2) + cos(lat1) × cos(lat2) × sin²(Δlon/2)
c = 2 × atan2(√a, √(1−a))
d = R × c
```

**Implementation:**
```javascript
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
```

**Accuracy:**
- Assumes Earth is a sphere with radius 6,371 km
- Actual error: ~0.5% due to Earth's oblate shape
- Suitable for most applications

**Computational Complexity:**
- O(1) time complexity for each distance calculation
- O(n) overall for sorting n schools
- Distances calculated on-the-fly, not precomputed

---

## Data Flow

### Add School Flow
```
1. Client sends POST request to /api/addSchool
   └─ JSON body: {name, address, latitude, longitude}

2. Route handler receives request
   └─ Checks for required fields

3. Controller's addSchool() function
   ├─ Validates data (type, range, length)
   ├─ If invalid, returns error response
   └─ If valid, proceeds to database

4. Database insert operation
   ├─ Executes prepared statement
   ├─ Returns inserted ID
   └─ Releases connection to pool

5. Success response sent to client
   └─ JSON: {success, message, schoolId}
```

### List Schools Flow
```
1. Client sends GET request to /api/listSchools?latitude=X&longitude=Y
   └─ Query parameters contain user coordinates

2. Route handler receives request
   └─ Extracts latitude and longitude

3. Controller's listSchools() function
   ├─ Validates coordinates
   ├─ If invalid, returns error response
   └─ If valid, fetches from database

4. Database query execution
   ├─ Fetches all schools
   ├─ Returns array of school records
   └─ Releases connection to pool

5. Distance calculation
   ├─ For each school, calculate distance from user
   ├─ Attach distance to school object
   └─ Create array with distances

6. Sorting operation
   └─ Sort schools by distance (ascending)

7. Response sent to client
   └─ JSON: {success, count, schools[]}
```

---

## Performance Considerations

### 1. Database Indexing
```sql
CREATE TABLE schools (
  id INT AUTO_INCREMENT PRIMARY KEY,
  -- ... other fields ...
  INDEX idx_latitude (latitude),
  INDEX idx_longitude (longitude),
  UNIQUE KEY unique_school (name, address, latitude, longitude)
);
```

**Benefits:**
- Faster searches on latitude/longitude
- Prevents duplicate entries
- Improves query performance for filters

### 2. Connection Pooling
```javascript
const pool = mysql.createPool({
  connectionLimit: 10,
  queueLimit: 0
});
```

**Benefits:**
- Reduces overhead of creating new connections
- Supports concurrent requests
- Improves application throughput

### 3. Sorting Algorithm
Sorting is done in-memory after fetching schools:
- **Pro**: Simple and efficient for small datasets
- **Con**: Not suitable for millions of schools
- **Solution**: Implement paginated queries

### 4. Scaling Recommendations

For large-scale deployments:

1. **Caching**
   - Cache frequently accessed school lists
   - Use Redis for distributed caching
   - TTL-based cache invalidation

2. **Database Read Replicas**
   - Offload read queries to replicas
   - Direct write queries to primary

3. **Pagination**
   - Implement LIMIT and OFFSET in queries
   - Reduce client-side sorting overhead

4. **Load Balancing**
   - Use load balancer for multiple Node.js instances
   - Horizontal scaling for handling more requests

---

## Security Implementation

### 1. SQL Injection Prevention
**Method:** Prepared Statements

```javascript
// ✓ SAFE: Uses prepared statement
const query = 'INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)';
await connection.execute(query, [name, address, latitude, longitude]);

// ✗ UNSAFE: String concatenation
const unsafeQuery = `INSERT INTO schools VALUES ('${name}', '${address}', ...)`;
```

### 2. Input Validation
**Methods:**
- Type checking (typeof)
- Range validation (min/max values)
- Length validation (string limits)
- Empty value checks

```javascript
function validateSchoolData(data) {
  if (typeof data.name !== 'string') return error;
  if (data.latitude < -90 || data.latitude > 90) return error;
  // ... more validations
}
```

### 3. Environment Variable Protection
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=secure_password  # NOT hardcoded
DB_NAME=school_management
```

**Never** commit credentials to version control.

### 4. Error Information Disclosure
```javascript
// Development mode: Include technical details
if (NODE_ENV === 'development') {
  error: error.message
}

// Production mode: Hide technical details
if (NODE_ENV === 'production') {
  // Only user-friendly message
  message: 'An error occurred'
}
```

### 5. Data Sanitization
```javascript
// Trim whitespace
name.trim()
address.trim()

// Type coercion
parseFloat(latitude)
parseFloat(longitude)
```

---

## Error Handling Strategy

### 1. Error Hierarchy

```
Application Errors
├── Validation Errors
│   ├── Missing required fields
│   ├── Invalid data type
│   ├── Out of range values
│   └── Length constraints
├── Database Errors
│   ├── Connection errors
│   ├── Query errors
│   └── Constraint violations
└── Server Errors
    ├── Unexpected exceptions
    └── Unhandled rejections
```

### 2. Error Response Format
```javascript
{
  success: false,
  message: "Validation failed",
  errors: ["Field-specific error messages"],
  error: "Technical details (dev only)"
}
```

### 3. HTTP Status Codes

| Status | Meaning | Example |
|--------|---------|---------|
| 200 | Success | GET /listSchools |
| 201 | Created | POST /addSchool |
| 400 | Bad Request | Invalid input |
| 404 | Not Found | Invalid endpoint |
| 500 | Server Error | Database crash |

### 4. Logging Strategy
```javascript
// Request logging
app.use((req, res, next) => {
  console.log(`${timestamp} - ${method} ${path}`);
  next();
});

// Error logging
catch (error) {
  console.error('Database error:', error);
}
```

---

## Database Schema Design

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

### Field Explanations

| Field | Type | Purpose |
|-------|------|---------|
| id | INT | Unique identifier |
| name | VARCHAR(255) | School name |
| address | VARCHAR(255) | Physical address |
| latitude | FLOAT | Geographic latitude |
| longitude | FLOAT | Geographic longitude |
| created_at | TIMESTAMP | Record creation time |
| updated_at | TIMESTAMP | Last modification time |

### Indexes

1. **PRIMARY KEY (id)**: For fast lookups by ID
2. **INDEX (latitude)**: For filtering/sorting by latitude
3. **INDEX (longitude)**: For filtering/sorting by longitude
4. **UNIQUE (name, address, latitude, longitude)**: Prevents duplicates

---

## Future Architecture Enhancements

### 1. Microservices Architecture
```
API Gateway
├── Schools Service
├── Users Service
├── Authentication Service
└── Notifications Service
```

### 2. Message Queue Integration
```
API → Message Queue (RabbitMQ/Kafka)
      ├→ Email Service
      ├→ Analytics Service
      └→ Cache Service
```

### 3. Caching Layer
```
API → Redis Cache
      ├→ School Lists
      ├→ Calculated Distances
      └→ User Preferences
```

### 4. Async Job Processing
```
API → Job Queue
  ├→ Bulk Import Jobs
  ├→ Report Generation
  └→ Data Cleanup
```

---

## Testing Strategy

### Unit Tests
- Test distance calculation function
- Test validation functions
- Mock database calls

### Integration Tests
- Test complete add school flow
- Test list schools with database
- Test error scenarios

### Performance Tests
- Measure response times
- Test with 1000+ schools
- Load testing with concurrent requests

---

## Deployment Considerations

### Development
```bash
npm run dev  # Auto-restart on file changes
```

### Production
```bash
npm start    # Single instance
# Or with PM2:
pm2 start server.js -i max  # Cluster mode
```

### Environment Setup
- Use separate .env files for dev/prod
- Use environment variables for sensitive data
- Implement proper logging and monitoring

---

## Conclusion

This architecture provides:
- ✓ Clear separation of concerns
- ✓ Scalability for future growth
- ✓ Security best practices
- ✓ Performance optimization
- ✓ Maintainability and testability
