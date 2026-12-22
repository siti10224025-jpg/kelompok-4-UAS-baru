// Pembantu kecil untuk route
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status }
}
const bad = (msg) => new HttpError(400, msg)
const conflict = (msg) => new HttpError(409, msg)
const notFound = (msg = 'Data tidak ditemukan') => new HttpError(404, msg)

module.exports = { wrap, HttpError, bad, conflict, notFound }
