const jwt = require('jsonwebtoken');
module.exports = function auth(req, res, next) {
  const header = req.get('Authorization') || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Please sign in.' });
  }
  try {
    const payload = jwt.verify(header.slice(7),
      process.env.JWT_SECRET, { algorithms: ['HS256'] });
    req.userId = payload.sub;
    next();
  } catch {
    res.status(401).json({ error: 'Session expired. Sign in again.' });
  }
};
