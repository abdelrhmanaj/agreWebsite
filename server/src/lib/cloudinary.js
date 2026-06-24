import { v2 as cloudinary } from "cloudinary";
import crypto from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.resolve(__dirname, "../../uploads");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

export async function uploadToCloudinary(file) {
  if (!file) return null;
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    await mkdir(uploadDir, { recursive: true });
    const extension = path.extname(file.originalname || "").toLowerCase() || ".jpg";
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${extension}`;
    await writeFile(path.join(uploadDir, filename), file.buffer);
    return { url: `/uploads/${filename}`, publicId: filename };
  }

  const encoded = `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;
  const result = await cloudinary.uploader.upload(encoded, { folder: "technoplant" });
  return { url: result.secure_url, publicId: result.public_id };
}
