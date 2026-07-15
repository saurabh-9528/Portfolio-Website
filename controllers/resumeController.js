const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../assets');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, 'resume.pdf');
  }
});

// File filter (PDF only)
const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF documents are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
}).single('resume');

// @desc    Upload/replace resume PDF
// @route   POST /api/resume/upload
// @access  Private
const uploadResume = (req, res, next) => {
  upload(req, res, (err) => {
    if (err) {
      res.status(400);
      return next(err);
    }
    if (!req.file) {
      res.status(400);
      return next(new Error('Please select a PDF file to upload'));
    }
    return res.status(200).json({
      success: true,
      message: 'Resume PDF uploaded and replaced successfully',
      file: req.file
    });
  });
};

module.exports = {
  uploadResume
};
