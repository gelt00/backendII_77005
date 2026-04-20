import jwt from 'jsonwebtoken';

export const PRIVATE_KEY = process.env.JWT_SECRET || 'coderSecretJWT';
export const JWT_COOKIE_NAME = process.env.JWT_COOKIE_NAME || 'coderCookieToken';

export const generateToken = user => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role,
      first_name: user.first_name
    },
    PRIVATE_KEY,
    { expiresIn: '1h' }
  );
};
