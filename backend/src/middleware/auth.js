const jwt = require('jsonwebtoken')
const SECRET = () => process.env.JWT_SECRET || 'dev-rahasia'

const buatToken = (user) => jwt.sign({ id: user.id, role: user.role }, SECRET(), { expiresIn: '7d' })

function auth(req, res, next) {
  const h = req.headers.authorization || ''
  const token = h.startsWith('Bearer ') ? h.slice(7) : null
  if (!token) return res.status(401).json({ message: 'Silakan login dulu' })
  try {
    req.user = jwt.verify(token, SECRET())
    next()
  } catch {
    res.status(401).json({ message: 'Sesi berakhir, silakan login lagi' })
  }
}

// pakai: role('admin')  atau  role('admin','psikolog')
const role = (...allowed) => (req, res, next) =>
  allowed.includes(req.user.role) ? next() : res.status(403).json({ message: 'Kamu tidak punya akses ke fitur ini' })

module.exports = { auth, role, buatToken }
