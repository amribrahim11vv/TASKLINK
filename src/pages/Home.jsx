import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

import truckImg from '../../photos/WhatsApp Image 2026-03-30 at 8.06.10 PM (1).jpeg';
import mechanicImg from '../../photos/WhatsApp Image 2026-03-30 at 8.06.10 PM (2).jpeg';
import electricianImg from '../../photos/WhatsApp Image 2026-03-30 at 8.06.10 PM.jpeg';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, MapPin, Gauge, ShieldCheck, HeartPulse, Wrench, Truck } from 'lucide-react';

export default function Home() {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-r from-primary/90 to-blue-800 text-primary-foreground py-24 md:py-32 animate-gradient-x">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        {/* Floating elements mock */}
        <div className="absolute top-10 left-10 w-24 h-24 bg-white/10 rounded-full blur-2xl animate-float"></div>
        <div className="absolute bottom-10 right-20 w-32 h-32 bg-white/10 rounded-full blur-2xl animate-float" style={{ animationDelay: '1.5s' }}></div>
        
        <div className="container relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto space-y-6 pt-10">
          <motion.div 
            initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm font-medium mb-2 shadow-sm backdrop-blur-sm"
          >
            <Zap className="w-4 h-4 text-yellow-400 fill-current" /> 
            <span>Intelligent Service Matching Platform</span>
          </motion.div>
          
          <motion.h1 
            className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight space-y-2"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
          >
            <div>Get Any Service,</div>
            <div><span className="text-yellow-400">Anywhere</span> in Oman</div>
          </motion.h1>
          
          <motion.p 
            className="text-xl md:text-2xl opacity-90 max-w-2xl mt-6 mb-8"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            Connect instantly with food trucks, mobile mechanics, and car electricians using our smart GPS matching system.
          </motion.p>
          
          <motion.div 
            className="flex flex-col sm:flex-row gap-4 pt-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <Link to="/services">
              <Button size="lg" className="w-full sm:w-auto bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-semibold text-lg h-14 px-8 rounded-full border border-yellow-400">
                Request a Service <span className="ml-2 font-bold">&gt;</span>
              </Button>
            </Link>
            <Link to="/auth">
              <Button size="lg" variant="outline" className="w-full sm:w-auto border-[1.5px] border-white text-white hover:bg-white/10 font-medium text-lg h-14 px-8 bg-transparent rounded-full">
                Join as Provider
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-primary py-12 text-primary-foreground border-t border-primary-foreground/10">
        <div className="container">
          <motion.div 
            className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center"
            variants={containerVariants} initial="hidden" whileInView="show" viewport={{ once: true }}
          >
            {[
              { num: "500+", label: "Active Providers" },
              { num: "10K+", label: "Happy Customers" },
              { num: "4.8★", label: "Average Rating" },
              { num: "3 min", label: "Avg. Response Time" }
            ].map((stat, i) => (
              <motion.div key={i} variants={itemVariants} className="space-y-2">
                <h3 className="text-4xl font-bold">{stat.num}</h3>
                <p className="opacity-80 font-medium">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-24 bg-background">
        <div className="container">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Services</h2>
            <p className="text-muted-foreground text-lg">We bring the best professionals directly to your location. Fast, reliable, and rated by the community.</p>
          </div>
          <motion.div 
            className="grid md:grid-cols-3 gap-8"
            variants={containerVariants} initial="hidden" whileInView="show" viewport={{ once: true }}
          >
            <motion.div variants={itemVariants}>
              <Card className="h-full overflow-hidden hover:shadow-xl transition-all duration-300 border-0 shadow-md group flex flex-col">
                <div className="h-56 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-black/10 group-hover:opacity-80 transition-opacity z-10" />
                  <img src={truckImg} alt="Food Trucks" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute bottom-4 left-4 z-20 flex justify-between items-end w-[calc(100%-2rem)]">
                    <h3 className="text-2xl font-bold text-white drop-shadow-md tracking-wide">Food Trucks</h3>
                    <div className="bg-orange-500/90 backdrop-blur-sm p-2 rounded-lg shadow-sm">
                      <Truck className="w-5 h-5 text-white" />
                    </div>
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <p className="text-muted-foreground mb-6 flex-1 text-[15px] leading-relaxed">Craving something delicious? Get the nearest top-rated food trucks to roll up to your event or location.</p>
                  <Link to="/services?type=food_truck" className="mt-auto">
                    <Button variant="outline" className="w-full text-orange-600 border-orange-200 hover:bg-orange-50 hover:text-orange-700 font-semibold transition-colors h-12">Find Trucks</Button>
                  </Link>
                </div>
              </Card>
            </motion.div>
            
            <motion.div variants={itemVariants}>
              <Card className="h-full overflow-hidden hover:shadow-xl transition-all duration-300 border-0 shadow-md group flex flex-col">
                <div className="h-56 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-black/10 group-hover:opacity-80 transition-opacity z-10" />
                  <img src={mechanicImg} alt="Car Mechanic" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute bottom-4 left-4 z-20 flex justify-between items-end w-[calc(100%-2rem)]">
                    <h3 className="text-2xl font-bold text-white drop-shadow-md tracking-wide">Car Mechanic</h3>
                    <div className="bg-blue-500/90 backdrop-blur-sm p-2 rounded-lg shadow-sm">
                      <Wrench className="w-5 h-5 text-white" />
                    </div>
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <p className="text-muted-foreground mb-6 flex-1 text-[15px] leading-relaxed">Stuck on the road? Our mobile mechanics provide rapid on-site repairs, tire changes, and towing.</p>
                  <Link to="/services?type=car_mechanic" className="mt-auto">
                    <Button variant="outline" className="w-full text-blue-600 border-blue-200 hover:bg-blue-50 hover:text-blue-700 font-semibold transition-colors h-12">Find Mechanics</Button>
                  </Link>
                </div>
              </Card>
            </motion.div>
            
            <motion.div variants={itemVariants}>
              <Card className="h-full overflow-hidden hover:shadow-xl transition-all duration-300 border-0 shadow-md group flex flex-col">
                <div className="h-56 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-black/10 group-hover:opacity-80 transition-opacity z-10" />
                  <img src={electricianImg} alt="Car Electrician" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute bottom-4 left-4 z-20 flex justify-between items-end w-[calc(100%-2rem)]">
                    <h3 className="text-2xl font-bold text-white drop-shadow-md tracking-wide">Car Electrician</h3>
                    <div className="bg-purple-500/90 backdrop-blur-sm p-2 rounded-lg shadow-sm">
                      <Zap className="w-5 h-5 text-white" />
                    </div>
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <p className="text-muted-foreground mb-6 flex-1 text-[15px] leading-relaxed">Battery died? AC not working? Get a certified auto-electrician quickly dispatched to your exact GPS pin.</p>
                  <Link to="/services?type=car_electrician" className="mt-auto">
                    <Button variant="outline" className="w-full text-purple-600 border-purple-200 hover:bg-purple-50 hover:text-purple-700 font-semibold transition-colors h-12">Find Electricians</Button>
                  </Link>
                </div>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-muted/50">
        <div className="container">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold mb-3 text-slate-800">Why TaskLink?</h2>
            <p className="text-slate-500 text-lg">Smart technology for a smarter Oman</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: <MapPin className="w-8 h-8 text-primary" />, title: "Real-Time GPS", text: "Track your provider's live location on the map." },
              { icon: <Zap className="w-8 h-8 text-primary" />, title: "Fast Response", text: "Providers are alerted instantly leading to quicker service." },
              { icon: <ShieldCheck className="w-8 h-8 text-primary" />, title: "Verified Providers", text: "All our partners go through strict identity & quality checks." },
              { icon: <Gauge className="w-8 h-8 text-primary" />, title: "Smart Matching", text: "We connect you to the nearest available provider to save time." }
            ].map((feat, i) => (
              <div key={i} className="flex flex-col items-center text-center space-y-4 p-6 bg-background rounded-xl shadow-sm">
                <div className="p-3 bg-primary/10 rounded-full">{feat.icon}</div>
                <h4 className="text-xl font-semibold">{feat.title}</h4>
                <p className="text-muted-foreground">{feat.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 container">
        <div className="bg-primary rounded-3xl p-12 lg:p-16 text-center text-primary-foreground relative overflow-hidden shadow-xl animate-gradient-x bg-gradient-to-br from-blue-500 via-primary to-blue-800">
          <div className="relative z-10 max-w-2xl mx-auto text-center">
            <h2 className="text-4xl font-bold tracking-tight mb-4">Ready to get started?</h2>
            <p className="text-lg opacity-90 mb-10 max-w-lg mx-auto">Join thousands of satisfied customers in Oman</p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link to="/services">
                <Button size="lg" className="w-full sm:w-auto bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-bold text-base h-12 px-8 rounded-full border border-yellow-400 shadow-sm">
                  Get a Service Now
                </Button>
              </Link>
              <Link to="/services">
                <Button size="lg" variant="outline" className="w-full sm:w-auto border-[1.5px] border-white text-white hover:bg-white/10 font-semibold text-base h-12 px-8 bg-transparent rounded-full">
                  Browse Services
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-12 border-t border-slate-900">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 text-white">
            <Zap className="w-6 h-6 text-primary" fill="currentColor" />
            <span className="text-xl font-bold">TaskLink</span>
          </div>
          <p>© 2026 TaskLink Oman. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
