const express = require('express');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const cors = require('cors');

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Group Admin Login
app.post('/api/login/group-admin', async (req, res) => {
  const { fullName, groupName, idNumber, password } = req.body;
  if (!fullName || !groupName || !idNumber || !password) {
    return res.status(400).json({ success: false, message: "Missing required login fields." });
  }
  try {
    const user = await prisma.user.findFirst({
      where: { 
        fullName, 
        idNumber, 
        role: 'group_admin',
        groupName: groupName // Assuming groupName is a field on the User model
      }
    });
    if (user && await bcrypt.compare(password, user.password)) {
      const { password: _, ...userData } = user;
      res.json({ success: true, user: userData });
    } else {
      res.status(401).json({ success: false, message: "Invalid admin credentials" });
    }
  } catch (err) {
    console.error("Group Admin Login Error:", err);
    res.status(500).json({ success: false, message: "Login error" });
  }
});

// Member Login
app.post('/api/login/member', async (req, res) => {
  const { fullName, idNumber, password } = req.body;
  if (!fullName || !idNumber || !password) {
    return res.status(400).json({ success: false, message: "Missing required login fields." });
  }
  try {
    const user = await prisma.user.findFirst({
      where: { fullName, idNumber, role: 'member' }
    });

    if (user && await bcrypt.compare(password, user.password)) {
      const { password: _, ...userData } = user;
      res.json({ success: true, user: userData });
    } else {
      res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  } catch (err) {
    console.error("Member Login Error:", err);
    res.status(500).json({ success: false, message: "Login error" });
  }
});

// Super Admin Login
app.post('/api/login/super', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Missing email or password." });
  }
  try {
    const user = await prisma.user.findUnique({
      where: { email }
    });
    if (user && await bcrypt.compare(password, user.password) && user.role === 'super_admin') {
      const { password: _, ...userData } = user;
      res.json({ success: true, user: userData });
    } else {
      res.status(401).json({ success: false, message: "Invalid super admin credentials" });
    }
  } catch (err) {
    console.error("Super Admin Login Error:", err);
    res.status(500).json({ success: false, message: "Login error" });
  }
});

// Member Registration
app.post('/api/register/member', async (req, res) => {
  const { fullName, idNumber, phoneNumber, groupName, groupNumber, location, county, password } = req.body;
  
  try {
    const existingUser = await prisma.user.findUnique({ where: { idNumber } });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "ID Number already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await prisma.user.create({
      data: {
        fullName,
        idNumber,
        phoneNumber,
        groupName,
        groupNumber,
        location,
        county,
        password: hashedPassword,
        role: 'member'
      }
    });

    res.json({ success: true, message: "Registration successful" });
  } catch (err) {
    console.error("Registration Error:", err);
    res.status(500).json({ success: false, message: "Error creating account" });
  }
});

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is busy. Nodemon will retry...`);
  }
});

module.exports = app;
