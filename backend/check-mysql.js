import mysql from 'mysql2/promise';

try {
  console.log('🔍 Testing MySQL connection...');
  
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Balaji@2003'
  });

  console.log('✅ Successfully connected to MySQL!');
  
  const [rows] = await connection.execute('SHOW DATABASES');
  console.log('📂 Available databases:');
  console.log(rows.map(row => row.Database).join('\n'));
  
  await connection.end();
  process.exit(0);
} catch (error) {
  console.error('❌ MySQL connection failed:', error.message);
  process.exit(1);
}
