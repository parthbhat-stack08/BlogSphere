import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const protect = async (req, res, next) => {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Not authorized, token required' });
  }

  const token = authorization.slice(7).trim();
  if (!token) return res.status(401).json({ success: false, message: 'Not authorized, token required' });

  if (!process.env.JWT_SECRET) return next(new Error('JWT_SECRET is not configured'));
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ success: false, message: 'Not authorized, token invalid or expired' });
  }

  try {
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ success: false, message: 'User account no longer exists' });
    if (user.isSuspended) return res.status(403).json({ success: false, message: 'This account has been suspended' });
    req.user = user;
    next();
  } catch (error) { next(error); }
};

const optionalProtect = async (req, res, next) => {
  if (!req.headers.authorization) return next();
  const authorization = req.headers.authorization;
  if (!authorization.startsWith('Bearer ') || !authorization.slice(7).trim()) {
    return res.status(401).json({ success: false, message: 'Not authorized, token invalid' });
  }
  if (!process.env.JWT_SECRET) return next(new Error('JWT_SECRET is not configured'));

  let decoded;
  try {
    decoded = jwt.verify(authorization.slice(7).trim(), process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ success: false, message: 'Not authorized, token invalid or expired' });
  }
  try {
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ success: false, message: 'User account no longer exists' });
    if (user.isSuspended) return res.status(403).json({ success: false, message: 'This account has been suspended' });
    req.user = user;
    next();
  } catch (error) { next(error); }
};

export { protect, optionalProtect };
