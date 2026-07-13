import path from "path";
import fs from "fs";

export const firebaseService = {
  /**
   * Uploads an audio or image file to Firebase Storage.
   * If credentials are not configured, it writes to the local assets folder as a development fallback.
   */
  async uploadFile(fileBuffer: Buffer, fileName: string, mimeType: string): Promise<string> {
    const apiKey = process.env.FIREBASE_API_KEY;
    const bucketName = process.env.FIREBASE_STORAGE_BUCKET;

    if (!apiKey || !bucketName) {
      console.warn("⚠️ Firebase Storage is not configured. Saving uploaded file to local server assets directory.");
      
      // Save locally as a development fallback
      const uploadDir = path.join(process.cwd(), "assets", "uploads");
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const safeName = Date.now() + "_" + fileName.replace(/\s+/g, "_");
      const localPath = path.join(uploadDir, safeName);
      fs.writeFileSync(localPath, fileBuffer);

      // Return a relative path served by the express server
      const appUrl = process.env.APP_URL || "http://localhost:3000";
      return `${appUrl}/assets/uploads/${safeName}`;
    }

    try {
      // In a real production deployment, this would utilize firebase-admin or standard firebase storage SDKs.
      // We will model the REST API call to Firebase Cloud Storage.
      const url = `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o?name=${encodeURIComponent(fileName)}`;
      
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": mimeType
        },
        body: fileBuffer
      });

      if (!response.ok) {
        throw new Error(`Firebase returned error status: ${response.status}`);
      }

      const data = await response.json();
      const downloadToken = data.downloadTokens || "";
      // Construct public URL
      return `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/${encodeURIComponent(fileName)}?alt=media&token=${downloadToken}`;
    } catch (error) {
      console.error("❌ Firebase Storage upload error, using local fallback:", error);
      
      // Fallback
      const safeName = Date.now() + "_" + fileName.replace(/\s+/g, "_");
      const uploadDir = path.join(process.cwd(), "assets", "uploads");
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      fs.writeFileSync(path.join(uploadDir, safeName), fileBuffer);
      const appUrl = process.env.APP_URL || "http://localhost:3000";
      return `${appUrl}/assets/uploads/${safeName}`;
    }
  }
};

export default firebaseService;
