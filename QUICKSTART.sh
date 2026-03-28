#!/bin/bash
# School Management API - Quick Start Guide

echo "╔════════════════════════════════════════════════════════════╗"
echo "║    School Management API - Quick Start                     ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Step 1: Check Node.js installation
echo "Step 1: Checking Node.js installation..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo "✓ Node.js is installed: $NODE_VERSION"
else
    echo "✗ Node.js is not installed. Please install Node.js v14 or higher."
    exit 1
fi

# Step 2: Check npm installation
echo ""
echo "Step 2: Checking npm installation..."
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm -v)
    echo "✓ npm is installed: $NPM_VERSION"
else
    echo "✗ npm is not installed. Please install npm."
    exit 1
fi

# Step 3: Check MySQL installation
echo ""
echo "Step 3: Checking MySQL installation..."
if command -v mysql &> /dev/null; then
    echo "✓ MySQL is installed"
else
    echo "⚠ MySQL is not found in PATH. Ensure MySQL is installed and running."
fi

# Step 4: Install dependencies
echo ""
echo "Step 4: Installing dependencies..."
npm install
if [ $? -eq 0 ]; then
    echo "✓ Dependencies installed successfully"
else
    echo "✗ Failed to install dependencies"
    exit 1
fi

# Step 5: Database setup instructions
echo ""
echo "Step 5: Setting up the database..."
echo ""
echo "Run the following command to set up the MySQL database:"
echo ""
echo "  mysql -u root -p < setup.sql"
echo ""
echo "Or manually:"
echo "  1. Open MySQL Workbench"
echo "  2. Open and execute setup.sql"
echo "  3. Verify the school_management database is created"
echo ""
read -p "Press Enter after setting up the database: "

# Step 6: Configuration
echo ""
echo "Step 6: Configuring .env file..."
echo ""
echo "Edit the .env file with your MySQL credentials:"
echo ""
cat .env
echo ""
read -p "Press Enter after updating .env (if needed): "

# Step 7: Start the server
echo ""
echo "Step 7: Starting the server..."
echo ""
echo "Run one of the following commands:"
echo ""
echo "  Development (with auto-restart):"
echo "    npm run dev"
echo ""
echo "  Production:"
echo "    npm start"
echo ""
echo "The API will be available at: http://localhost:3000"
echo ""
echo "═══════════════════════════════════════════════════════════"
echo ""
echo "NEXT STEPS:"
echo ""
echo "1. Start the server:"
echo "   npm run dev"
echo ""
echo "2. Test the API:"
echo "   - Health check: curl http://localhost:3000/health"
echo "   - Add school:  See TEST_EXAMPLES.txt"
echo "   - List schools: See TEST_EXAMPLES.txt"
echo ""
echo "3. Import Postman collection:"
echo "   - File > Import > select postman_collection.json"
echo ""
echo "4. Read the documentation:"
echo "   - See README.md for full API documentation"
echo "   - See TEST_EXAMPLES.txt for detailed test cases"
echo ""
echo "═══════════════════════════════════════════════════════════"
