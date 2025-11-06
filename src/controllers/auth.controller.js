const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

// Login admin
const login = async (req, res) => {
  console.log('Login attempt:', req.body);
  
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      console.log('Missing email or password');
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide both email and password' 
      });
    }

    console.log('Looking for admin with email:', email);
    const admin = await Admin.findOne({ email }).select('+password');
    
    if (!admin) {
      console.log('No admin found with email:', email);
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    console.log('Admin found, checking password...');
    const isMatch = await bcrypt.compare(password, admin.password);
    
    if (!isMatch) {
      console.log('Password does not match');
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    console.log('Password matches, generating token...');
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is not defined in environment variables');
      throw new Error('JWT_SECRET is not configured');
    }

    const token = jwt.sign(
      { id: admin._id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    console.log('Login successful, token generated');
    res.json({ 
      success: true, 
      token 
    });
    
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Register new admin
const register = async (req, res) => {
  console.log('Register attempt:', req.body);
  
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      console.log('Missing email or password');
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide both email and password' 
      });
    }

    console.log('Checking if admin exists with email:', email);
    let admin = await Admin.findOne({ email });
    if (admin) {
      console.log('Admin already exists with email:', email);
      return res.status(400).json({ 
        success: false, 
        message: 'Admin already exists' 
      });
    }

    console.log('Creating new admin...');
    admin = new Admin({
      email,
      password
    });

    console.log('Hashing password...');
    const salt = await bcrypt.genSalt(10);
    admin.password = await bcrypt.hash(password, salt);

    console.log('Saving admin to database...');
    await admin.save();
    console.log('Admin saved successfully');

    // Create JWT
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is not defined in environment variables');
      throw new Error('JWT_SECRET is not configured');
    }

    console.log('Generating JWT token...');
    const payload = {
      admin: {
        id: admin.id
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '5d' },
      (err, token) => {
        if (err) {
          console.error('Error generating JWT:', err);
          return res.status(500).json({ 
            success: false, 
            message: 'Error generating token',
            error: process.env.NODE_ENV === 'development' ? err.message : undefined
          });
        }
        console.log('Registration successful, token generated');
        res.json({ 
          success: true, 
          token 
        });
      }
    );
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = { login, register };
