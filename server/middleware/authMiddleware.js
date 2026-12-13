const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return res
      .status(401)
      .json({ success: false, message: 'Not authorized' });
  }

  let decoded;
  try {
    const token = authorization.split(' ')[1];
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res
      .status(401)
      .json({ success: false, message: 'Not authorized' });
  }

  const user = await User.findById(decoded.id).select('-password');
  if (!user) {
    return res
      .status(401)
      .json({ success: false, message: 'Not authorized' });
  }

  req.user = user;
  return next();
};

module.exports = { protect };
