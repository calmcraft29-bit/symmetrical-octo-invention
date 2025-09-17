const jwt = require('jsonwebtoken');
const { mockUsers } = require('../utils/mockData');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = mockUsers.find(u => u._id === decoded.userId);
    
    if (!user) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    const { password, ...userWithoutPassword } = user;
    req.user = userWithoutPassword;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

const checkPlan = (req, res, next) => {
  if (req.user.plan === 'free') {
    // Check limits for free plan
    req.planLimits = {
      maxClients: 3,
      maxProjects: 5
    };
  } else {
    req.planLimits = {
      maxClients: Infinity,
      maxProjects: Infinity
    };
  }
  next();
};

const clientAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = mockUsers.find(u => u._id === decoded.userId);
    
    if (!user) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    if (!user.isClient) {
      return res.status(403).json({ message: 'Access denied. Client access required.' });
    }

    const { password, ...userWithoutPassword } = user;
    req.user = userWithoutPassword;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

module.exports = { auth, checkPlan, clientAuth };
