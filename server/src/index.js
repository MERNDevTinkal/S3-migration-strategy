// ⚠️ IMPORTANT: dotenv ko sabse pehle load karna chahiye!
// Phir app.js import kar sakte ho, taakee environment variables set ho jayen
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// .env file ka exact path batana - Windows par path issues ho sakte hain
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, "..", ".env");

console.log("📂 Looking for .env at:", envPath);
const result = dotenv.config({ path: envPath }); // Explicit path ke sath load kar

if (result.error) {
  console.error("⚠️ .env file load mein error:", result.error.message);
} else {
  console.log("✅ .env file loaded successfully!");
  console.log("🔑 AWS_BUCKET_NAME loaded as:", process.env.AWS_BUCKET_NAME);
  console.log("🌍 AWS_REGION loaded as:", process.env.AWS_REGION);
}

const port = Number(process.env.PORT) || 5000;

const start = async () => {
  try {
    // ESM me static imports pehle evaluate hote hain, isliye app/db ko
    // dotenv load hone ke baad dynamic import se la rahe hain.
    const [{ default: app }, { connectDB }] = await Promise.all([
      import("./app.js"),
      import("./config/db.js")
    ]);

    await connectDB();
    app.listen(port, () => {
      console.log(`✅ Server running on http://localhost:${port}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server", error.message);
    process.exit(1);
  }
};

start();
