import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';

import UserModel from '../models/User.js';
import { createHash, isValidPassword } from '../utils/hash.js';
import { PRIVATE_KEY, JWT_COOKIE_NAME } from '../utils/jwt.js';

const cookieExtractor = req => {
  if (req?.cookies) {
    return req.cookies[JWT_COOKIE_NAME] || null;
  }
  return null;
};

export default function initializePassport() {
  passport.use(
    'register',
    new LocalStrategy(
      {
        passReqToCallback: true,
        usernameField: 'email'
      },
      async (req, email, password, done) => {
        try {
          const { first_name, last_name, age } = req.body;

          if (!first_name || !last_name || !age || !email || !password) {
            return done(null, false, { message: 'Todos los campos son obligatorios' });
          }

          const existingUser = await UserModel.findOne({ email });
          if (existingUser) {
            return done(null, false, { message: 'El usuario ya existe' });
          }

          const newUser = await UserModel.create({
            first_name,
            last_name,
            email,
            age: Number(age),
            password: createHash(password),
            role: 'user'
          });

          return done(null, newUser);
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  passport.use(
    'login',
    new LocalStrategy(
      {
        usernameField: 'email'
      },
      async (email, password, done) => {
        try {
          const user = await UserModel.findOne({ email });

          if (!user) {
            return done(null, false, { message: 'Usuario no encontrado' });
          }

          if (!isValidPassword(user, password)) {
            return done(null, false, { message: 'Contraseña incorrecta' });
          }

          return done(null, user);
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  passport.use(
    'current',
    new JwtStrategy(
      {
        jwtFromRequest: ExtractJwt.fromExtractors([cookieExtractor]),
        secretOrKey: PRIVATE_KEY
      },
      async (jwtPayload, done) => {
        try {
          const user = await UserModel.findById(jwtPayload.id).populate('cart');

          if (!user) {
            return done(null, false, { message: 'Usuario no encontrado para el token' });
          }

          return done(null, user);
        } catch (error) {
          return done(error, false);
        }
      }
    )
  );
}
