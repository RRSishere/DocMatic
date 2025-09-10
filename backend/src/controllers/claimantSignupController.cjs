const User = require('../models/User');
const Role = require('../models/Role');
const Claimant = require('../models/Claimant');
const bcrypt = require('bcrypt');

// Only claimant signup
const signupClaimant = async (req, res) => {
  try {
    const { firstname, midname, lastname, email, phone, address, password, occupation } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Get claimant role from Role table
    const claimantRole = await Role.findOne({ where: { name: 'claimant' } });
    if (!claimantRole) {
      return res.status(500).json({ message: 'Claimant role not defined in database' // adjust path if needed
 });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create User
    const newUser = await User.create({
      firstname,
      midname,
      lastname,
      email,
      phone,
      address,
      password: hashedPassword,
      role_id: claimantRole.id,
    });

    // Create Claimant record with occupation
    await Claimant.create({
      user_id: newUser.id,
      occupation,
      created_at: new Date(),
      updated_at: new Date(),
    });

    return res.status(201).json({ message: 'Claimant registered successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Something went wrong', error: error.message });
  }
};


module.exports={signupClaimant};

