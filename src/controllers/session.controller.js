export const getSession = (req, res) => {
  return res.json({
    status: 'success',
    session: {
      id: req.sessionID,
      authenticatedByOAuth: Boolean(req.isAuthenticated?.()),
      passportUser: req.session?.passport?.user || null,
      cookie: {
        httpOnly: true,
        sameSite: 'Lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: req.session?.cookie?.maxAge || null,
        expires: req.session?.cookie?.expires || null
      }
    },
    user: req.user
      ? {
          id: req.user._id,
          email: req.user.email,
          role: req.user.role
        }
      : null
  });
};
