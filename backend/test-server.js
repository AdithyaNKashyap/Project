import express from 'express';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

dotenv.config();

async function testDatabaseConnection() {
  console.log('🔍 Testing database connection...');
  console.log('Using database config:', {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    database: process.env.DB_NAME,
    port: 3306
  });

  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || 'Balaji@2003',
      database: process.env.DB_NAME || 'task_management_db'
    });

    console.log('✅ Successfully connected to the database!');
    
    // Test query
    const [rows] = await connection.query('SELECT 1 as test');
    console.log('✅ Test query result:', rows);
    
    await connection.end();
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    return false;
  }
}

async function startServer() {
  const dbConnected = await testDatabaseConnection();
  
  if (!dbConnected) {
    console.log('❌ Server not started due to database connection failure');
    process.exit(1);
  }

  const app = express();
  app.use(express.json());

  app.get('/', (req, res) => {
    res.json({ status: 'Server is running', database: 'Connected' });
  });

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`\n🚀 Server is running on http://localhost:${PORT}`);
    console.log('Try accessing: http://localhost:5000 in your browser');
  });
}

startServer().catch(console.error);
