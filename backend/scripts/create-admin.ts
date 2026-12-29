import "dotenv/config";
import { createInterface } from "node:readline/promises";
import { z } from "zod";
import { saveAdmin } from "../src/auth.js";
import { loadConfig } from "../src/config.js";
import { openDb } from "../src/db.js";

// Asks for the details, so the password does not end up in the terminal history.
const rl = createInterface({ input: process.stdin, output: process.stdout });
const lines = rl[Symbol.asyncIterator]();
const ask = async (question: string) => {
  process.stdout.write(question);
  return String((await lines.next()).value ?? "");
};
const email = z.email().safeParse((await ask("Admin email: ")).trim());
const password = await ask("Password (at least 10 characters): ");
rl.close();

if (!email.success) {
  console.error("\nThat is not a valid email.");
  process.exitCode = 1;
} else if (password.length < 10) {
  console.error("\nThe password is too short.");
  process.exitCode = 1;
} else {
  const config = loadConfig();
  const db = await openDb(config.mongoUri, config.mongoDb);
  await saveAdmin(db, email.data, password);
  await db.close();
  console.log(`\nSaved. You can now sign in as ${email.data}.`);
}
