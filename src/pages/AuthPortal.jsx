import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Mail, Lock, User, Image, KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCustomers, useProviders, useCreateCustomer, useCreateProvider } from '@/api/queries';

export default function AuthPortal() {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('Customer');
  const navigate = useNavigate();
  const location = useLocation();

  const { data: customers = [] } = useCustomers();
  const { data: providers = [] } = useProviders();
  const createCustomer = useCreateCustomer();
  const createProvider = useCreateProvider();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    profilePic: '',
  });

  const handleAuth = async (e) => {
    e.preventDefault();
    if (isLogin) {
      let user = null;
      if (role === 'Admin') {
        if (formData.email === 'admin@tasklink.om' && formData.password === 'admin123') {
          user = { id: 'admin1', role: 'admin', name: 'System Admin' };
        }
      } else if (role === 'Customer') {
        user = customers.find(c => c.email === formData.email && c.password === formData.password);
        if (user) user = { ...user, role: 'customer', id: user.customer_id };
      } else {
        user = providers.find(p => p.email === formData.email && p.password === formData.password);
        if (user) user = { ...user, role: 'provider', id: user.provider_id };
      }

      if (user) {
        localStorage.setItem('tasklink_session', JSON.stringify(user));
        toast.success(`Welcome back, ${user.name}!`);
        const from = location.state?.from?.pathname || `/${user.role === 'admin' ? 'users' : user.role}`;
        navigate(from, { replace: true });
        window.location.reload(); // Quick state refresh for Navigation
      } else {
        toast.error("Invalid credentials.");
      }
    } else {
      if (formData.password !== formData.confirmPassword) return toast.error("Passwords do not match");
      
      const sessionUser = { name: formData.name, email: formData.email, password: formData.password, phone: formData.phone || "00000000", location: "Oman" };
      if (role === 'Customer') {
        createCustomer.mutate(sessionUser, {
          onSuccess: (data) => {
            localStorage.setItem('tasklink_session', JSON.stringify({ ...data, role: 'customer', id: data.customer_id }));
            toast.success("Account created!");
            navigate('/customer');
            window.location.reload();
          }
        });
      } else if (role === 'Provider') {
        createProvider.mutate({ ...sessionUser, service_type: 'car_mechanic' }, {
          onSuccess: (data) => {
            localStorage.setItem('tasklink_session', JSON.stringify({ ...data, role: 'provider', id: data.provider_id }));
            toast.success("Provider Account created!");
            navigate('/provider');
            window.location.reload();
          }
        });
      } else {
        toast.error("Admin registration not permitted publicly.");
      }
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-blue-400 via-primary to-blue-800 p-4 font-sans">
      {/* Abstract Background Shapes */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-40 mix-blend-overlay">
        <div className="absolute top-[-10%] right-[-5%] w-96 h-96 rounded-full bg-white opacity-20 blur-3xl"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[30rem] h-[30rem] rounded-full bg-cyan-300 opacity-20 blur-3xl"></div>
      </div>

      <motion.div 
        layout
        className="relative z-10 w-full max-w-[400px] bg-white rounded-[2rem] shadow-2xl overflow-hidden"
      >
        <AnimatePresence mode="wait">
          {isLogin ? (
            <motion.div
              key="login"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex flex-col h-full"
            >
              <div className="bg-primary px-8 pt-12 pb-10 text-white text-center rounded-b-[2.5rem] shadow-sm">
                <h1 className="text-4xl font-extrabold tracking-tight mb-2">TaskLink</h1>
                <p className="text-blue-100 font-medium opacity-90">Login to access your services</p>
              </div>
              
              <div className="p-8 pt-10">
                <form onSubmit={handleAuth} className="space-y-5">
                  <div className="relative">
                    <Mail className="absolute right-3 top-3.5 h-5 w-5 text-blue-500/70" />
                    <Input required placeholder="Email" type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="h-12 border-slate-200 bg-slate-50/50 pr-10 text-base" />
                  </div>
                  <div className="relative">
                    <Lock className="absolute right-3 top-3.5 h-5 w-5 text-blue-500/70" />
                    <Input required placeholder="Password" type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="h-12 border-slate-200 bg-slate-50/50 pr-10 text-base" />
                  </div>
                  <div className="relative">
                    <User className="absolute right-3 top-3.5 h-5 w-5 text-slate-400 pointer-events-none" />
                    <select value={role} onChange={e => setRole(e.target.value)} className="h-12 w-full appearance-none border border-slate-200 rounded-md bg-slate-50/50 px-3 text-base font-medium text-slate-700 outline-none">
                      <option value="Customer">Customer</option>
                      <option value="Provider">Provider</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </div>

                  <Button type="submit" className="w-full h-12 bg-primary hover:bg-primary/90 text-white rounded-xl text-lg font-bold shadow-md shadow-primary/25 mt-2 transition-all">
                    Login
                  </Button>
                </form>

                <div className="mt-8 text-center text-sm font-medium text-slate-500">
                  Don't have an account? <button type="button" onClick={() => setIsLogin(false)} className="text-primary hover:underline font-bold">Sign up</button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="register"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col h-full bg-white relative"
            >
              {/* Decorative circle matching screenshot */}
              <div className="absolute right-[-4rem] top-1/3 w-40 h-40 bg-pink-100/50 rounded-full blur-xl pointer-events-none z-0"></div>

              <div className="p-8 pb-4 border-b border-primary/5 shadow-sm text-center relative z-10 bg-white">
                <h2 className="text-2xl font-bold text-slate-800">Create Account</h2>
                <p className="text-sm text-slate-500 font-medium">Join TaskLink today</p>
              </div>

              <div className="p-8 pt-6 relative z-10">
                <form onSubmit={handleAuth} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-sm font-bold text-slate-700">Name</label>
                    <div className="relative">
                      <User className="absolute right-3 top-3 h-5 w-5 text-blue-500/70" />
                      <Input required placeholder="Full Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="h-11 border-slate-200 bg-slate-50/50 pr-10" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-bold text-slate-700">Email</label>
                    <div className="relative">
                      <Mail className="absolute right-3 top-3 h-5 w-5 text-blue-500/70" />
                      <Input required placeholder="Email" type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="h-11 border-slate-200 bg-slate-50/50 pr-10" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-bold text-slate-700">Password</label>
                    <div className="relative">
                      <Lock className="absolute right-3 top-3 h-5 w-5 text-blue-500/70" />
                      <Input required placeholder="Password" type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="h-11 border-slate-200 bg-slate-50/50 pr-10" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-bold text-slate-700">Confirm Password</label>
                    <div className="relative">
                      <Lock className="absolute right-3 top-3 h-5 w-5 text-blue-500/70" />
                      <Input required placeholder="Confirm Password" type="password" value={formData.confirmPassword} onChange={e => setFormData({...formData, confirmPassword: e.target.value})} className="h-11 border-slate-200 bg-slate-50/50 pr-10" />
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-sm font-bold text-slate-700">Profile Picture</label>
                    <div 
                      className="relative flex items-center border border-slate-200 rounded-md bg-slate-50/50 h-11 px-3 cursor-pointer hover:border-blue-300 transition-colors"
                      onClick={() => document.getElementById('profile-pic-input').click()}
                    >
                       <input 
                         id="profile-pic-input"
                         type="file" 
                         accept="image/*" 
                         className="hidden" 
                         onChange={(e) => setFormData({...formData, profilePic: e.target.files[0]?.name || ''})}
                       />
                       <span className="bg-slate-200/50 text-slate-600 text-xs py-1 px-3 rounded-md border border-slate-200 font-medium shadow-sm hover:bg-slate-200 cursor-pointer mr-3">Choose File</span>
                       <span className={`text-sm ${formData.profilePic ? 'text-slate-700 font-medium' : 'text-slate-400'}`}>
                         {formData.profilePic || 'no file selected'}
                       </span>
                       <Image className="absolute right-3 top-3 h-5 w-5 text-blue-500/70" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm font-bold text-slate-700">Select Role</label>
                    <div className="relative">
                      <KeyRound className="absolute right-3 top-3 h-5 w-5 text-blue-500/70 pointer-events-none" />
                      <select value={role} onChange={e => setRole(e.target.value)} className="h-11 w-full appearance-none border border-slate-200 rounded-md bg-slate-50/50 px-3 text-sm font-medium text-slate-700 outline-none">
                        <option value="Customer">Customer</option>
                        <option value="Provider">Provider</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-2 pb-2">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input type="checkbox" className="mt-1 w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary" />
                      <div className="text-sm">
                        <p className="font-bold text-slate-800">Encrypt my personal data</p>
                        <p className="text-slate-500 font-medium">(name, phone will be encrypted)</p>
                      </div>
                    </label>
                  </div>

                  <Button type="submit" className="w-full h-12 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-lg font-bold shadow-md shadow-blue-500/25 transition-all">
                    Create Account
                  </Button>
                </form>

                <div className="mt-6 text-center text-sm font-medium text-slate-500 pb-2">
                  Already have an account? <button type="button" onClick={() => setIsLogin(true)} className="text-primary hover:underline font-bold">Log in tightly</button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
