import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Zap, Menu, X, LogOut } from 'lucide-react';
import { Button } from './ui/button';
import NotificationBell from './NotificationBell';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  
  // Read session on open/mount
  const session = JSON.parse(localStorage.getItem('tasklink_session') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('tasklink_session');
    navigate('/auth');
    window.location.reload();
  };

  const getLinks = () => {
    const baseLinks = [
      { name: 'Home', path: '/' },
      { name: 'Services', path: '/services' },
    ];
    
    if (!session) {
      return [...baseLinks, { name: 'Track Order', path: '/tracking' }];
    }
    
    if (session.role === 'customer') {
      return [...baseLinks, { name: 'Dashboard', path: '/customer' }, { name: 'Track Order', path: '/tracking' }];
    }
    if (session.role === 'provider') {
      return [{ name: 'Home', path: '/' }, { name: 'Provider Dashboard', path: '/provider' }];
    }
    if (session.role === 'admin') {
      return [{ name: 'Home', path: '/' }]; // Admin links handled on the right side
    }
    return baseLinks;
  };

  const links = getLinks();

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-screen-2xl items-center">
        <div className="flex gap-2 items-center mr-8">
          <Zap className="h-6 w-6 text-primary" fill="currentColor" />
          <Link to="/" className="font-bold text-xl text-primary tracking-tight">TaskLink</Link>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex flex-1 items-center justify-end gap-8">
          <div className="flex gap-6 text-[13px] font-semibold text-slate-600">
            {links.map((link) => (
              <Link 
                key={link.path} 
                to={link.path}
                className={`transition-colors hover:text-primary ${location.pathname === link.path ? 'text-primary font-bold' : ''}`}
              >
                {link.name}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-2">
            {session?.role === 'admin' && (
              <>
                <Link to="/users">
                  <Button variant="outline" size="sm" className="border-primary text-primary hover:bg-primary/5 rounded-lg px-5 h-8 text-[13px] font-bold">Users</Button>
                </Link>
                <Link to="/admin">
                  <Button size="sm" className="bg-primary hover:bg-primary/95 text-white rounded-lg px-5 h-8 text-[13px] font-bold shadow-sm">Admin</Button>
                </Link>
              </>
            )}
            
            {/* Notification Bell */}
            {session && <NotificationBell />}

            {session ? (
              <Button variant="ghost" size="sm" onClick={handleLogout} className="text-red-500 hover:text-red-600 hover:bg-red-50 px-3 h-8 gap-1 ml-1">
                 <LogOut className="w-4 h-4" /> <span className="text-[13px] font-bold">Logout</span>
              </Button>
            ) : (
              <Link to="/auth">
                <Button size="sm" className="bg-primary text-white rounded-lg px-5 h-8 text-[13px] font-bold">Login</Button>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Nav Toggle */}
        <div className="flex flex-1 items-center justify-end md:hidden">
          <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden border-b bg-background p-4 flex flex-col gap-4">
          {links.map((link) => (
            <Link 
              key={link.path} 
              to={link.path}
              className={`text-sm font-medium transition-colors ${location.pathname === link.path ? 'text-primary' : 'text-foreground/70'}`}
              onClick={() => setIsOpen(false)}
            >
              {link.name}
            </Link>
          ))}
          <div className="flex flex-col gap-3 mt-4 border-t pt-4">
            {session?.role === 'admin' && (
              <div className="flex gap-4">
                <Link to="/users" onClick={() => setIsOpen(false)} className="flex-1">
                  <Button variant="outline" className="w-full">Users</Button>
                </Link>
                <Link to="/admin" onClick={() => setIsOpen(false)} className="flex-1">
                  <Button className="w-full">Admin</Button>
                </Link>
              </div>
            )}
            
            {session ? (
              <Button variant="ghost" onClick={handleLogout} className="w-full text-red-500 hover:text-red-600 hover:bg-red-50 justify-center gap-2">
                 <LogOut className="w-4 h-4" /> Logout
              </Button>
            ) : (
              <Link to="/auth" onClick={() => setIsOpen(false)}>
                <Button className="w-full">Login / Register</Button>
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
