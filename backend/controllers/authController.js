const authService = require('../services/authService');

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required'
      });
    }

    const result = await authService.login(username, password);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result
    });
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: err.message || 'Login failed'
    });
  }
};

const getMe = async (req, res) => {
  try {
    const profile = await authService.getProfile(req.user.id);
    if (!profile) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    return res.status(200).json({ success: true, data: profile });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || 'Failed to fetch profile' });
  }
};

module.exports = { login, getMe };
