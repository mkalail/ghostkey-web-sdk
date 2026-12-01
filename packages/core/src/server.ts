import { jwtVerify } from "jose";

/** Verify the receipt at the protected merchant action. Supply server-owned policy and key values. */
export async function verifyMerchantSession(token: string, options: {
  secret: Uint8Array;
  audience: string;
  policy: string;
}): Promise<{ expiresAt: number }> {
  if (options.secret.byteLength < 32 || !options.audience || !options.policy) throw new Error("Missing merchant configuration");
  const { payload } = await jwtVerify(token, options.secret, {
    algorithms: ["HS256"], typ: "ghostkey-session+jwt", issuer: "ghostkey-merchant",
    audience: options.audience, requiredClaims: ["exp", "iat", "policy"],
  });
  if (payload.policy !== options.policy) throw new Error("Verification policy mismatch");
  return { expiresAt: payload.exp! };
}
