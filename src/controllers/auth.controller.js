import UserModel from '../models/User.js';
import { generateToken, getJwtCookieOptions, JWT_COOKIE_NAME } from '../utils/jwt.js';

const wantsHtmlRedirect = req => {
  if (req.method === 'GET') {
    return true;
  }

  return req.is('application/x-www-form-urlencoded') && req.accepts(['html', 'json']) === 'html';
};

const publicUser = user => ({
  id: user._id,
  first_name: user.first_name,
  last_name: user.last_name,
  email: user.email,
  age: user.age,
  role: user.role,
  provider: user.provider
});

export const register = (req, res) => {
  if (wantsHtmlRedirect(req)) {
    return res.redirect('/login?success=registered');
  }

  return res.status(201).json({
    status: 'success',
    message: 'Usuario registrado correctamente',
    payload: publicUser(req.user)
  });
};

export const login = async (req, res) => {
  const now = new Date();
  const sessionExpiresAt = new Date(now.getTime() + 60 * 60 * 1000);

  await UserModel.findByIdAndUpdate(req.user._id, {
    last_login_at: now,
    last_activity_at: now,
    session_expires_at: sessionExpiresAt
  });

  const token = generateToken(req.user);
  res.cookie(JWT_COOKIE_NAME, token, getJwtCookieOptions());

  if (wantsHtmlRedirect(req)) {
    return res.redirect('/profile');
  }

  return res.json({
    status: 'success',
    message: 'Login correcto',
    token,
    payload: publicUser(req.user)
  });
};

export const githubCallback = async (req, res) => {
  const token = generateToken(req.user);
  res.cookie(JWT_COOKIE_NAME, token, getJwtCookieOptions());

  return res.json({
    status: 'success',
    message: 'Login OAuth con GitHub correcto',
    token,
    payload: publicUser(req.user),
    sessionId: req.sessionID
  });
};

export const logout = (req, res) => {
  const finish = () => {
    res.clearCookie(JWT_COOKIE_NAME, getJwtCookieOptions());
    res.clearCookie('connect.sid');

    if (wantsHtmlRedirect(req)) {
      return res.redirect('/login');
    }

    return res.json({
      status: 'success',
      message: 'Logout correcto. El cliente debe descartar el token almacenado en memoria.'
    });
  };

  if (!req.session) {
    return finish();
  }

  req.logout(() => {
    req.session.destroy(() => finish());
  });
};
