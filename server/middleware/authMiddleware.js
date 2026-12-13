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

const optionalProtect = async (req, res, next) => {
  const authorization = req.headers.authorization;
  const tokenCookie = req.cookies?.token ||
    req.headers.cookie
      ?.split(';')
      .map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith('token='))
      ?.slice('token='.length);
  const token =
    authorization && authorization.startsWith('Bearer ')
      ? authorization.split(' ')[1]
      : tokenCookie;

  if (!token) return next();

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return next();
  }

  try {
    const user = await User.findById(decoded.id).select('-password');
    if (user) req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = { protect, optionalProtect };
