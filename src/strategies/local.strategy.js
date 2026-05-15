import { Strategy as LocalStrategy } from 'passport-local';

import UserModel from '../models/User.js';
import { createHash, isValidPassword } from '../utils/hash.js';

export const registerStrategy = new LocalStrategy(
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
        provider: 'local',
        role: 'user'
      });

      return done(null, newUser);
    } catch (error) {
      return done(error);
    }
  }
);

export const loginStrategy = new LocalStrategy(
  {
    usernameField: 'email'
  },
  async (email, password, done) => {
    try {
      const user = await UserModel.findOne({ email });

      if (!user || !user.password) {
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
);
