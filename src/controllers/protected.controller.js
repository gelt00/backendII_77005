export const getProfile = (req, res) => {
  return res.json({
    status: 'success',
    payload: {
      id: req.user._id,
      first_name: req.user.first_name,
      last_name: req.user.last_name,
      email: req.user.email,
      role: req.user.role,
      cart: req.user.cart
    }
  });
};

export const getAdmin = (req, res) => {
  return res.json({
    status: 'success',
    message: 'Acceso admin concedido',
    payload: {
      id: req.user._id,
      email: req.user.email,
      role: req.user.role
    }
  });
};
