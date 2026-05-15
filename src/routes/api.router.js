import { Router } from 'express';
import passport from 'passport';

import { handlePolicies } from '../middlewares/policies.middleware.js';
import { updateLastActivity } from '../middlewares/activity.middleware.js';
import { getSession } from '../controllers/session.controller.js';
import { getAdmin, getProfile } from '../controllers/protected.controller.js';

const router = Router();

router.get('/session', getSession);

router.get(
  '/profile',
  passport.authenticate('current', { session: false }),
  updateLastActivity,
  handlePolicies(['AUTHENTICATED']),
  getProfile
);

router.get(
  '/admin',
  passport.authenticate('current', { session: false }),
  updateLastActivity,
  handlePolicies(['ADMIN']),
  getAdmin
);

export default router;
