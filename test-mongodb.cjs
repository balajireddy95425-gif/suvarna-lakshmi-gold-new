
const fs = require("fs");
const { MongoClient } = require("mongodb");

const env = fs.readFileSync(".env.local", "utf8");

const uriLine = env
  .split(/\r?\n/)
  .find(line => line.trim().startsWith("MONGODB_URI="));

if (!uriLine) {
  console.log("FAILED: MONGODB_URI not found");
  process.exit(1);
}

const uri = uriLine.substring(uriLine.indexOf("=") + 1).trim()
  .replace(/^["']|["']$/g, "");

const client = new MongoClient(uri);

async function testConnection() {
  try {
    await client.connect();
    console.log("SUCCESS: MongoDB connected!");

    await client.db("capital_gold").command({ ping: 1 });
    console.log("SUCCESS: Database ping successful!");
  } catch (error) {
    console.log("FAILED:", error.message);
  } finally {
    await client.close();
  }
}

testConnection();
