import { GridFSBucket, MongoClient, ObjectId, type Collection } from "mongodb";
import type { ContentType } from "./schemas.js";

export type SubmissionType = "donation" | "volunteer" | "contact";

export interface Admin {
  email: string;
  passwordHash: string;
  createdAt: Date;
}
export interface Session {
  /** SHA-256 of the cookie; the cookie itself is never stored. */
  _id: string;
  email: string;
  expiresAt: Date;
}
export interface Submission {
  type: SubmissionType;
  status: string;
  // The checked form, in the shape of the matching schema.
  data: Record<string, unknown>;
  note: string;
  utr?: string;
  screenshot?: string;
  createdAt: Date;
}
export interface Content {
  type: ContentType;
  data: Record<string, unknown>;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Db {
  admins: Collection<Admin>;
  sessions: Collection<Session>;
  submissions: Collection<Submission>;
  content: Collection<Content>;
  /** Photos, bills, videos and payment screenshots. */
  files: GridFSBucket;
  /** Deletes every collection. Only for tests. */
  drop: () => Promise<void>;
  close: () => Promise<void>;
}

/** Connects to MongoDB and makes sure the indexes exist. */
export async function openDb(uri: string, name: string): Promise<Db> {
  const client = new MongoClient(uri, { ignoreUndefined: true, serverSelectionTimeoutMS: 15_000 });
  try {
    await client.connect();
    const mongo = client.db(name);
    const db: Db = {
      admins: mongo.collection("admins"),
      sessions: mongo.collection("sessions"),
      submissions: mongo.collection("submissions"),
      content: mongo.collection("content"),
      files: new GridFSBucket(mongo, { bucketName: "files" }),
      drop: async () => {
        for (const { collectionName } of await mongo.collections()) await mongo.dropCollection(collectionName);
      },
      close: () => client.close(),
    };
    await Promise.all([
      db.admins.createIndex({ email: 1 }, { unique: true }),
      // MongoDB removes sessions by itself once they run out.
      db.sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      db.submissions.createIndex({ type: 1, createdAt: -1, _id: -1 }),
      db.submissions.createIndex({ utr: 1 }, { sparse: true }),
      db.content.createIndex({ type: 1, published: 1, "data.date": -1 }),
      // Two articles cannot share a web address.
      db.content.createIndex(
        { "data.slug": 1 },
        { unique: true, partialFilterExpression: { type: "blog" } },
      ),
    ]);
    return db;
  } catch (err) {
    await client.close();
    throw err;
  }
}

/** The id from a web address, or null when it cannot be one. */
export function toId(value: unknown): ObjectId | null {
  return typeof value === "string" && /^[a-f0-9]{24}$/.test(value) ? new ObjectId(value) : null;
}
