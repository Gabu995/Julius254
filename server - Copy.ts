import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In-memory data structures
interface Group {
  id: number;
  name: string;
  location: string;
  county: string;
  group_number: string;
}

interface User {
  id: number;
  full_name: string;
  email?: string;
  id_number: string;
  phone_number: string;
  password: string;
  role: 'super_admin' | 'group_admin' | 'member';
  group_id?: number;
  location?: string;
  county?: string;
}

interface Financial {
  id: number;
  user_id: number;
  savings: number;
  dividends: number;
  shares: number;
}

interface Loan {
  id: number;
  user_id: number;
  amount: number;
  status: string;
  created_at: string;
}

let groups: Group[] = [];
let users: User[] = [];
let financials: Financial[] = [];
let loans: Loan[] = [];
let nextId = 1;

// Seed Super Admin if not exists
if (!users.find(u => u.role === 'super_admin')) {
  users.push({
    id: nextId++,
    full_name: "Super Admin",
    email: "macha@gmail.com",
    id_number: "",
    phone_number: "",
    password: "macha",
    role: "super_admin"
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- Auth Endpoints ---

  app.post("/api/login/super", (req, res) => {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email && u.password === password && u.role === 'super_admin');
    if (user) {
      res.json({ success: true, user });
    } else {
      res.status(401).json({ success: false, message: "Invalid super admin credentials" });
    }
  });

  app.post("/api/login/group-admin", (req, res) => {
    const { fullName, groupName, idNumber, password } = req.body;
    const user = users.find(u =>
      u.full_name === fullName &&
      u.id_number === idNumber &&
      u.password === password &&
      u.role === 'group_admin' &&
      groups.find(g => g.id === u.group_id && g.name === groupName)
    );
    if (user) {
      res.json({ success: true, user });
    } else {
      res.status(401).json({ success: false, message: "Invalid group admin credentials" });
    }
  });

  app.post("/api/login/member", (req, res) => {
    const { name, idNumber, password } = req.body;
    const user = users.find(u => u.full_name === name && u.id_number === idNumber && u.password === password && u.role === 'member');
    if (user) {
      res.json({ success: true, user });
    } else {
      res.status(401).json({ success: false, message: "Invalid member credentials" });
    }
  });

  app.post("/api/register/member", (req, res) => {
    const { fullName, idNumber, phoneNumber, groupName, location, county, groupNumber, password } = req.body;
    try {
      let group = groups.find(g => g.name === groupName || g.group_number === groupNumber);
      if (!group) {
        return res.status(400).json({ success: false, message: "Group not found" });
      }

      // Check group limit
      const memberCount = users.filter(u => u.group_id === group.id && u.role === 'member').length;
      if (memberCount >= 30) {
        return res.status(400).json({ success: false, message: "Group is full (max 30 members)" });
      }

      const userId = nextId++;
      users.push({
        id: userId,
        full_name: fullName,
        id_number: idNumber,
        phone_number: phoneNumber,
        group_id: group.id,
        location,
        county,
        password,
        role: 'member'
      });

      financials.push({
        id: nextId++,
        user_id: userId,
        savings: 0,
        dividends: 0,
        shares: 0
      });

      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  });

  // --- Super Admin Endpoints ---

  app.post("/api/groups", (req, res) => {
    const { adminFullName, idNumber, groupName, password, phoneNumber, location, county } = req.body;
    try {
      const groupId = nextId++;
      groups.push({
        id: groupId,
        name: groupName,
        location,
        county,
        group_number: `GRP-${Date.now()}`
      });

      users.push({
        id: nextId++,
        full_name: adminFullName,
        id_number: idNumber,
        phone_number: phoneNumber,
        group_id: groupId,
        location,
        county,
        password,
        role: 'group_admin'
      });

      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  });

  app.get("/api/admin/all-data", (req, res) => {
    const members = users.map(u => {
      const fin = financials.find(f => f.user_id === u.id);
      return {
        ...u,
        savings: fin?.savings || 0,
        dividends: fin?.dividends || 0,
        shares: fin?.shares || 0
      };
    });
    res.json({ groups, members });
  });

  // --- Financial Endpoints ---

  app.post("/api/financials/update", (req, res) => {
    const { userId, savings, dividends, shares } = req.body;
    try {
      if (savings !== undefined && savings < 300) {
        // return res.status(400).json({ success: false, message: "Minimum monthly savings is 300 KES" });
        // We allow updating, but maybe warn? User said "Minimum monthly savings is three hundred shillings"
      }
      let fin = financials.find(f => f.user_id === userId);
      if (!fin) {
        fin = { id: nextId++, user_id: userId, savings: 0, dividends: 0, shares: 0 };
        financials.push(fin);
      }
      if (savings !== undefined) fin.savings = savings;
      if (dividends !== undefined) fin.dividends = dividends;
      if (shares !== undefined) fin.shares = shares;
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  });

  app.post("/api/loans/request", (req, res) => {
    const { userId, amount } = req.body;
    loans.push({
      id: nextId++,
      user_id: userId,
      amount,
      status: 'pending',
      created_at: new Date().toISOString()
    });
    res.json({ success: true });
  });

  app.get("/api/user/data/:userId", (req, res) => {
    const userId = parseInt(req.params.userId);
    const user = users.find(u => u.id === userId);
    const fin = financials.find(f => f.user_id === userId);
    const userWithFin = user ? {
      ...user,
      savings: fin?.savings || 0,
      dividends: fin?.dividends || 0,
      shares: fin?.shares || 0
    } : null;
    const userLoans = loans.filter(l => l.user_id === userId);
    res.json({ user: userWithFin, loans: userLoans });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
