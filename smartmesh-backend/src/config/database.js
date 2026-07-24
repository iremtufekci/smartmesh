const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres',
    logging: false,
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('PostgreSQL ve PostGIS veritabanı bağlantısı başarılı!');
  } catch (error) {
    console.error('Veritabanına bağlanırken hata oluştu:', error);
  }
};

// Doğru şekilde dışarı aktarıyoruz:
module.exports = { sequelize, connectDB };