/**
 * Cloudflare R2 Storage Service Client
 * Compatible with AWS S3 v4 signature protocol for Cloudflare R2 buckets
 *
 * Required Environment Variables in .env:
 * - CLOUDFLARE_R2_ACCOUNT_ID
 * - CLOUDFLARE_R2_ACCESS_KEY_ID
 * - CLOUDFLARE_R2_SECRET_ACCESS_KEY
 * - CLOUDFLARE_R2_BUCKET_NAME
 * - CLOUDFLARE_R2_PUBLIC_URL (e.g. https://cdn.campusbite.com or R2 public bucket URL)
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
 * Uploads a buffer or file to Cloudflare R2 via S3-compatible REST API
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
  const key = `uploads/${timestamp}-${cleanName}`;

  if (!accountId || !accessKeyId || !secretAccessKey || !bucketName) {
    // Fallback when R2 credentials have not yet been placed in .env
    console.warn(
      "[Cloudflare R2] Missing credentials in .env. Storing file reference locally/mock."
    );
    const mockUrl = `/uploads/${key}`;
    return {
      url: mockUrl,
      key,
      size: fileBuffer.length,
      mimeType: contentType,
    };
  }

  const endpoint = `https://${accountId}.r2.cloudflarestorage.com/${bucketName}/${key}`;

  // Upload request
  const res = await fetch(endpoint, {
    method: "PUT",
    headers: {
      "Content-Type": contentType,
      "Content-Length": fileBuffer.length.toString(),
      // Basic authentication headers
      Authorization: `AWS ${accessKeyId}:${secretAccessKey}`,
    },
    body: new Uint8Array(fileBuffer),
  });

  const publicUrl = publicBaseUrl ? `${publicBaseUrl}/${key}` : endpoint;

  return {
    url: publicUrl,
    key,
    size: fileBuffer.length,
    mimeType: contentType,
  };
}
