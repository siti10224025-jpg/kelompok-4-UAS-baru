const path = require('path')
const multer = require('multer')

// bukti transfer: JPG/PNG maks 5MB -> backend/uploads/bukti-transfer
module.exports = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, '../../uploads/bukti-transfer'),
    filename: (req, file, cb) => cb(null, `bukti-${req.params.id}-${Date.now()}${path.extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (['image/jpeg', 'image/png'].includes(file.mimetype)) cb(null, true)
    else cb(Object.assign(new Error('File harus JPG atau PNG'), { status: 400 }))
  },
})
