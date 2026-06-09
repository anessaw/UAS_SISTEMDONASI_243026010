const path = require('path');
const fs = require('fs');
const multer = require('multer');

const uploadDir = path.join(__dirname, '../../uploads/programs');
fs.mkdirSync(uploadDir, { recursive: true });

const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    const baseName = path.basename(file.originalname || 'foto-program', ext)
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'foto-program';
    cb(null, `${Date.now()}-${baseName}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!allowedTypes.includes(file.mimetype)) {
      const err = new Error('File harus berupa gambar JPG, PNG, atau WEBP.');
      err.statusCode = 400;
      return cb(err);
    }
    cb(null, true);
  }
});

function uploadImageField(req, res, next) {
  upload.single('image_file')(req, res, (err) => {
  if (err) {
  const error = new Error(
    err.code === 'LIMIT_FILE_SIZE'
      ? 'Ukuran foto maksimal 10 MB.'
      : err.message || 'Upload foto gagal.'
  );

  error.statusCode = err.statusCode || 400;
  return next(error);
}

    if (req.file) {
      req.body.photo_url = `/uploads/programs/${req.file.filename}`;
    }

    if (req.body.photo_url === '') req.body.photo_url = null;
    next();
  });
}

module.exports = uploadImageField;
