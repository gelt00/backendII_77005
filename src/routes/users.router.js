import { Router } from 'express';
import passport from 'passport';

import UserModel from '../models/User.js';
import CartModel from '../models/Cart.js';
import { createHash } from '../utils/hash.js';
import { handlePolicies } from '../middlewares/policies.middleware.js';

const router = Router();

router.get(
  '/',
  passport.authenticate('current', { session: false }),
  handlePolicies(['ADMIN']),
  async (req, res) => {
    const users = await UserModel.find().populate('cart');
    res.json({ status: 'success', payload: users });
  }
);

router.get(
  '/:uid',
  passport.authenticate('current', { session: false }),
  handlePolicies(['USER', 'PREMIUM', 'ADMIN']),
  async (req, res) => {
    const user = await UserModel.findById(req.params.uid).populate('cart');

    if (!user) {
      return res.status(404).json({ status: 'error', error: 'Usuario no encontrado' });
    }

    if (req.user.role !== 'admin' && String(req.user._id) !== String(user._id)) {
      return res.status(403).json({ status: 'error', error: 'No puedes consultar otro usuario' });
    }

    return res.json({ status: 'success', payload: user });
  }
);

router.post(
  '/',
  passport.authenticate('current', { session: false }),
  handlePolicies(['ADMIN']),
  async (req, res) => {
    const { first_name, last_name, email, age, password, role = 'user' } = req.body;

    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ status: 'error', error: 'El usuario ya existe' });
    }

    const cart = await CartModel.create({ products: [] });

    const user = await UserModel.create({
      first_name,
      last_name,
      email,
      age: Number(age),
      password: createHash(password),
      role,
      cart: cart._id
    });

    return res.status(201).json({ status: 'success', payload: user });
  }
);

router.put(
  '/:uid',
  passport.authenticate('current', { session: false }),
  handlePolicies(['ADMIN']),
  async (req, res) => {
    const { password, ...rest } = req.body;
    const updateData = { ...rest };

    if (password) {
      updateData.password = createHash(password);
    }

    const updatedUser = await UserModel.findByIdAndUpdate(req.params.uid, updateData, { new: true }).populate('cart');

    if (!updatedUser) {
      return res.status(404).json({ status: 'error', error: 'Usuario no encontrado' });
    }

    return res.json({ status: 'success', payload: updatedUser });
  }
);

router.patch(
  '/:uid/role',
  passport.authenticate('current', { session: false }),
  handlePolicies(['ADMIN']),
  async (req, res) => {
    const { role } = req.body;

    if (!['user', 'premium', 'admin'].includes(role)) {
      return res.status(400).json({ status: 'error', error: 'Rol inválido' });
    }

    const updatedUser = await UserModel.findByIdAndUpdate(req.params.uid, { role }, { new: true }).populate('cart');

    if (!updatedUser) {
      return res.status(404).json({ status: 'error', error: 'Usuario no encontrado' });
    }

    return res.json({ status: 'success', payload: updatedUser });
  }
);

router.delete(
  '/:uid',
  passport.authenticate('current', { session: false }),
  handlePolicies(['ADMIN']),
  async (req, res) => {
    const deletedUser = await UserModel.findByIdAndDelete(req.params.uid);

    if (!deletedUser) {
      return res.status(404).json({ status: 'error', error: 'Usuario no encontrado' });
    }

    return res.json({ status: 'success', message: 'Usuario eliminado' });
  }
);

router.post(
  '/:uid/role',
  passport.authenticate('current', { session: false }),
  handlePolicies(['ADMIN']),
  async (req, res) => {
    const { uid } = req.params;
    const { role } = req.body;

    const allowedRoles = ['user', 'premium', 'admin'];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        status: 'error',
        error: 'Rol inválido'
      });
    }

    const updated = await UserModel.findByIdAndUpdate(
      uid,
      { role },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({
        status: 'error',
        error: 'Usuario no encontrado'
      });
    }

    return res.redirect('/admin/users');
  }
);

export default router;
