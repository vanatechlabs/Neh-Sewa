import "dotenv/config";
import { createApp } from "./app.js";
import { loadConfig } from "./config.js";
import { openDb } from "./db.js";

const config = loadConfig();
const db = await openDb(config.mongoUri, config.mongoDb).catch((err: Error) => {
  console.error(`Could not connect to MongoDB: ${err.message}`);
  console.error("Check MONGODB_URI in .env, and that this computer's IP is allowed in Atlas > Network Access.");
  process.exit(1);
});
if (!(await db.admins.findOne())) {
  console.warn("No admin yet. Run `npm run admin:create` to make one.");
}
const server = createApp(config, db).listen(config.port, (err?: Error) => {
  if (err) throw err;
  console.log(`Backend ready on http://localhost:${config.port} (database "${config.mongoDb}")`);
});
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    server.close(() => void db.close().then(() => process.exit(0)));
  });
}
