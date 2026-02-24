const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');
const authRepository = require('../repositories/authRepository');

const login = async (username, password) => {
  try {
    // Find user by username or email
    let user = await authRepository.findByUsername(username);
    if (!user) {
      user = await authRepository.findByEmail(username);
    }

    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Check if user is active
    if (!user.is_active) {
      throw new Error('Account is deactivated. Please contact admin.');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role_name,
        roleId: user.role_id
      },
      jwtConfig.secret,
      { expiresIn: jwtConfig.expiresIn }
    );

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role_name,
        roleId: user.role_id
      }
    };
  } catch (error) {
    throw error;
  }
};

const getProfile = async (userId) => {
  try {
    return await authRepository.getProfileById(userId);
  } catch (error) {
    throw error;
  }
};

module.exports = {
  login,
  getProfile
};
