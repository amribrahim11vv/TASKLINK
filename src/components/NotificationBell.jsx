import React, { useState, useRef, useEffect } from 'react';
import { Bell, Check, CheckCheck, X, Clock, Package, Star, UserCheck, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { useNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from '@/api/queries';
import { AnimatePresence, motion } from 'framer-motion';

const typeIcons = {
  info: <Bell className="w-4 h-4 text-blue-500" />,
  success: <CheckCheck className="w-4 h-4 text-green-500" />,
  warning: <AlertCircle className="w-4 h-4 text-amber-500" />,
  request: <Package className="w-4 h-4 text-purple-500" />,
  rating: <Star className="w-4 h-4 text-yellow-500" />,
  approved: <UserCheck className="w-4 h-4 text-green-500" />,
};

const typeColors = {
  info: 'bg-blue-50 border-blue-100',
  success: 'bg-green-50 border-green-100',
  warning: 'bg-amber-50 border-amber-100',
  request: 'bg-purple-50 border-purple-100',
  rating: 'bg-yellow-50 border-yellow-100',
  approved: 'bg-green-50 border-green-100',
};

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef(null);

  const session = JSON.parse(localStorage.getItem('tasklink_session') || 'null');
  const userId = session?.id;
  const userRole = session?.role;

  const { data: notifications = [] } = useNotifications(userId, userRole);
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const unreadCount = notifications.filter(n => !n.read).length;

  // Close panel on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAllRead = () => {
    if (userId && userRole) {
      markAllRead.mutate({ userId, role: userRole });
    }
  };

  const handleMarkOne = (id) => {
    markRead.mutate(id);
  };

  const timeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  if (!session) return null;

  return (
    <div className="relative" ref={panelRef}>
      {/* Bell Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="relative h-9 w-9 p-0 rounded-full hover:bg-slate-100"
      >
        <Bell className={`w-[18px] h-[18px] transition-colors ${unreadCount > 0 ? 'text-blue-600' : 'text-slate-500'}`} />
        
        {/* Unread Badge */}
        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center px-1 shadow-sm shadow-red-500/30"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </motion.div>
          )}
        </AnimatePresence>
      </Button>

      {/* Dropdown Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -5, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -5, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-12 w-[380px] bg-white rounded-2xl shadow-2xl shadow-slate-900/15 border border-slate-200 z-[999] overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 flex items-center justify-between border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-blue-600" />
                <h3 className="font-bold text-slate-800 text-sm">Notifications</h3>
                {unreadCount > 0 && (
                  <Badge className="bg-blue-100 text-blue-700 border-none text-[10px] font-black px-1.5 py-0">{unreadCount} new</Badge>
                )}
              </div>
              {unreadCount > 0 && (
                <Button variant="ghost" size="sm" onClick={handleMarkAllRead} className="text-[11px] text-blue-600 hover:text-blue-700 font-bold h-7 px-2 rounded-lg hover:bg-blue-50">
                  <CheckCheck className="w-3.5 h-3.5 mr-1" /> Mark all read
                </Button>
              )}
            </div>

            {/* Notification List */}
            <div className="max-h-[400px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="py-16 text-center">
                  <Bell className="w-10 h-10 mx-auto text-slate-200 mb-3" />
                  <p className="font-bold text-slate-400 text-sm">No notifications yet</p>
                  <p className="text-xs text-slate-300 mt-1">You'll be notified of new activity here</p>
                </div>
              ) : (
                notifications.slice(0, 20).map(notif => (
                  <div
                    key={notif.notification_id}
                    onClick={() => !notif.read && handleMarkOne(notif.notification_id)}
                    className={`px-5 py-3.5 border-b border-slate-50 cursor-pointer transition-all hover:bg-slate-50 flex gap-3 items-start ${
                      !notif.read ? 'bg-blue-50/40' : ''
                    }`}
                  >
                    {/* Icon */}
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${typeColors[notif.type] || typeColors.info}`}>
                      {typeIcons[notif.type] || typeIcons.info}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={`text-sm leading-tight ${!notif.read ? 'font-bold text-slate-800' : 'font-medium text-slate-600'}`}>
                          {notif.title}
                        </p>
                        {!notif.read && (
                          <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-1.5"></div>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{notif.message}</p>
                      <div className="flex items-center gap-1 mt-1.5">
                        <Clock className="w-3 h-3 text-slate-300" />
                        <span className="text-[10px] text-slate-400 font-medium">{timeAgo(notif.created_at)}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/30 text-center">
                <span className="text-[11px] text-slate-400 font-medium">{notifications.length} total notification{notifications.length !== 1 ? 's' : ''}</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
