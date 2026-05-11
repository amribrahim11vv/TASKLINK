import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useProviders, useServices } from '@/api/queries';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Star, AlertCircle, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';

const TYPE_COLORS = {
  food_truck: 'bg-orange-100 text-orange-800 border-orange-200',
  car_mechanic: 'bg-blue-100 text-blue-800 border-blue-200',
  car_electrician: 'bg-purple-100 text-purple-800 border-purple-200'
};

const TYPE_LABELS = {
  food_truck: 'Food Truck',
  car_mechanic: 'Car Mechanic',
  car_electrician: 'Car Electrician'
};

export default function ServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialFilter = searchParams.get('type') || 'all';
  const [filter, setFilter] = useState(initialFilter);

  const { data: providers = [], isLoading: pLoading } = useProviders();
  const { data: services = [], isLoading: sLoading } = useServices();

  // Update URL when filter changes
  useEffect(() => {
    if (filter === 'all') {
      searchParams.delete('type');
    } else {
      searchParams.set('type', filter);
    }
    setSearchParams(searchParams, { replace: true });
  }, [filter, searchParams, setSearchParams]);

  const isLoading = pLoading || sLoading;

  // Join services with their provider data conceptually
  const getEnrichedServices = () => {
    return services.map(service => {
      const provider = providers.find(p => p.provider_id === service.provider_id);
      return { ...service, provider: provider || {} };
    }).filter(s => s.provider.approved);
  };

  const enrichedServices = getEnrichedServices();
  
  // Filter by provider's service_type
  const filteredServices = filter === 'all' 
    ? enrichedServices 
    : enrichedServices.filter(s => s.provider.service_type === filter);

  return (
    <div className="container py-12 max-w-7xl">
      <div className="mb-12">
        <h1 className="text-4xl font-bold mb-4 tracking-tight">Available Services</h1>
        <p className="text-muted-foreground text-lg max-w-2xl">Find verified mobile service providers near you. Filter by category to find exactly what you need.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-8">
        {[
          { id: 'all', label: 'All Services' },
          { id: 'food_truck', label: 'Food Trucks' },
          { id: 'car_mechanic', label: 'Car Mechanics' },
          { id: 'car_electrician', label: 'Car Electricians' }
        ].map(cat => (
          <Button 
            key={cat.id} 
            variant={filter === cat.id ? 'default' : 'outline'}
            onClick={() => setFilter(cat.id)}
            className="rounded-full"
          >
            {cat.label}
          </Button>
        ))}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="animate-pulse bg-muted h-64 rounded-xl"></div>
          ))}
        </div>
      ) : (
        <AnimatePresence mode="popLayout">
          {filteredServices.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed rounded-xl"
            >
              <AlertCircle className="w-12 h-12 text-muted-foreground mb-4" />
              <h3 className="text-xl font-bold mb-2">No services found</h3>
              <p className="text-muted-foreground">Try selecting a different category or check back later.</p>
            </motion.div>
          ) : (
            <motion.div layout className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredServices.map(service => (
                <motion.div
                  key={service.service_id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className="flex flex-col h-full hover:shadow-md transition-shadow">
                    <CardHeader className="pb-4">
                      <div className="flex justify-between items-start mb-2">
                        <Badge variant="outline" className={TYPE_COLORS[service.provider.service_type]}>
                          {TYPE_LABELS[service.provider.service_type]}
                        </Badge>
                        <Badge variant={service.provider.availability === 'available' ? 'success' : service.provider.availability === 'busy' ? 'warning' : 'secondary'}>
                          {service.provider.availability?.toUpperCase()}
                        </Badge>
                      </div>
                      <CardTitle className="text-xl">{service.service_name}</CardTitle>
                      <p className="text-sm font-medium text-muted-foreground">by {service.provider.name}</p>
                      <div className="flex items-center gap-1 text-yellow-500 font-medium text-sm mt-1">
                        <Star className="w-4 h-4 fill-current" />
                        <span>{service.provider.rating}</span>
                        <span className="text-muted-foreground ml-1">({service.provider.total_ratings} reviews)</span>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1 pb-4">
                      <p className="text-sm text-foreground line-clamp-3 mb-4">{service.description}</p>
                      <div className="flex items-start gap-2 text-sm text-muted-foreground">
                        <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                        <span className="line-clamp-2">{service.provider.location}</span>
                      </div>
                    </CardContent>
                    <CardFooter className="pt-0 flex justify-between items-center border-t border-border/50 bg-muted/20 p-4 mt-auto rounded-b-xl">
                      <div className="font-semibold text-lg">
                        {service.price} <span className="text-sm font-normal text-muted-foreground">OMR</span>
                      </div>
                      <Link to="/customer">
                        <Button size="sm" className="gap-2">
                          <ShoppingCart className="w-4 h-4" /> Request
                        </Button>
                      </Link>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Bottom CTA */}
      <div className="mt-20 bg-primary/5 rounded-2xl p-8 text-center border border-primary/10">
        <h3 className="text-2xl font-bold mb-2">Can't find what you're looking for?</h3>
        <p className="text-muted-foreground mb-6">Create a custom service request and we'll match you with the best provider.</p>
        <Link to="/auth">
          <Button size="lg">Create Custom Request</Button>
        </Link>
      </div>
    </div>
  );
}
