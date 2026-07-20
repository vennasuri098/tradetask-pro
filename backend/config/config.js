// Internal App Configuration with built-in fallbacks (No separate .env file required)
module.exports = {
  PORT: process.env.PORT || 5000,
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tradetask-pro',
  JWT_SECRET: process.env.JWT_SECRET || 'tradetaskpro_secure_jwt_secret_key_2026_default',
  SMTP: {
    HOST: process.env.SMTP_HOST || '',
    PORT: process.env.SMTP_PORT || 587,
    USER: process.env.SMTP_USER || '',
    PASS: process.env.SMTP_PASS || '',
    FROM: process.env.SMTP_FROM || 'noreply@tradetaskpro.com'
  }
};
