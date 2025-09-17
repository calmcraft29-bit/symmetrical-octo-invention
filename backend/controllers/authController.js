const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { mockUsers } = require('../utils/mockData');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    const { name, email, password, isClient = false } = req.body;

    if (global.useMockData) {
      // Check if user exists in mock data
      const userExists = mockUsers.find(user => user.email === email);
      if (userExists) {
        return res.status(400).json({ message: 'User already exists' });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Create user in mock data
      const newUser = {
        _id: (mockUsers.length + 1).toString(),
        name,
        email,
        password: hashedPassword,
        isClient,
        plan: 'free',
        hourlyRate: isClient ? 0 : 50,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockUsers.push(newUser);

      res.status(201).json({
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        isClient: newUser.isClient,
        plan: newUser.plan,
        hourlyRate: newUser.hourlyRate,
        token: generateToken(newUser._id),
      });
    } else {
      // Check if user exists
      const userExists = await User.findOne({ email });
      if (userExists) {
        return res.status(400).json({ message: 'User already exists' });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Create user
      const user = await User.create({
        name,
        email,
        password: hashedPassword,
        isClient,
        plan: 'free',
        hourlyRate: isClient ? 0 : 50
      });

      if (user) {
        res.status(201).json({
          _id: user._id,
          name: user.name,
          email: user.email,
          isClient: user.isClient,
          plan: user.plan,
          hourlyRate: user.hourlyRate,
          token: generateToken(user._id),
        });
      } else {
        res.status(400).json({ message: 'Invalid user data' });
      }
    }
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (global.useMockData) {
      // Check for user in mock data
      const user = mockUsers.find(user => user.email === email);
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // Check password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isClient: user.isClient,
        plan: user.plan,
        hourlyRate: user.hourlyRate,
        token: generateToken(user._id),
      });
    } else {
      // Check for user
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // Check password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isClient: user.isClient,
        plan: user.plan,
        hourlyRate: user.hourlyRate,
        token: generateToken(user._id),
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res) => {
  try {
    if (global.useMockData) {
      const user = mockUsers.find(user => user._id === req.user.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } else {
      const user = await User.findById(req.user.id).select('-password');
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      res.json(user);
    }
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { name, hourlyRate } = req.body;
    
    if (global.useMockData) {
      const userIndex = mockUsers.findIndex(user => user._id === req.user.id);
      if (userIndex === -1) {
        return res.status(404).json({ message: 'User not found' });
      }

      mockUsers[userIndex].name = name || mockUsers[userIndex].name;
      mockUsers[userIndex].hourlyRate = hourlyRate || mockUsers[userIndex].hourlyRate;
      mockUsers[userIndex].updatedAt = new Date();

      const { password, ...userWithoutPassword } = mockUsers[userIndex];
      res.json(userWithoutPassword);
    } else {
      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      user.name = name || user.name;
      user.hourlyRate = hourlyRate || user.hourlyRate;

      const updatedUser = await user.save();
      
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        isClient: updatedUser.isClient,
        plan: updatedUser.plan,
        hourlyRate: updatedUser.hourlyRate,
      });
    }
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    if (global.useMockData) {
      const userIndex = mockUsers.findIndex(user => user._id === req.user.id);
      if (userIndex === -1) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Check current password
      const isMatch = await bcrypt.compare(currentPassword, mockUsers[userIndex].password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }

      // Hash new password
      const salt = await bcrypt.genSalt(10);
      mockUsers[userIndex].password = await bcrypt.hash(newPassword, salt);
      mockUsers[userIndex].updatedAt = new Date();

      res.json({ message: 'Password updated successfully' });
    } else {
      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Check current password
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }

      // Hash new password
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(newPassword, salt);

      await user.save();
      
      res.json({ message: 'Password updated successfully' });
    }
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
};
