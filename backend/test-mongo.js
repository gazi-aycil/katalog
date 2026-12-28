const path = require('path');
const mongoose = require('mongoose');

// Bağlantı adresi kök dizindeki .env dosyasından okunur
process.loadEnvFile(path.join(__dirname, '..', '.env'));
const uri = process.env.MONGODB_URI;

mongoose.connect(uri)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('Failed to connect to MongoDB:', err));