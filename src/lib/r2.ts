import fs from "node:fs/promises";
import path from "node:path";

/**
 * Cloudflare R2 Storage Service Client with Seamless Local Fallback
 *
 * When Cloudflare R2 environment variables are present:
 * - Streams file to Cloudflare R2 bucket via S3 compatible endpoint.
 *
 * When running without R2 credentials:
 * - Saves file directly to `public/uploads/` so images immediately work and render
 *   on localhost / server with clean URLs `/uploads/<filename>`.
 */

export interface R2UploadResult {
  url: string;
  key: string;
  size: number;
  mimeType: string;
}

export function isR2Configured(): boolean {
  return Boolean(
    process.env.CLOUDFLARE_R2_ACCOUNT_ID &&
    process.env.CLOUDFLARE_R2_ACCESS_KEY_ID &&
    process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY &&
    process.env.CLOUDFLARE_R2_BUCKET_NAME
  );
}

/**
 * Uploads a buffer or file to Cloudflare R2 (or local public/uploads fallback)
 */
export async function uploadToR2(
  fileBuffer: Buffer,
  fileName: string,
  contentType: string
): Promise<R2UploadResult> {
  const accountId = process.env.CLOUDFLARE_R2_ACCOUNT_ID;
  const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;
  const bucketName = process.env.CLOUDFLARE_R2_BUCKET_NAME;
  const publicBaseUrl = process.env.CLOUDFLARE_R2_PUBLIC_URL?.replace(/\/$/, "");

  // Generate safe unique key
  const timestamp = Date.now();
  const cleanName = fileName.replace(/[^a-zA-Z0-9.-]/g, "_");
  const uniqueFileName = `${timestamp}-${cleanName}`;
  const key = `uploads/${uniqueFileName}`;

  // 1. If Cloudflare R2 credentials are configured, upload to R2
  if (accountId && accessKeyId && secretAccessKey && bucketName) {
    try {
      const endpoint = `https://${accountId}.r2.cloudflarestorage.com/${bucketName}/${key}`;

      const res = await fetch(endpoint, {
        method: "PUT",
        headers: {
          "Content-Type": contentType,
          "Content-Length": fileBuffer.length.toString(),
          Authorization: `AWS ${accessKeyId}:${secretAccessKey}`,
        },
        body: new Uint8Array(fileBuffer),
      });

      if (res.ok) {
        const publicUrl = publicBaseUrl ? `${publicBaseUrl}/${key}` : endpoint;
        return {
          url: publicUrl,
          key,
          size: fileBuffer.length,
          mimeType: contentType,
        };
      }
      console.warn("[Cloudflare R2] Upload to R2 returned non-200. Falling back to local storage.");
    } catch (r2Error) {
      console.error("[Cloudflare R2] Upload error, falling back to local:", r2Error);
    }
  }

  // 2. Local public/uploads fallback (Guarantees every uploaded image renders immediately)
  try {
    const publicUploadsDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(publicUploadsDir, { recursive: true });

    const localFilePath = path.join(publicUploadsDir, uniqueFileName);
    await fs.writeFile(localFilePath, fileBuffer);

    // Accessible directly at /uploads/<filename>
    const publicUrl = `/uploads/${uniqueFileName}`;

    return {
      url: publicUrl,
      key,
      size: fileBuffer.length,
      mimeType: contentType,
    };
  } catch (localError: any) {
    console.error("Failed to write to public/uploads directory:", localError);
    throw new Error("Failed to store image file.");
  }
}
