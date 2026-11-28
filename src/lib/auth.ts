import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";

const globalForMongo = globalThis as typeof globalThis & {
  mongoClient?: MongoClient;
};

const productionOrigin = "https://bazardor-app-eight.vercel.app";

function getAuthBaseURL() {
  if (process.env.BETTER_AUTH_URL) return process.env.BETTER_AUTH_URL;

  if (process.env.VERCEL_ENV === "production") {
    const productionURL = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    return productionURL ? `https://${productionURL}` : productionOrigin;
  }

  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export function isAuthConfigured() {
  return Boolean(process.env.DATABASE_URL && process.env.BETTER_AUTH_SECRET);
}

export function getAuth() {
  const databaseUrl = process.env.DATABASE_URL;
  const secret = process.env.BETTER_AUTH_SECRET;

  if (!databaseUrl || !secret) {
    throw new Error("DATABASE_URL and BETTER_AUTH_SECRET are required to configure authentication.");
  }

  const client = globalForMongo.mongoClient ?? new MongoClient(databaseUrl);
  globalForMongo.mongoClient = client;

  return betterAuth({
    appName: "বাজার দর",
    baseURL: getAuthBaseURL(),
    trustedOrigins: [productionOrigin],
    secret,
    database: mongodbAdapter(client.db(), { client }),
    emailAndPassword: { enabled: true },
    socialProviders: {
      ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
        ? {
            google: {
              clientId: process.env.GOOGLE_CLIENT_ID,
              clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            },
          }
        : {}),
      ...(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
        ? {
            github: {
              clientId: process.env.GITHUB_CLIENT_ID,
              clientSecret: process.env.GITHUB_CLIENT_SECRET,
            },
          }
        : {}),
    },
  });
}
