import { Router } from 'express';
import passport from 'passport';
import { generateToken, JWT_COOKIE_NAME } from '../utils/jwt.js';
import UserModel from '../models/User.js';
import { createHash, isValidPassword } from '../utils/hash.js';
const router = Router();

router.post(
  '/register',
  passport.authenticate('register', {
    session: false,
    failureRedirect: '/register?error=register'
  }),
  (req, res) => {
    res.redirect('/login?success=registered');
  }
);

router.post(
  '/login',
  passport.authenticate('login', {
    session: false,
    failureRedirect: '/login?error=login'
  }),
  async (req, res) => {
    const oneHourMs = 60 * 60 * 1000;
    const now = new Date();
    const sessionExpiresAt = new Date(now.getTime() + oneHourMs);

    await UserModel.findByIdAndUpdate(req.user._id, {
      last_login_at: now,
      last_activity_at: now,
      session_expires_at: sessionExpiresAt
    });

    const token = generateToken(req.user);

    res.cookie('coderCookieToken', token, {
      httpOnly: true,
      maxAge: oneHourMs
    });

    res.redirect('/profile');
  }
);

router.get(
  '/current',
  passport.authenticate('current', { session: false }),
  (req, res) => {
    res.json({
      status: 'success',
      payload: {
        id: req.user._id,
        first_name: req.user.first_name,
        last_name: req.user.last_name,
        email: req.user.email,
        age: req.user.age,
        role: req.user.role,
        cart: req.user.cart
      }
    });
  }
);

router.get('/logout', (req, res) => {
  res.clearCookie(JWT_COOKIE_NAME);
  res.redirect('/login');
});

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

      if (!isValidPassword(user, currentPassword)) {
        return res.redirect('/profile?error=' + encodeURIComponent('La contraseña actual es incorrecta'));
      }

      user.password = createHash(newPassword);
      await user.save();

      res.redirect('/profile?success=' + encodeURIComponent('Contraseña actualizada correctamente'));
    } catch (error) {
      res.redirect('/profile?error=' + encodeURIComponent('Error interno al actualizar la contraseña'));
    }
  }
);

export default router;
