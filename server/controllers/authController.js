import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import asyncHandler from '../utils/asyncHandler.js';

const userResponse = (u) => ({ _id: u._id, name: u.name, email: u.email, token: generateToken(u._id) });

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.findOne({ email })) {
    return res.status(409).json({ message: 'Email already registered' });
  }
  const user = await User.create({ name, email, password });
  res.status(201).json(userResponse(user));
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  res.json(userResponse(user));
});

export const getMe = asyncHandler(async (req, res) => {
  const { _id, name, email } = req.user;
  res.json({ _id, name, email });
});