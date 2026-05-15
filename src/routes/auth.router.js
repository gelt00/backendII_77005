import { Router } from 'express';
import passport from 'passport';

import { githubCallback, login, logout, register } from '../controllers/auth.controller.js';
import UserModel from '../models/User.js';
import { createHash, isValidPassword } from '../utils/hash.js';

const router = Router();

const wantsHtmlRedirect = req => {
  return req.is('application/x-www-form-urlencoded') && req.accepts(['html', 'json']) === 'html';
};

const authenticateLocal = (strategy, redirectTo) => {
  return (req, res, next) => {
    passport.authenticate(strategy, { session: false }, (error, user, info) => {
      if (error) {
        return next(error);
      }

      if (!user) {
        if (wantsHtmlRedirect(req)) {
          return res.redirect(redirectTo);
        }

        return res.status(401).json({
          status: 'error',
          error: info?.message || 'Credenciales inválidas'
        });
      }

      req.user = user;
      return next();
    })(req, res, next);
  };
};

router.post(
  '/register',
  authenticateLocal('register', '/register?error=register'),
  register
);

router.post(
  '/login',
  authenticateLocal('login', '/login?error=login'),
  login
);

router.get('/github', (req, res, next) => {
  if (!passport._strategy('github')) {
    return res.status(503).json({
      status: 'error',
      error: 'La estrategia GitHub no está configurada'
    });
  }

  return passport.authenticate('github', { scope: ['user:email'] })(req, res, next);
});

router.get(
  '/github/callback',
  passport.authenticate('github', {
    failureRedirect: '/login?error=github',
    session: true
  }),
  githubCallback
);

router.post('/logout', logout);
router.get('/logout', logout);

router.post(
  '/change-password',
  passport.authenticate('current', { session: false, failureRedirect: '/login?error=auth' }),
  async (req, res) => {
    try {
      const { currentPassword, newPassword, repeatNewPassword } = req.body;

      if (!currentPassword || !newPassword || !repeatNewPassword) {
        return res.redirect('/profile?error=' + encodeURIComponent('Todos los campos son obligatorios'));
      }

      if (newPassword !== repeatNewPassword) {
        return res.redirect('/profile?error=' + encodeURIComponent('Las contraseñas nuevas no coinciden'));
      }

      const user = await UserModel.findById(req.user._id);

      if (!user.password || !isValidPassword(user, currentPassword)) {
        return res.redirect('/profile?error=' + encodeURIComponent('La contraseña actual es incorrecta'));
      }

      user.password = createHash(newPassword);
      await user.save();

      return res.redirect('/profile?success=' + encodeURIComponent('Contraseña actualizada correctamente'));
    } catch (error) {
      return res.redirect('/profile?error=' + encodeURIComponent('Error interno al actualizar la contraseña'));
    }
  }
);

export default router;
