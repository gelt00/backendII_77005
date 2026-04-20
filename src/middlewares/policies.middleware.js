const roleMap = {
  user: 'USER',
  premium: 'PREMIUM',
  admin: 'ADMIN'
};

export const handlePolicies = policies => {
  return (req, res, next) => {
    if (!Array.isArray(policies) || policies.length === 0) {
      return res.status(500).json({
        status: 'error',
        error: 'No se definieron políticas para la ruta'
      });
    }

    if (policies.includes('PUBLIC')) {
      return next();
    }

    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        error: 'Unauthorized'
      });
    }

    if (policies.includes('AUTHENTICATED')) {
      return next();
    }

    const userPolicy = roleMap[req.user.role];

    if (!userPolicy || !policies.includes(userPolicy)) {
      return res.status(403).json({
        status: 'error',
        error: 'Forbidden'
      });
    }

    return next();
  };
};
