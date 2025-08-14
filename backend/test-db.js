const pool = require('./config/database');

async function testConnection() {
  try {
    const client = await pool.connect();
    console.log('✅ Database connected successfully');
    
    // Test if tables exist
    const tablesResult = await client.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    console.log('📋 Tables found:', tablesResult.rows.map(r => r.table_name));
    
    // Test if user exists
    const userResult = await client.query('SELECT * FROM "user" LIMIT 1');
    console.log('👤 Users found:', userResult.rows.length);
    
    client.release();
    process.exit(0);
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
}

testConnection();