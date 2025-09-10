// DocMatic/backend/hash_password.js
const bcrypt = require('bcryptjs');

async function hashPassword(plainTextPassword) {
    const hashedPassword = await bcrypt.hash(plainTextPassword, 10); // 10 is the salt rounds
    console.log(`Plain Text: ${plainTextPassword}`);
    console.log(`Hashed: ${hashedPassword}`);
}

// --- IMPORTANT: Change 'your_test_password_here' to the actual password you want to use ---
hashPassword('ritik123'); // This will be the password you type into the login form