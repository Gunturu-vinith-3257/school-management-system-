-- Create Database
CREATE DATABASE IF NOT EXISTS school_management;
USE school_management;

-- Drop existing table if it exists (for fresh setup)
DROP TABLE IF EXISTS schools;

-- Create schools table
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

-- Insert sample data (optional)
INSERT INTO schools (name, address, latitude, longitude) VALUES
('Central High School', '123 Main St, New York, NY', 40.7128, -74.0060),
('East Side Academy', '456 Park Ave, New York, NY', 40.7689, -73.9830),
('West Village School', '789 Broadway, New York, NY', 40.7350, -74.0030),
('North School District', '321 5th Ave, New York, NY', 40.7489, -73.9680),
('Downtown Learning Center', '654 Madison Ave, New York, NY', 40.7614, -73.9776);

-- Display the created table
DESCRIBE schools;

-- Show sample data
SELECT * FROM schools;
