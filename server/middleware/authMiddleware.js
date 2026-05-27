const jwt = require('jsonwebtoken');
const User = require('../models/User');

// PROTECT MIDDLEWARE — blocks requests without a valid JWT
// Think of it as a security guard before every protected route
const protect = async (req, res, next) => {
  let token;

  // JWT is sent in header as:  Authorization: Bearer <token>
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized — no token' });
  }

  try {
    // jwt.verify decodes AND validates the token signature
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user to request — route handlers access it via req.user
    req.user = await User.findById(decoded.id).select('-password');

    next(); // pass control to the actual route handler
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

module.exports = { protect };