import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { db } from "@/lib/db"; // tumar existing MongoDB db export

export const auth = betterAuth({
  database: mongodbAdapter(db),
  // ... tumar existing emailAndPassword, trustedOrigins, user.additionalFields rakho
  plugins: [
    jwt({
      jwks: {
        keyPairConfig: {
          alg: "EdDSA",
        },
      },
      jwt: {
        expirationTime: "7d",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: (user as { role?: string }).role || "user",
          sellerStatus:
            (user as { sellerStatus?: string }).sellerStatus || null,
        }),
      },
    }),
  ],
});