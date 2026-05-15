import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';

import UserModel from '../models/User.js';
import { PRIVATE_KEY, JWT_COOKIE_NAME } from '../utils/jwt.js';

const cookieExtractor = req => {
  if (req?.cookies) {
    return req.cookies[JWT_COOKIE_NAME] || null;
  }
  return null;
};

export const jwtStrategy = new JwtStrategy(
  {
    jwtFromRequest: ExtractJwt.fromExtractors([
      cookieExtractor,
      ExtractJwt.fromAuthHeaderAsBearerToken()
    ]),
    secretOrKey: PRIVATE_KEY
  },
  async (jwtPayload, done) => {
    try {
      const userId = jwtPayload.userId || jwtPayload.id;
      const user = await UserModel.findById(userId).populate('cart');

      if (!user) {
        return done(null, false, { message: 'Usuario no encontrado para el token' });
      }

      return done(null, user);
    } catch (error) {
      return done(error, false);
    }
  }
);
