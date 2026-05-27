import fs from "fs/promises";
import path from "path";

export async function deleteFile(filePath: string): Promise<void> {
  try {
    await fs.unlink(filePath);
  } catch (err) {
    // Ignore if file doesn't exist
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") {
      throw err;
    }
  }
}

export function getFileExtension(filename: string): string {
  return path.extname(filename).slice(1).toLowerCase();
}

export function getFileTypeFromMime(mimeType: string): string {
  if (mimeType.startsWith("application/pdf")) return "pdf";
  if (mimeType.startsWith("video/")) return "video";
  if (mimeType.startsWith("audio/")) return "audio";
  if (mimeType.startsWith("image/")) return "image";
  return "other";
}
