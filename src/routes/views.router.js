import { Router } from 'express';
import passport from 'passport';
import UserModel from '../models/User.js';
import { handlePolicies } from '../middlewares/policies.middleware.js';
import { updateLastActivity } from '../middlewares/activity.middleware.js';

const router = Router();

const toPlainUser = user => (user?.toObject ? user.toObject() : user);

router.get('/', (req, res) => {
  res.redirect('/login');
});

router.get('/login', (req, res) => {
  res.render('login', {
    title: 'Login',
    error: req.query.error,
    success: req.query.success
  });
});

router.get('/register', (req, res) => {
  res.render('register', {
    title: 'Registro',
    error: req.query.error
  });
});

router.get(
  '/profile',
  passport.authenticate('current', { session: false }),
  updateLastActivity,
  handlePolicies(['AUTHENTICATED']),
  (req, res) => {
    const plainUser = toPlainUser(req.user);

    res.render('profile', {
      title: 'Perfil',
      user: plainUser
    });
  }
);

router.get(
  '/admin',
  passport.authenticate('current', { session: false }),
  updateLastActivity,
  handlePolicies(['ADMIN']),
  (req, res) => {
    const plainUser = toPlainUser(req.user);

    res.render('admin', {
      title: 'Administración',
      user: plainUser
    });
  }
);

router.get(
  '/admin/users',
  passport.authenticate('current', { session: false }),
  handlePolicies(['ADMIN']),
  async (req, res) => {
    const plainUser = toPlainUser(req.user);
    const now = Date.now();

    const usersRaw = await UserModel.find(
      {},
      {
        password: 0,
        __v: 0
      }
    ).lean();

    const users = usersRaw.map(user => {
      let sessionStatus = 'Sin sesión';

      if (user.session_expires_at) {
        const expiresAt = new Date(user.session_expires_at).getTime();
        sessionStatus = expiresAt > now ? 'Activa' : 'Expirada';
      }

      return {
        ...user,
        sessionStatus,
        isAdmin: user.role === 'admin',
        isPremium: user.role === 'premium',
        isUser: user.role === 'user'
      };
    });

    res.render('admin-users', {
      title: 'Administrar usuarios',
      user: plainUser,
      users
    });
  }
);

export default router;