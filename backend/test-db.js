import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function testConnection() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || 'Balaji@2003',
    database: process.env.DB_NAME || 'task_management_db'
  });

  try {
    const [rows] = await connection.execute('SELECT 1 as test');
    console.log('✅ Database connection successful!');
    console.log('Test query result:', rows);
  } catch (error) {
    console.error('❌ Database connection failed!');
    console.error('Error details:', {
      code: error.code,
      errno: error.errno,
      sqlState: error.sqlState,
      sqlMessage: error.sqlMessage
    });
  } finally {
    await connection.end();
  }
}

testConnection();
