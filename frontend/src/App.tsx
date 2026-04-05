import React, { useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// UI Component Stubs (Replace with your actual UI components)
const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-xl", className)}>{children}</div>
);

const Button = ({ children, className, variant, ...props }: any) => (
  <button 
    className={cn(
      "w-full py-2 px-4 rounded-lg font-semibold transition-all active:scale-95 disabled:opacity-50",
      variant === 'purple' ? "bg-purple-600 hover:bg-purple-700 text-white" : "bg-emerald-600 hover:bg-emerald-700 text-white",
      className
    )} 
    {...props}
  >
    {children}
  </button>
);

const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input 
    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all" 
    {...props} 
  />
);

const API_BASE_URL = 'http://localhost:5000';

export default function App() {
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [view, setView] = useState<'login' | 'register'>('register');
  const [user, setUser] = useState<any>(null);
  const [loginRole, setLoginRole] = useState<'member' | 'group_admin' | 'super_admin'>('member');
  const [loginData, setLoginData] = useState({
    fullName: '',
    idNumber: '',
    password: '',
    email: '',
    groupName: ''
  });
  const [formData, setFormData] = useState({
    fullName: '',
    idNumber: '',
    phoneNumber: '',
    groupName: '',
    groupNumber: '',
    location: '',
    county: '',
    password: ''
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    let endpoint = `${API_BASE_URL}/api/login/member`;
    if (loginRole === 'group_admin') endpoint = `${API_BASE_URL}/api/login/group-admin`;
    if (loginRole === 'super_admin') endpoint = `${API_BASE_URL}/api/login/super`;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData),
      });

      const data = await response.json();

      if (data.success) {
        setUser(data.user);
        setError('');
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (err) {
      setError('Connection to server failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/register/member`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(true);
      } else {
        setError(data.message || 'Registration failed');
      }
    } catch (err) {
      setError('Connection to server failed');
    } finally {
      setLoading(false);
    }
  };

  if (user) return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">
      <Card className="w-full max-w-md text-center space-y-6">
        <div className="w-20 h-20 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto">
          <span className="text-2xl font-bold text-purple-500">{user.fullName[0]}</span>
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-bold">Welcome, {user.fullName}!</h2>
          <p className="text-zinc-400">Role: {user.role}</p>
        </div>
        <Button variant="purple" onClick={() => setUser(null)}>Logout</Button>
      </Card>
    </div>
  );

  if (success) return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <Card className="text-center space-y-4">
        <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto">
          <Plus className="text-emerald-500" />
        </div>
        <h2 className="text-2xl font-bold">Registration Successful!</h2>
        <p className="text-emerald-100/60">You can now login to your account.</p>
        <Button variant="purple" onClick={() => { setSuccess(false); setView('login'); }}>Go to Login</Button>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-6 font-sans">
      {view === 'register' ? (
        <Card className="w-full max-w-2xl space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold">Member Registration</h2>
            <p className="text-zinc-400">Join a group to start saving</p>
          </div>
          
          {error && <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg text-sm text-center">{error}</div>}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input placeholder="Full Names" value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} required />
            <Input placeholder="ID Number" value={formData.idNumber} onChange={e => setFormData({...formData, idNumber: e.target.value})} required />
            <Input placeholder="Phone Number" value={formData.phoneNumber} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} required />
            <Input placeholder="Group Name" value={formData.groupName} onChange={e => setFormData({...formData, groupName: e.target.value})} required />
            <Input placeholder="Group Number" value={formData.groupNumber} onChange={e => setFormData({...formData, groupNumber: e.target.value})} required />
            <Input placeholder="Location" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} required />
            <Input placeholder="County" value={formData.county} onChange={e => setFormData({...formData, county: e.target.value})} required />
            <Input type="password" placeholder="Password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} required />
            
            <div className="md:col-span-2 pt-4">
              <Button type="submit" disabled={loading}>
                {loading ? <Loader2 className="animate-spin mx-auto" /> : 'Register Member'}
              </Button>
              <p className="text-center mt-4 text-zinc-500 text-sm">
                Already have an account? <button type="button" onClick={() => setView('login')} className="text-purple-400 hover:underline">Login here</button>
              </p>
            </div>
          </form>
        </Card>
      ) : (
        <Card className="w-full max-w-md space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold">Account Login</h2>
            <p className="text-zinc-400">Access your account</p>
          </div>

          <div className="flex gap-2 p-1 bg-zinc-800 rounded-lg">
            {(['member', 'group_admin', 'super_admin'] as const).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => { setLoginRole(role); setError(''); }}
                className={cn(
                  "flex-1 py-1.5 text-xs font-medium rounded-md transition-all",
                  loginRole === role ? "bg-purple-600 text-white" : "text-zinc-400 hover:text-white"
                )}
              >
                {role.replace('_', ' ').toUpperCase()}
              </button>
            ))}
          </div>

          {error && <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg text-sm text-center">{error}</div>}

          <form onSubmit={handleLogin} className="space-y-4">
            {loginRole === 'super_admin' ? (
              <Input placeholder="Email Address" type="email" value={loginData.email} onChange={e => setLoginData({...loginData, email: e.target.value})} required />
            ) : (
              <>
                <Input placeholder="Full Name" value={loginData.fullName} onChange={e => setLoginData({...loginData, fullName: e.target.value})} required />
                {loginRole === 'group_admin' && (
                  <Input placeholder="Group Name" value={loginData.groupName} onChange={e => setLoginData({...loginData, groupName: e.target.value})} required />
                )}
                <Input placeholder="ID Number" value={loginData.idNumber} onChange={e => setLoginData({...loginData, idNumber: e.target.value})} required />
              </>
            )}
            <Input type="password" placeholder="Password" value={loginData.password} onChange={e => setLoginData({...loginData, password: e.target.value})} required />
            <Button type="submit" disabled={loading} variant="purple">
              {loading ? <Loader2 className="animate-spin mx-auto" /> : 'Login'}
            </Button>
            <p className="text-center mt-4 text-zinc-500 text-sm">
              Don't have an account? <button type="button" onClick={() => setView('register')} className="text-emerald-400 hover:underline">Register here</button>
            </p>
          </form>
        </Card>
      )}
    </div>
  );
}