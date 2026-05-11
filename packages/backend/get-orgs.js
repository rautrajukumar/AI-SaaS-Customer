const { createClerkClient } = require("@clerk/backend");

const clerkClient = createClerkClient({
  secretKey: "sk_test_CKv2qTbaGrkX8IUurjmEy94Xu1fmVSSlLyerng10da",
});

async function main() {
  try {
    const orgs = await clerkClient.organizations.getOrganizationList();
    console.log("Found", orgs.data.length, "organizations:");
    orgs.data.forEach(org => {
      console.log(`- Name: ${org.name}, ID: ${org.id}`);
    });
  } catch (error) {
    console.error("Error:", error);
  }
}
main();
