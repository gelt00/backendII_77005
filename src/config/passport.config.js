import passport from 'passport';

import UserModel from '../models/User.js';
import { registerStrategy, loginStrategy } from '../strategies/local.strategy.js';
import { jwtStrategy } from '../strategies/jwt.strategy.js';
import { buildGithubStrategy } from '../strategies/github.strategy.js';

export default function initializePassport() {
  passport.use('register', registerStrategy);
  passport.use('login', loginStrategy);
  passport.use('current', jwtStrategy);

  const githubStrategy = buildGithubStrategy();
  if (githubStrategy) {
    passport.use('github', githubStrategy);
  }

  passport.serializeUser((user, done) => {
    done(null, user._id);
  });

  passport.deserializeUser(async (id, done) => {
    try {
      const user = await UserModel.findById(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });
}
