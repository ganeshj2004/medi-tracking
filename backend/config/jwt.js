require('dotenv').config();

module.exports = {
  secret: process.env.JWT_SECRET || 'your_secret_key_change_in_production',
  expiresIn: process.env.JWT_EXPIRES_IN || '24h'
};
