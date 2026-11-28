import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

/**
 * Cloudflare R2 Storage Client with AWS Signature Version 4 (SigV4)
 *
 * Fully compliant with Cloudflare R2 / S3 specifications.
 * Supports standard R2 and fallback environment variable keys:
 * - R2_ACCOUNT_ID or CLOUDFLARE_R2_ACCOUNT_ID
 * - R2_ACCESS_KEY_ID or CLOUDFLARE_R2_ACCESS_KEY_ID
 * - R2_SECRET_ACCESS_KEY or CLOUDFLARE_R2_SECRET_ACCESS_KEY
 * - R2_BUCKET or CLOUDFLARE_R2_BUCKET_NAME
 * - MEDIA_PUBLIC_URL or CLOUDFLARE_R2_PUBLIC_URL
 */

export interface R2UploadResult {
  url: string;
  key: string;
  size: number;
  mimeType: string;
}

function getR2Config() {
  const accountId =
    process.env.R2_ACCOUNT_ID || process.env.CLOUDFLARE_R2_ACCOUNT_ID;
  const accessKeyId =
    process.env.R2_ACCESS_KEY_ID || process.env.CLOUDFLARE_R2_ACCESS_KEY_ID;
  const secretAccessKey =
    process.env.R2_SECRET_ACCESS_KEY ||
    process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;
  const bucketName =
    process.env.R2_BUCKET || process.env.CLOUDFLARE_R2_BUCKET_NAME;
  const publicBaseUrl = (
    process.env.MEDIA_PUBLIC_URL ||
    process.env.CLOUDFLARE_R2_PUBLIC_URL ||
    ""
  ).replace(/\/$/, "");

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucketName,
    publicBaseUrl,
  };
}

export function isR2Configured(): boolean {
  const { accountId, accessKeyId, secretAccessKey, bucketName } = getR2Config();
  return Boolean(accountId && accessKeyId && secretAccessKey && bucketName);
}

function hmacSha256(key: Buffer | string, string: string): Buffer {
  return crypto.createHmac("sha256", key).update(string).digest();
}

function sha256Hex(content: Buffer | string): string {
  return crypto.createHash("sha256").update(content).digest("hex");
}

/**
 * Uploads a buffer to Cloudflare R2 using standard AWS SigV4 authorization.
 * If R2 is not configured or in an offline environment, falls back to local storage.
 */
export async function uploadToR2(
  fileBuffer: Buffer,
  fileName: string,
  contentType: string
): Promise<R2UploadResult> {
  const { accountId, accessKeyId, secretAccessKey, bucketName, publicBaseUrl } =
    getR2Config();

  // Generate safe unique key
  const timestamp = Date.now();
  const cleanName = fileName.replace(/[^a-zA-Z0-9.-]/g, "_");
  const uniqueFileName = `${timestamp}-${cleanName}`;
  const key = `uploads/${uniqueFileName}`;

  // 1. If Cloudflare R2 credentials are present, upload via S3 SigV4 PUT
  if (accountId && accessKeyId && secretAccessKey && bucketName) {
    try {
      const method = "PUT";
      const now = new Date();
      const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
      const dateStamp = amzDate.slice(0, 8);
      const host = `${accountId}.r2.cloudflarestorage.com`;
      const payloadHash = sha256Hex(fileBuffer);

      const canonicalUri = `/${bucketName}/${key}`;
      const canonicalQuerystring = "";
      const canonicalHeaders = `content-length:${fileBuffer.length}\ncontent-type:${contentType}\nhost:${host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${amzDate}\n`;
      const signedHeaders = "content-length;content-type;host;x-amz-content-sha256;x-amz-date";

      const canonicalRequest = `${method}\n${canonicalUri}\n${canonicalQuerystring}\n${canonicalHeaders}\n${signedHeaders}\n${payloadHash}`;

      const algorithm = "AWS4-HMAC-SHA256";
      const credentialScope = `${dateStamp}/auto/s3/aws4_request`;
      const stringToSign = `${algorithm}\n${amzDate}\n${credentialScope}\n${sha256Hex(canonicalRequest)}`;

      const kDate = hmacSha256(`AWS4${secretAccessKey}`, dateStamp);
      const kRegion = hmacSha256(kDate, "auto");
      const kService = hmacSha256(kRegion, "s3");
      const kSigning = hmacSha256(kService, "aws4_request");
      const signature = crypto
        .createHmac("sha256", kSigning)
        .update(stringToSign)
        .digest("hex");

      const authorizationHeader = `${algorithm} Credential=${accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

      const endpoint = `https://${host}${canonicalUri}`;
      const res = await fetch(endpoint, {
        method,
        headers: {
          "content-length": fileBuffer.length.toString(),
          "content-type": contentType,
          host,
          "x-amz-content-sha256": payloadHash,
          "x-amz-date": amzDate,
          Authorization: authorizationHeader,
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

      const errorText = await res.text();
      console.warn(
        `[Cloudflare R2] Upload failed (${res.status} ${res.statusText}):`,
        errorText
      );
    } catch (r2Error) {
      console.error("[Cloudflare R2] Network or upload error:", r2Error);
    }
  }

  // 2. Local public/uploads fallback
  try {
    const publicUploadsDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(publicUploadsDir, { recursive: true });

    const localFilePath = path.join(publicUploadsDir, uniqueFileName);
    await fs.writeFile(localFilePath, fileBuffer);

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
