require('dotenv').config();
const mongoose = require('mongoose');
const dns = require('dns');

// Force Node.js to use Google's DNS servers instead of the local router's DNS 
// which might be blocking SRV queries.
dns.setServers(['8.8.8.8', '8.8.4.4']);

console.log('Attempting to connect to MongoDB Atlas...');
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('SUCCESS! Connected to MongoDB Atlas cluster.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('FAILED to connect to MongoDB Atlas:', err.message);
    process.exit(1);
  });
