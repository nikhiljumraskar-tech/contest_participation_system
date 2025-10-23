const mysql = require("mysql2/promise");

const dbConfig = {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
};

async function resetDatabase() {
  let connection;

  try {
    connection = await mysql.createConnection(dbConfig);

    await connection.execute("truncate table users");
    await connection.execute("truncate table contests");
    await connection.execute("truncate table questions");
    await connection.execute("truncate table participations");
    await connection.execute("truncate table user_answers");
    await connection.execute("truncate table prizes_won");

    console.log("database reset completed successfully");
  } catch (error) {
    console.error("error resetting database:", error.message);
  }

  await connection.end();
}

resetDatabase();
