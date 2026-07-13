import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const DEFAULT_JWT_SECRET = "melodia_cloud_secret_key_2026";
const DEFAULT_REFRESH_SECRET = "melodia_cloud_refresh_secret_key_2026";

export const authUtils = {
  /**
   * Hash a plaintext password using bcrypt.
   */
  async hashPassword(password: string): Promise<string> {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
  },

  /**
   * Compare a plaintext password with a hashed password.
   */
  async comparePassword(password: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(password, hash);
  },

  /**
   * Generate an Access Token (valid for 15 minutes in production, longer here for usability).
   */
  generateAccessToken(payload: { userId: string; role: string; email: string }): string {
    const secret = process.env.JWT_SECRET || DEFAULT_JWT_SECRET;
    return jwt.sign(payload, secret, { expiresIn: "1d" }); // 1 day for optimal user session in sandbox preview
  },

  /**
   * Generate a Refresh Token.
   */
  generateRefreshToken(payload: { userId: string }): string {
    const secret = process.env.JWT_REFRESH_SECRET || DEFAULT_REFRESH_SECRET;
    return jwt.sign(payload, secret, { expiresIn: "7d" });
  },

  /**
   * Verify an Access Token.
   */
  verifyAccessToken(token: string): any {
    const secret = process.env.JWT_SECRET || DEFAULT_JWT_SECRET;
    try {
      return jwt.verify(token, secret);
    } catch (err) {
      return null;
    }
  },

  /**
   * Verify a Refresh Token.
   */
  verifyRefreshToken(token: string): any {
    const secret = process.env.JWT_REFRESH_SECRET || DEFAULT_REFRESH_SECRET;
    try {
      return jwt.verify(token, secret);
    } catch (err) {
      return null;
    }
  }
};

export default authUtils;
