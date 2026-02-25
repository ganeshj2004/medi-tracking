const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");

// Load .env from backend directory
const dotenv = require("dotenv");
const envPath = path.join(__dirname, "..", "backend", ".env");
dotenv.config({ path: envPath });

async function setupDatabase() {
  let connection;

  try {
    // Connect to MySQL (without database first)
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
    });

    console.log("Connected to MySQL server");

    const dbName = process.env.DB_NAME || "medicotracking";
    await connection.query(`DROP DATABASE IF EXISTS \`${dbName}\``);
    await connection.query(`CREATE DATABASE \`${dbName}\``);
    await connection.query(`USE \`${dbName}\``);

    // Read and execute schema SQL (skip CREATE DATABASE and USE)
    const schemaPath = path.join(__dirname, "schema.sql");
    let schemaSQL = fs.readFileSync(schemaPath, "utf8");
    // Remove CREATE DATABASE and USE lines so we don't run them again
    schemaSQL = schemaSQL
      .replace(/CREATE DATABASE[^;]+;/gi, "")
      .replace(/USE\s+\w+;/gi, "");

    // Split by semicolons and execute each statement
    const statements = schemaSQL
      .split(";")
      .filter((stmt) => stmt.trim().length > 0);

    for (const statement of statements) {
      const s = statement.trim();
      if (s) {
        await connection.query(s);
      }
    }

    console.log("Database schema created successfully");

    // Generate password hash for admin
    const adminPassword = "admin123";
    const passwordHash = bcrypt.hashSync(adminPassword, 10);

    // Connect to the created database
    await connection.end();
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "medicotracking",
    });

    // Update admin password
    await connection.execute(
      "UPDATE users SET password = ? WHERE username = ?",
      [passwordHash, "admin"],
    );

    // Set default password for other system users
    const defaultUsers = ["manufacturer1", "distributor1", "pharmacy1"];

    for (const username of defaultUsers) {
      await connection.execute(
        "UPDATE users SET password = ? WHERE username = ?",
        [passwordHash, username],
      );
    }

    console.log(
      "Default passwords set for manufacturer, distributor, and pharmacy",
    );
    console.log("Admin user password set successfully");
    console.log("Default credentials:");
    console.log("  Username: admin");
    console.log("  Password: admin123");

    await connection.end();
    console.log("\n✅ Database setup completed successfully!");
  } catch (error) {
    console.error("Error setting up database:", error.message);
    if (connection) {
      await connection.end();
    }
    process.exit(1);
  }
}

setupDatabase();
