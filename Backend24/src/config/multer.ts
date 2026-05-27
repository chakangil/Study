import multer from "multer";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";

const uploadsDir = path.join(process.cwd(), "uploads", "files");
const thumbsDir = path.join(process.cwd(), "uploads", "thumbs");

// Ensure directories exist
[uploadsDir, thumbsDir].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const storedFilename = `${uuidv4()}${ext}`;
    cb(null, storedFilename);
  },
});

export const upload = multer({
  storage,
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB
  },
  fileFilter: (_req, file, cb) => {
    // Accept all file types for now
    cb(null, true);
  },
});
