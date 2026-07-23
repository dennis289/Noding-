/**
 * utils/generateOrgCode.js — Organisation-code generator.
 *
 * Returns a 12-character hex string (6 random bytes) used as a client's
 * public "organisation code" — the code new users type at registration to
 * join their client/organisation.
 *
 * NOTE: uniqueness is NOT guaranteed here. Callers must check the DB for a
 * collision and regenerate if needed (see client.controller.js).
 */
import crypto from "crypto";

const generateOrgCode = () => {
    return crypto.randomBytes(6).toString("hex");
};

export default generateOrgCode;
