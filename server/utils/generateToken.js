import jwt from 'jsonwebtoken';

// Payload uses "id" (the collab-server reads this)
export default function generateToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}