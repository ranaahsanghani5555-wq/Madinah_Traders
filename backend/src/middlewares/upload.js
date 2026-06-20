import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';
import { cloudinary } from '../config/cloudinary.js';
import { ApiError } from '../utils/apiResponse.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// Buffer in memory; we then ship to Cloudinary or write to /uploads.
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (/^image\/(jpe?g|png|webp|gif)$/.test(file.mimetype)) cb(null, true);
  else cb(new ApiError('Only image files are allowed', 400, 'INVALID_FILE_TYPE'));
};

export const uploadImages = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024, files: 6 },
});

/** Persists buffered files; returns array of public URLs. */
export async function persistImages(files = [], folder = 'products') {
  const urls = [];
  for (const file of files) {
    if (env.cloudinary.enabled) {
      // eslint-disable-next-line no-await-in-loop
      const url = await uploadBufferToCloudinary(file.buffer, folder);
      urls.push(url);
    } else {
      const name = `${folder}-${Date.now()}-${Math.round(Math.random() * 1e6)}${path.extname(file.originalname) || '.png'}`;
      fs.writeFileSync(path.join(uploadsDir, name), file.buffer);
      urls.push(`/uploads/${name}`);
    }
  }
  return urls;
}

function uploadBufferToCloudinary(buffer, folder) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: `madina-traders/${folder}` },
      (err, result) => (err ? reject(err) : resolve(result.secure_url))
    );
    stream.end(buffer);
  });
}
