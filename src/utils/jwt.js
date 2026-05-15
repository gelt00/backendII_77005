import jwt from 'jsonwebtoken';

export const PRIVATE_KEY = process.env.JWT_SECRET || 'coderSecretJWT';
export const JWT_COOKIE_NAME = process.env.JWT_COOKIE_NAME || 'authToken';

export const generateToken = user => {
  return jwt.sign(
    {
      userId: user._id,
      role: user.role
    },
    PRIVATE_KEY,
    { expiresIn: '1h' }
  );
};

export const getJwtCookieOptions = () => ({
  httpOnly: true,
  sameSite: 'Lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 60 * 60 * 1000
});
