import React, { useState } from 'react';
import { useRequests, useCustomers, useServices, useProviders } from '@/api/queries';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Search, Navigation2, CheckCircle, Package, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const STEPS = {
  pending: 1,
  accepted: 2,
  in_progress: 3,
  completed: 4,
  cancelled: 0
};

export default function OrderTracking() {
  const [searchTerm, setSearchTerm] = useState('');
  const [trackedId, setTrackedId] = useState(null);
  
  const { data: requests = [] } = useRequests();
  const { data: customers = [] } = useCustomers();
  const { data: services = [] } = useServices();
  const { data: providers = [] } = useProviders();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      // Find matching customer first if they entered email
      const cust = customers.find(c => c.email.toLowerCase() === searchTerm.toLowerCase());
      const match = requests.find(r => r.request_id === searchTerm || (cust && r.customer_id === cust.customer_id));
      
      if (match) {
        setTrackedId(match.request_id);
      } else {
        alert("No active order found for that Email or Request ID.");
      }
    }
  };

  const trackedReq = requests.find(r => r.request_id === trackedId);
  const currentStep = trackedReq ? STEPS[trackedReq.status] : 0;
  
  const trackedSvc = trackedReq ? services.find(s => s.service_id === trackedReq.service_id) : null;
  const trackedProv = trackedSvc ? providers.find(p => p.provider_id === trackedSvc.provider_id) : null;

  // Mock map positions for animation based on status
  const getMapPosition = () => {
    if (!trackedReq) return { x: '50%', y: '50%' };
    switch (trackedReq.status) {
      case 'pending': return { x: '20%', y: '80%' }; // Provider location
      case 'accepted': return { x: '40%', y: '60%' }; // Moving
      case 'in_progress': return { x: '60%', y: '40%' }; // Almost there
      case 'completed': return { x: '80%', y: '20%' }; // Arrived
      default: return { x: '50%', y: '50%' };
    }
  };

  return (
    <div className="container py-12 max-w-4xl">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Track Your Service</h1>
        <p className="text-muted-foreground">Enter your Request ID or Email to see live tracking details.</p>
      </div>

      <Card className="mb-12 rounded-2xl shadow-sm border-slate-200">
        <CardContent className="p-6">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
            <Input 
              placeholder="e.g. req123456789 or john@gmail.com" 
              className="flex-1 h-12 text-lg rounded-xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Button type="submit" size="lg" className="rounded-xl px-8 bg-slate-900 border-none h-12 gap-2 text-white">
               <Search className="w-5 h-5" /> Track Now
            </Button>
          </form>
        </CardContent>
      </Card>

      <AnimatePresence mode="wait">
        {trackedReq && trackedSvc && (
          <motion.div 
            key={trackedReq.request_id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid gap-8"
          >
            {/* Progress Bar */}
            <div className="relative pt-8 pb-4">
              <div className="absolute top-12 left-0 w-full h-1 bg-slate-100 rounded-full"></div>
              <motion.div 
                className="absolute top-12 left-0 h-1 bg-yellow-400 rounded-full transition-all duration-1000 ease-in-out"
                style={{ width: `${(Math.max(1, currentStep) - 1) * 33.33}%` }}
              ></motion.div>
              
              <div className="relative z-10 flex justify-between">
                {[
                  { step: 1, label: "Request Sent", icon: <Package className="w-5 h-5" /> },
                  { step: 2, label: "Provider Accepted", icon: <CheckCircle className="w-5 h-5" /> },
                  { step: 3, label: "On The Way", icon: <Navigation2 className="w-5 h-5" /> },
                  { step: 4, label: "Completed", icon: <MapPin className="w-5 h-5" /> }
                ].map(s => (
                  <div key={s.step} className="flex flex-col items-center gap-2">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors duration-500 bg-white shadow-sm
                      ${currentStep >= s.step ? 'border-yellow-400 text-yellow-600' : 'border-slate-200 text-slate-400'}`}>
                      {s.icon}
                    </div>
                    <span className={`text-xs font-semibold md:text-sm ${currentStep >= s.step ? 'text-slate-800' : 'text-slate-400'}`}>{s.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Map Area */}
            <Card className="overflow-hidden border-2 rounded-3xl shadow-lg border-slate-100 relative">
              <div className="relative w-full h-[400px] bg-slate-50 outline-none overflow-hidden">
                {/* SVG Map representing Oman roughly */}
                <svg className="absolute w-[800px] h-[800px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                  <path fill="#475569" d="M30,80 Q40,90 60,85 T80,50 Q85,30 70,20 T40,10 Q20,30 30,80 Z" />
                  <path stroke="#475569" strokeWidth="0.5" fill="none" d="M35,75 Q45,60 55,55 T75,45" />
                  <path stroke="#475569" strokeWidth="0.5" fill="none" d="M45,25 Q50,40 55,55" />
                </svg>

                {/* Animated Pin */}
                {trackedReq.status !== 'cancelled' ? (
                  <motion.div 
                    className="absolute z-10 flex flex-col items-center"
                    animate={getMapPosition()}
                    transition={{ type: "spring", damping: 15, stiffness: 50, duration: 2 }}
                    style={{ translateX: '-50%', translateY: '-100%' }}
                  >
                    <div className="bg-slate-900 text-white p-2.5 rounded-xl shadow-xl mb-1.5 whitespace-nowrap text-xs font-bold text-center">
                      <div className="text-[10px] text-yellow-400 font-bold mb-0.5">{trackedSvc.service_name}</div>
                      {trackedProv?.name || 'Locating Provider...'}
                    </div>
                    <div className="relative">
                      <div className="absolute inset-0 bg-yellow-400 rounded-full blur-md animate-pulse"></div>
                      <MapPin className="w-10 h-10 text-slate-900 fill-yellow-400 relative z-10 drop-shadow-lg" />
                    </div>
                  </motion.div>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-md z-20">
                     <div className="text-center bg-white p-8 rounded-3xl shadow-xl border border-red-100">
                       <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                       <h3 className="text-2xl font-bold text-slate-800">Request Cancelled</h3>
                       <p className="text-slate-500 mt-2">This request cannot be completed.</p>
                     </div>
                  </div>
                )}
                
                {/* Completed overlay */}
                {trackedReq.status === 'completed' && (
                  <motion.div 
                    initial={{opacity: 0}} animate={{opacity: 1}}
                    className="absolute inset-0 flex items-center justify-center bg-green-500/20 backdrop-blur-sm z-20"
                  >
                    <div className="bg-white p-8 rounded-3xl text-center shadow-2xl flex flex-col items-center border border-green-100">
                       <CheckCircle className="w-16 h-16 text-green-500 mb-4" />
                       <h3 className="text-2xl font-bold text-slate-800">Service Completed!</h3>
                       <p className="text-slate-600 font-medium mt-1">Thank you for traveling with TaskLink.</p>
                    </div>
                  </motion.div>
                )}
              </div>
              
              <CardContent className="p-6 bg-white border-t border-slate-100 relative z-30 shadow-[0_-10px_40px_-5px_rgba(0,0,0,0.05)]">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="text-center md:text-left">
                    <p className="text-xs font-bold tracking-wider text-slate-400 uppercase mb-1">Service Assigned to</p>
                    <h3 className="font-extrabold text-slate-800 text-xl">{trackedProv?.name || 'Awaiting Assignment'}</h3>
                    <p className="text-primary font-medium text-sm mt-0.5">{trackedSvc.service_name}</p>
                  </div>
                  <div className="text-center md:text-right">
                    <p className="text-xs font-bold tracking-wider text-slate-400 uppercase mb-1">Final Invoice Total</p>
                    <p className="font-black text-slate-800 text-3xl">{trackedSvc.price} <span className="text-base font-semibold text-slate-500">OMR</span></p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
