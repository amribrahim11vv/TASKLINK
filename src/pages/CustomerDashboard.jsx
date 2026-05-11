import React, { useState } from 'react';
import { useCustomerRequests, useCreateRequest, useAddRating, useServices, useProviders, useCreateNotification } from '@/api/queries';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Star, Clock, Car, Coffee, Zap, Target } from 'lucide-react';
import { toast } from 'sonner';
import { AnimatePresence, motion } from 'framer-motion';
import MapDisplay from '../components/MapDisplay';

import truckImg from '../../photos/WhatsApp Image 2026-03-30 at 8.06.10 PM (1).jpeg';
import mechanicImg from '../../photos/WhatsApp Image 2026-03-30 at 8.06.10 PM (2).jpeg';
import electricianImg from '../../photos/WhatsApp Image 2026-03-30 at 8.06.10 PM.jpeg';

export default function CustomerDashboard() {
  const session = JSON.parse(localStorage.getItem('tasklink_session') || '{}');
  const activeCustId = session.id;

  const [activeCategory, setActiveCategory] = useState('food_truck');
  const [isRatingOpen, setIsRatingOpen] = useState(null);
  const [ratingData, setRatingData] = useState({ rating: 5, comment: '' });
  const [isBookingLocally, setIsBookingLocally] = useState(''); // track booking ID

  const { data: requests = [], isLoading: reqLoading } = useCustomerRequests(activeCustId);
  const { data: services = [] } = useServices();
  const { data: providers = [] } = useProviders();
  const createRequest = useCreateRequest();
  const addRating = useAddRating();
  const createNotification = useCreateNotification();

  const handleBookProvider = (providerId) => {
    // Find the first service offered by this provider
    const service = services.find(s => s.provider_id === providerId);
    if (!service) {
      return toast.error("This provider hasn't listed any services yet.");
    }
    
    setIsBookingLocally(providerId);
    const providerName = providers.find(p=>p.provider_id===providerId)?.name;
    createRequest.mutate({ customer_id: activeCustId, service_id: service.service_id }, {
      onSuccess: () => {
        toast.success(`Booking sent to ${providerName}!`);
        setIsBookingLocally('');
        // Send notification to provider
        createNotification.mutate({
          user_id: providerId,
          user_role: 'provider',
          title: '🔔 New Service Request!',
          message: `${session.name || 'A customer'} has booked your service: ${service.service_name}`,
          type: 'request'
        });
        // Send notification to customer (self - confirmation)
        createNotification.mutate({
          user_id: activeCustId,
          user_role: 'customer',
          title: '✅ Booking Confirmed',
          message: `Your request to ${providerName} for ${service.service_name} has been sent successfully.`,
          type: 'success'
        });
      },
      onError: () => setIsBookingLocally('')
    });
  };

  const handleSubmitRating = (e) => {
    e.preventDefault();
    addRating.mutate({ request_id: isRatingOpen.request_id, rating_value: ratingData.rating, comment: ratingData.comment }, {
      onSuccess: () => {
        toast.success("Thank you for your rating!");
        setIsRatingOpen(null);
      }
    });
  };

  const getEnrichedRequest = (req) => {
    const service = services.find(s => s.service_id === req.service_id);
    const provider = service ? providers.find(p => p.provider_id === service.provider_id) : null;
    return { ...req, service, provider };
  };

  // Filter approved providers for the active category
  const availableProviders = providers.filter(p => p.approved && p.service_type === activeCategory);
  
  // Category Metadata config
  const catConfig = {
    food_truck: { icon: <Coffee className="w-5 h-5 text-white"/>, label: 'Food Trucks', subtitle: 'Explore culinary gems without leaving the map', gradient: 'from-[#ff9a44] to-[#f45c43]', color: 'text-orange-500', img: truckImg },
    car_mechanic: { icon: <Car className="w-5 h-5 text-white"/>, label: 'Mechanics', subtitle: 'Find top-rated emergency mechanic services', gradient: 'from-[#2193b0] to-[#6dd5ed]', color: 'text-cyan-600', img: mechanicImg },
    car_electrician: { icon: <Zap className="w-5 h-5 text-white"/>, label: 'Electricians', subtitle: 'Professional electrical troubleshooting', gradient: 'from-[#f12711] to-[#f5af19]', color: 'text-amber-500', img: electricianImg },
  };

  return (
    <div className="w-full bg-[#fdfaf6] min-h-screen">
      {/* Dynamic Colored Header Block */}
      <div className={`w-full pt-16 pb-32 px-6 shadow-sm bg-gradient-to-br ${catConfig[activeCategory].gradient} text-white flex flex-col items-center justify-center text-center transition-colors duration-500`}>
         <div className="flex gap-4 mb-8 bg-white/20 backdrop-blur-md p-1.5 rounded-full shadow-inner border border-white/30">
           {Object.keys(catConfig).map(k => (
             <Button 
               key={k} 
               variant="ghost" 
               onClick={() => setActiveCategory(k)} 
               className={`rounded-full px-6 py-2 h-auto text-sm font-bold tracking-wide transition-all ${activeCategory === k ? 'bg-white text-slate-900 shadow-md' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}
             >
               {catConfig[k].icon}
               <span className="ml-2 hidden sm:inline">{catConfig[k].label}</span>
             </Button>
           ))}
         </div>

         <div className="flex items-center gap-3 justify-center mb-2">
            <span className="text-3xl">🍔</span>
            <h1 className="text-4xl md:text-5xl font-black drop-shadow-md tracking-tight">Discover Nearby {catConfig[activeCategory].label}</h1>
         </div>
         <p className="text-white/90 font-medium mb-8 max-w-md mx-auto">{catConfig[activeCategory].subtitle}</p>
         
         <Button className="bg-white/20 hover:bg-white/30 text-white border border-white/40 shadow-sm rounded-full px-6 font-bold gap-2 backdrop-blur-sm">
           <Target className="w-4 h-4" /> Track my location
         </Button>
      </div>

      <div className="container max-w-5xl mx-auto px-4 -mt-20 z-20 relative pb-24">
        
        {/* The Map Card */}
        <div className="bg-white rounded-3xl p-3 md:p-5 shadow-2xl shadow-slate-900/10 mb-12 border border-slate-100/50">
          <div className="bg-slate-50 rounded-xl p-3 mb-4 flex items-center justify-center gap-2 border border-slate-100">
             <MapPin className="text-red-500 w-4 h-4" />
             <span className="font-bold text-slate-700 text-sm">Your Location & Nearby {catConfig[activeCategory].label}</span>
          </div>
          {/* Interactive Map View */}
          <MapDisplay providers={availableProviders} />
        </div>

        {/* Vertical Available Providers Cards */}
        <div className="mb-6 flex items-center justify-between">
           <h3 className="text-xl font-bold text-slate-800">Available {catConfig[activeCategory].label}</h3>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {availableProviders.map(p => {
             const service = services.find(s => s.provider_id === p.provider_id) || { price: '0', service_name: 'Standard' };
             return (
               <div key={p.provider_id} className="bg-white rounded-[2rem] shadow-sm hover:shadow-xl border border-slate-100 overflow-hidden transition-all duration-300 flex flex-col group">
                 {/* Image */}
                 <div className="h-48 w-full bg-slate-100 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent z-10 transition-opacity group-hover:opacity-80"></div>
                    <img src={catConfig[activeCategory].img} alt={p.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    
                    {/* Floating Icon */}
                    <div className={`absolute bottom-4 right-4 z-20 p-2 rounded-xl backdrop-blur-md shadow-sm border border-white/20
                      ${activeCategory === 'food_truck' ? 'bg-orange-500/80' : ''}
                      ${activeCategory === 'car_mechanic' ? 'bg-blue-500/80' : ''}
                      ${activeCategory === 'car_electrician' ? 'bg-purple-500/80' : ''}
                    `}>
                        {catConfig[activeCategory].icon}
                    </div>

                    <div className="absolute bottom-4 left-4 z-20 flex gap-2">
                       <Badge className="bg-white/95 text-slate-900 border-none font-bold shadow-sm">
                         ★ {p.rating}
                       </Badge>
                       <Badge className="bg-white/20 text-white backdrop-blur border border-white/30 font-bold shadow-sm">
                         {(Math.random() * 8 + 1).toFixed(1)} km
                       </Badge>
                    </div>
                 </div>
                 
                 <div className="p-6 flex-1 flex flex-col">
                   <h4 className="font-black text-lg text-slate-800 mb-1">{p.name}</h4>
                   <p className="text-xs text-slate-500 font-medium line-clamp-2 mb-4">Located in {p.location}. Open bounds during operating hours. Specialized in {service.service_name}.</p>
                   
                   <div className="mt-auto space-y-3">
                     <div className="flex justify-between items-center text-sm">
                       <span className="font-bold text-slate-500">Service</span>
                       <span className="font-bold text-slate-800">{service.service_name}</span>
                     </div>
                     <div className="flex justify-between items-center text-sm border-t border-dashed border-slate-200 pt-3">
                       <span className="font-bold text-slate-500">Price</span>
                       <span className={`font-black text-lg ${catConfig[activeCategory].color}`}>{service.price} OMR</span>
                     </div>
                     
                     <Button 
                       disabled={isBookingLocally === p.provider_id || createRequest.isPending}
                       onClick={() => handleBookProvider(p.provider_id)}
                       className={`w-full h-12 rounded-xl font-bold shadow-md transition-all mt-4
                         ${activeCategory === 'food_truck' ? 'bg-[#f45c43] hover:bg-[#d94a33] text-white shadow-[#f45c43]/20' : ''}
                         ${activeCategory === 'car_mechanic' ? 'bg-[#2193b0] hover:bg-[#1a768d] text-white shadow-[#2193b0]/20' : ''}
                         ${activeCategory === 'car_electrician' ? 'bg-[#f5af19] hover:bg-[#d99812] text-white shadow-[#f5af19]/20' : ''}
                       `}
                     >
                       {isBookingLocally === p.provider_id ? 'Booking...' : 'Book Now'}
                     </Button>
                   </div>
                 </div>
               </div>
             )
          })}
          {availableProviders.length === 0 && (
             <div className="col-span-full py-12 text-center text-slate-400 font-bold">
               No providers found for this category nearby.
             </div>
          )}
        </div>

        {/* Requests Tracker History (Optional keeping it for UX) */}
        <div className="mb-4 mt-8 flex items-center justify-between border-t border-slate-200 pt-8">
           <h3 className="text-xl font-bold text-slate-800">My Recent Tracked Orders</h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {requests.slice().reverse().map(reqRaw => {
            const req = getEnrichedRequest(reqRaw);
            return (
              <div key={req.request_id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-700">{req.provider?.name || 'Unknown'}</h4>
                  <p className="text-xs text-slate-500">{new Date(req.request_time).toLocaleDateString()}</p>
                </div>
                <div className="text-right flex flex-col items-end gap-2">
                  <Badge variant="outline" className={`border-none ${req.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                    {req.status}
                  </Badge>
                  {req.status === 'completed' && (
                    <Button size="sm" onClick={() => setIsRatingOpen(req)} className="h-7 text-[10px] px-3 bg-slate-800 hover:bg-slate-900 text-white rounded-full">Rate</Button>
                  )}
                </div>
              </div>
            )
          })}
          {requests.length === 0 && <div className="text-sm text-slate-400 col-span-full">No recent orders.</div>}
        </div>
      </div>

      {/* Rating Modal */}
      <AnimatePresence>
        {isRatingOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8 text-center relative overflow-hidden"
            >
              <h2 className="text-2xl font-bold text-slate-800 mb-2">Rate {isRatingOpen.provider?.name}</h2>
              <form onSubmit={handleSubmitRating} className="space-y-6 mt-6">
                <div className="flex justify-center gap-3">
                  {[1,2,3,4,5].map(star => (
                    <motion.div whileTap={{ scale: 0.8 }} key={star}>
                      <Star className={`w-10 h-10 cursor-pointer transition-colors ${ratingData.rating >= star ? 'text-yellow-400 fill-yellow-400 drop-shadow-sm' : 'text-slate-200 hover:text-yellow-100'}`} onClick={() => setRatingData({...ratingData, rating: star})} />
                    </motion.div>
                  ))}
                </div>
                <div className="flex gap-3 pt-4 border-t border-slate-100 mt-6 pt-6">
                  <Button type="button" variant="ghost" className="flex-1 rounded-xl bg-slate-100 text-slate-600 font-bold hover:bg-slate-200" onClick={() => setIsRatingOpen(null)}>Skip</Button>
                  <Button type="submit" className="flex-1 rounded-xl bg-slate-900 hover:bg-black text-white shadow-md font-bold">Submit</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
