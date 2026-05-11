import { ConvexReactClient } from "convex/react";
import { api } from "./packages/backend/convex/_generated/api.js";
import dotenv from "dotenv";

dotenv.config({ path: "./apps/web/.env.local" });

const client = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL);

async function checkData() {
  const orgId = "org_2tC8B7P7H7H7H7H7H7H7H7H7"; // Placeholder, I should probably check what the widget uses
  console.log("Checking data for orgId:", orgId);
  
  // This might not work if I don't have a valid orgId
  // But let's try to list some
}

checkData();
