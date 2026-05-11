import React, { useState } from 'react';
import { useProviders, useCreateProvider, useProviderRequests, useUpdateRequestStatus, useUpdateProvider, useServices, useCreateService, useCustomers, useCreateNotification } from '@/api/queries';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckCircle, XCircle, Clock, Zap, Check, Plus, Edit3, Save, X, MapPin, Phone, Mail, Star, Briefcase, Bell, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { AnimatePresence, motion } from 'framer-motion';

export default function ProviderDashboard() {
  const session = JSON.parse(localStorage.getItem('tasklink_session') || '{}');
  const activeProvId = session.id;
  
  const [newServiceForm, setNewServiceForm] = useState({ service_name: '', description: '', price: '' });
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({});
  const [activeTab, setActiveTab] = useState('requests'); // 'requests' | 'services' | 'profile'

  const { data: providers = [] } = useProviders();
  const { data: services = [] } = useServices();
  const { data: customers = [] } = useCustomers();
  const { data: requests = [], isLoading: isRequestsLoading } = useProviderRequests(activeProvId);
  
  const createService = useCreateService();
  const updateStatus = useUpdateRequestStatus();
  const updateProvider = useUpdateProvider();
  const createNotification = useCreateNotification();

  const activeProvider = providers.find(p => p.provider_id === activeProvId);
  const myServices = services.filter(s => s.provider_id === activeProvId);

  // Count requests by status
  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const activeCount = requests.filter(r => r.status === 'accepted' || r.status === 'in_progress').length;
  const completedCount = requests.filter(r => r.status === 'completed').length;

  const handleAddService = (e) => {
    e.preventDefault();
    createService.mutate({
      ...newServiceForm,
      price: Number(newServiceForm.price),
      provider_id: activeProvId
    }, {
      onSuccess: () => {
        toast.success("Service added successfully!");
        setNewServiceForm({ service_name: '', description: '', price: '' });
      }
    });
  };

  const handleSaveProfile = () => {
    updateProvider.mutate({
      id: activeProvId,
      updates: profileForm
    }, {
      onSuccess: () => {
        toast.success('Profile updated successfully!');
        setIsEditingProfile(false);
        // Update session in localStorage too
        const currentSession = JSON.parse(localStorage.getItem('tasklink_session') || '{}');
        localStorage.setItem('tasklink_session', JSON.stringify({ ...currentSession, ...profileForm }));
      }
    });
  };

  const startEditProfile = () => {
    setProfileForm({
      name: activeProvider?.name || '',
      email: activeProvider?.email || '',
      phone: activeProvider?.phone || '',
      location: activeProvider?.location || '',
      service_type: activeProvider?.service_type || 'car_mechanic',
    });
    setIsEditingProfile(true);
  };

  const actionsAvailable = {
    pending: ['accepted', 'cancelled'],
    accepted: ['in_progress', 'cancelled'],
    in_progress: ['completed'],
    completed: [],
    cancelled: []
  };

  const handleAction = (reqId, action) => {
    // Find the request to get customer info
    const req = requests.find(r => r.request_id === reqId);
    const reqSvc = req ? services.find(s => s.service_id === req.service_id) : null;
    
    updateStatus.mutate({ 
      request_id: reqId, 
      status: action
    }, {
      onSuccess: () => {
        toast.success(`Request marked as ${action.replace('_', ' ')}`);
        
        // Send notification to customer about status change
        if (req?.customer_id) {
          const notifMap = {
            accepted: { title: '✅ Request Accepted!', message: `${activeProvider?.name} has accepted your request for ${reqSvc?.service_name || 'service'}.`, type: 'success' },
            in_progress: { title: '🚗 Service Started', message: `${activeProvider?.name} is now on the way for ${reqSvc?.service_name || 'your service'}.`, type: 'info' },
            completed: { title: '🎉 Service Completed!', message: `${activeProvider?.name} has completed ${reqSvc?.service_name || 'your service'}. Please rate your experience!`, type: 'success' },
            cancelled: { title: '❌ Request Declined', message: `${activeProvider?.name} has declined your request for ${reqSvc?.service_name || 'service'}. Try another provider.`, type: 'warning' },
          };
          const notif = notifMap[action];
          if (notif) {
            createNotification.mutate({
              user_id: req.customer_id,
              user_role: 'customer',
              ...notif
            });
          }
        }
      }
    });
  };

  const toggleAvailability = () => {
    if (!activeProvider?.approved) {
      toast.error('You must be approved by admin before receiving requests.');
      return;
    }
    const newStatus = activeProvider.availability === 'available' ? 'busy' : 'available';
    updateProvider.mutate({
      id: activeProvId,
      updates: { availability: newStatus }
    }, {
      onSuccess: () => toast.success(`Availability changed to ${newStatus}`)
    });
  };

  const statusColors = {
    pending: 'bg-amber-100 text-amber-700 border-amber-200',
    accepted: 'bg-blue-100 text-blue-700 border-blue-200',
    in_progress: 'bg-purple-100 text-purple-700 border-purple-200',
    completed: 'bg-green-100 text-green-700 border-green-200',
    cancelled: 'bg-red-100 text-red-700 border-red-200',
  };

  const serviceTypeLabels = {
    food_truck: '🍔 Food Truck',
    car_mechanic: '🔧 Car Mechanic',
    car_electrician: '⚡ Car Electrician',
  };

  if (!activeProvider) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-slate-400 font-medium">Loading provider profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Hero Header */}
      <div className="bg-gradient-to-br from-[#1e3a5f] via-[#2563eb] to-[#3b82f6] text-white">
        <div className="container max-w-6xl mx-auto px-4 pt-10 pb-20">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl font-black border border-white/30">
                  {activeProvider.name?.charAt(0)}
                </div>
                <div>
                  <h1 className="text-3xl font-black tracking-tight">{activeProvider.name}</h1>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className="bg-white/20 text-white border-white/30 backdrop-blur-sm font-bold">
                      {serviceTypeLabels[activeProvider.service_type] || activeProvider.service_type}
                    </Badge>
                    {activeProvider.approved ? (
                      <Badge className="bg-green-500/20 text-green-200 border-green-400/30 font-bold">✓ Approved</Badge>
                    ) : (
                      <Badge className="bg-yellow-500/30 text-yellow-200 border-yellow-400/30 animate-pulse font-bold">⏳ Pending Approval</Badge>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4 text-blue-100 text-sm mt-2">
                <span className="flex items-center gap-1"><Star className="w-4 h-4 text-yellow-300 fill-yellow-300" /> {activeProvider.rating} ({activeProvider.total_ratings} reviews)</span>
                <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {activeProvider.location}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button 
                onClick={toggleAvailability}
                className={`rounded-full px-6 h-11 font-bold shadow-lg transition-all ${
                  activeProvider.availability === 'available' 
                    ? 'bg-green-500 hover:bg-green-600 text-white shadow-green-500/30' 
                    : 'bg-slate-500 hover:bg-slate-600 text-white shadow-slate-500/30'
                }`}
              >
                <div className={`w-2.5 h-2.5 rounded-full mr-2 ${activeProvider.availability === 'available' ? 'bg-green-200 animate-pulse' : 'bg-slate-300'}`}></div>
                {activeProvider.availability === 'available' ? 'Online - Available' : 'Offline - Busy'}
              </Button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-3 gap-4 mt-8">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 text-center">
              <div className="text-3xl font-black">{pendingCount}</div>
              <div className="text-xs font-bold text-blue-200 mt-1">New Requests</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 text-center">
              <div className="text-3xl font-black">{activeCount}</div>
              <div className="text-xs font-bold text-blue-200 mt-1">In Progress</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 text-center">
              <div className="text-3xl font-black">{completedCount}</div>
              <div className="text-xs font-bold text-blue-200 mt-1">Completed</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="container max-w-6xl mx-auto px-4 -mt-6 relative z-10">
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-900/5 border border-slate-100 p-1.5 flex gap-1">
          {[
            { id: 'requests', label: 'Service Requests', icon: <Bell className="w-4 h-4" />, count: pendingCount },
            { id: 'services', label: 'My Services', icon: <Briefcase className="w-4 h-4" />, count: myServices.length },
            { id: 'profile', label: 'Edit Profile', icon: <Edit3 className="w-4 h-4" /> },
          ].map(tab => (
            <Button
              key={tab.id}
              variant="ghost"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 rounded-xl h-12 font-bold text-sm gap-2 transition-all ${
                activeTab === tab.id 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 hover:text-white' 
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
              {tab.count !== undefined && (
                <span className={`text-[10px] rounded-full px-1.5 py-0.5 font-black ${
                  activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}>{tab.count}</span>
              )}
            </Button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="container max-w-6xl mx-auto px-4 py-8">
        {!activeProvider.approved && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-2xl mb-6 flex gap-3 items-center">
            <Clock className="w-5 h-5 shrink-0" />
            <p className="font-medium text-sm">Your profile is under review. You will not receive requests until approved by admin.</p>
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* ==================== REQUESTS TAB ==================== */}
          {activeTab === 'requests' && (
            <motion.div key="requests" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <div className="grid gap-4">
                {isRequestsLoading ? (
                  <div className="space-y-4">
                    {[1,2,3].map(i => <div key={i} className="animate-pulse bg-slate-100 h-40 rounded-2xl"></div>)}
                  </div>
                ) : requests.length === 0 ? (
                  <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                    <Bell className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                    <p className="font-bold text-slate-500 text-lg">No requests yet</p>
                    <p className="text-sm text-slate-400 mt-1">
                      {activeProvider.approved ? 'Once customers book your services, they will appear here.' : 'You will see requests once approved.'}
                    </p>
                  </div>
                ) : (
                  requests.slice().reverse().map(reqRaw => {
                    const reqCust = customers.find(c => c.customer_id === reqRaw.customer_id) || {};
                    const reqSvc = services.find(s => s.service_id === reqRaw.service_id) || {};

                    return (
                      <motion.div key={reqRaw.request_id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} layout>
                        <Card className={`rounded-2xl overflow-hidden transition-all ${
                          reqRaw.status === 'pending' ? 'ring-2 ring-amber-400/50 shadow-lg shadow-amber-500/10' : 'shadow-sm hover:shadow-md'
                        }`}>
                          {/* Request Header */}
                          <div className={`px-5 py-3 flex items-center justify-between ${
                            reqRaw.status === 'pending' ? 'bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-100' : 'bg-slate-50 border-b border-slate-100'
                          }`}>
                            <div className="flex items-center gap-3">
                              <span className="font-bold text-slate-700 text-sm">#{reqRaw.request_id.replace('req', '')}</span>
                              {reqRaw.status === 'pending' && (
                                <Badge className="bg-amber-500 text-white border-none animate-pulse text-[10px] font-black">🔔 NEW REQUEST</Badge>
                              )}
                            </div>
                            <Badge className={`${statusColors[reqRaw.status]} border text-[10px] font-black uppercase tracking-wider`}>
                              {reqRaw.status.replace('_', ' ')}
                            </Badge>
                          </div>

                          <CardContent className="p-5">
                            <div className="grid sm:grid-cols-3 gap-5">
                              {/* Customer & Service Info */}
                              <div className="sm:col-span-2 space-y-4">
                                <div className="grid grid-cols-2 gap-3">
                                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                                    <p className="text-[10px] text-slate-400 uppercase font-black mb-1">Customer</p>
                                    <p className="font-bold text-slate-800 text-sm">{reqCust.name || 'Unknown'}</p>
                                    <p className="text-xs text-slate-500 mt-0.5">{reqCust.phone}</p>
                                  </div>
                                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                                    <p className="text-[10px] text-slate-400 uppercase font-black mb-1">Service</p>
                                    <p className="font-bold text-slate-800 text-sm">{reqSvc.service_name || 'N/A'}</p>
                                    <p className="font-black text-blue-600 text-sm mt-0.5">{reqSvc.price} OMR</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-slate-400">
                                  <Clock className="w-3 h-3" />
                                  <span>{new Date(reqRaw.request_time).toLocaleString()}</span>
                                  {reqCust.location && (
                                    <>
                                      <span className="text-slate-300">•</span>
                                      <MapPin className="w-3 h-3" />
                                      <span>{reqCust.location}</span>
                                    </>
                                  )}
                                </div>
                              </div>

                              {/* Action Buttons */}
                              <div className="flex flex-col justify-center gap-2 border-t sm:border-t-0 sm:border-l border-slate-100 pt-4 sm:pt-0 sm:pl-5">
                                {actionsAvailable[reqRaw.status]?.map(action => (
                                  <Button 
                                    key={action}
                                    onClick={() => handleAction(reqRaw.request_id, action)}
                                    disabled={updateStatus.isPending || (!activeProvider?.approved && action === 'accepted')}
                                    className={`w-full h-10 rounded-xl text-xs font-bold gap-2 transition-all ${
                                      action === 'accepted' ? 'bg-green-600 hover:bg-green-700 text-white shadow-md shadow-green-600/20' : ''
                                    }${action === 'in_progress' ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/20' : ''
                                    }${action === 'completed' ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-md shadow-purple-600/20' : ''
                                    }${action === 'cancelled' ? 'bg-red-50 hover:bg-red-100 text-red-600 border border-red-200' : ''
                                    }`}
                                  >
                                    {action === 'accepted' && <><CheckCircle className="w-4 h-4" /> Accept Job</>}
                                    {action === 'in_progress' && <><ArrowRight className="w-4 h-4" /> Start Service</>}
                                    {action === 'completed' && <><Check className="w-4 h-4" /> Mark Complete</>}
                                    {action === 'cancelled' && <><XCircle className="w-4 h-4" /> Decline</>}
                                  </Button>
                                ))}
                                {actionsAvailable[reqRaw.status]?.length === 0 && (
                                  <p className="text-xs text-center text-slate-400 font-medium py-2">
                                    {reqRaw.status === 'completed' ? '✅ Completed' : '❌ Cancelled'}
                                  </p>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </motion.div>
          )}

          {/* ==================== SERVICES TAB ==================== */}
          {activeTab === 'services' && (
            <motion.div key="services" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <div className="grid lg:grid-cols-3 gap-6">
                {/* Add New Service Form */}
                <Card className="rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/50 lg:col-span-1">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base text-blue-800 flex items-center gap-2">
                      <Plus className="w-5 h-5" /> Add New Service
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleAddService} className="space-y-4">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-slate-600">Service Name</Label>
                        <Input 
                          required 
                          value={newServiceForm.service_name} 
                          placeholder="e.g. Basic Oil Change" 
                          onChange={e => setNewServiceForm({...newServiceForm, service_name: e.target.value})} 
                          className="h-10 text-sm bg-white border-slate-200 rounded-xl"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-slate-600">Price (OMR)</Label>
                        <Input 
                          required 
                          value={newServiceForm.price} 
                          type="number" 
                          placeholder="15" 
                          onChange={e => setNewServiceForm({...newServiceForm, price: e.target.value})} 
                          className="h-10 text-sm bg-white border-slate-200 rounded-xl"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-slate-600">Description</Label>
                        <textarea 
                          required 
                          value={newServiceForm.description} 
                          className="flex min-h-[80px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none" 
                          placeholder="Detailed description of the service..." 
                          onChange={e => setNewServiceForm({...newServiceForm, description: e.target.value})} 
                        />
                      </div>
                      <Button 
                        type="submit" 
                        className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold gap-2 shadow-md shadow-blue-600/20" 
                        disabled={createService.isPending}
                      >
                        <Plus className="w-4 h-4" /> {createService.isPending ? 'Adding...' : 'Add Service'}
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                {/* Existing Services List */}
                <div className="lg:col-span-2 space-y-4">
                  <h3 className="font-bold text-slate-700 text-sm uppercase tracking-wider">Your Listed Services ({myServices.length})</h3>
                  {myServices.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-slate-200">
                      <Briefcase className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                      <p className="font.bold text-slate-500">No services added yet</p>
                      <p className="text-sm text-slate-400 mt-1">Add your first service using the form on the left.</p>
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-4">
                      {myServices.map(svc => (
                        <Card key={svc.service_id} className="rounded-2xl shadow-sm hover:shadow-lg transition-all border border-slate-100 group">
                          <CardContent className="p-5">
                            <div className="flex justify-between items-start mb-3">
                              <h4 className="font-bold text-slate-800">{svc.service_name}</h4>
                              <span className="text-lg font-black text-blue-600">{svc.price} OMR</span>
                            </div>
                            <p className="text-xs text-slate-500 line-clamp-2 mb-4">{svc.description}</p>
                            <div className="flex items-center justify-between">
                              <Badge className="bg-green-100 text-green-700 border-green-200 font-bold text-[10px]">Active</Badge>
                              <span className="text-[10px] text-slate-400">ID: {svc.service_id}</span>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* ==================== PROFILE TAB ==================== */}
          {activeTab === 'profile' && (
            <motion.div key="profile" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <Card className="rounded-3xl shadow-sm max-w-2xl mx-auto">
                <CardHeader className="border-b border-slate-100 bg-slate-50 rounded-t-3xl">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl flex items-center gap-2">
                      <Edit3 className="w-5 h-5 text-blue-600" /> Edit Profile
                    </CardTitle>
                    {!isEditingProfile ? (
                      <Button variant="outline" onClick={startEditProfile} className="rounded-xl gap-2 font-bold border-blue-200 text-blue-600 hover:bg-blue-50">
                        <Edit3 className="w-4 h-4" /> Edit
                      </Button>
                    ) : (
                      <div className="flex gap-2">
                        <Button variant="ghost" onClick={() => setIsEditingProfile(false)} className="rounded-xl text-slate-500 gap-1">
                          <X className="w-4 h-4" /> Cancel
                        </Button>
                        <Button onClick={handleSaveProfile} className="rounded-xl bg-green-600 hover:bg-green-700 text-white gap-1 font-bold shadow-md shadow-green-600/20">
                          <Save className="w-4 h-4" /> Save Changes
                        </Button>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                  {/* Avatar */}
                  <div className="flex items-center gap-5 pb-6 border-b border-slate-100">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-3xl font-black shadow-lg shadow-blue-500/20">
                      {activeProvider.name?.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-800">{activeProvider.name}</h3>
                      <p className="text-sm text-slate-500">{activeProvider.email}</p>
                      <div className="flex gap-2 mt-2">
                        <Badge className={`font-bold text-[10px] ${activeProvider.approved ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                          {activeProvider.approved ? '✓ Verified Provider' : '⏳ Pending Verification'}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Profile Fields */}
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5"><Edit3 className="w-3 h-3" /> Full Name</Label>
                      {isEditingProfile ? (
                        <Input value={profileForm.name} onChange={e => setProfileForm({...profileForm, name: e.target.value})} className="h-11 rounded-xl" />
                      ) : (
                        <p className="font-semibold text-slate-800 h-11 flex items-center px-3 bg-slate-50 rounded-xl">{activeProvider.name}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5"><Mail className="w-3 h-3" /> Email</Label>
                      {isEditingProfile ? (
                        <Input value={profileForm.email} onChange={e => setProfileForm({...profileForm, email: e.target.value})} className="h-11 rounded-xl" />
                      ) : (
                        <p className="font-semibold text-slate-800 h-11 flex items-center px-3 bg-slate-50 rounded-xl">{activeProvider.email}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5"><Phone className="w-3 h-3" /> Phone Number</Label>
                      {isEditingProfile ? (
                        <Input value={profileForm.phone} onChange={e => setProfileForm({...profileForm, phone: e.target.value})} className="h-11 rounded-xl" />
                      ) : (
                        <p className="font-semibold text-slate-800 h-11 flex items-center px-3 bg-slate-50 rounded-xl">{activeProvider.phone}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5"><MapPin className="w-3 h-3" /> Location</Label>
                      {isEditingProfile ? (
                        <Input value={profileForm.location} onChange={e => setProfileForm({...profileForm, location: e.target.value})} className="h-11 rounded-xl" />
                      ) : (
                        <p className="font-semibold text-slate-800 h-11 flex items-center px-3 bg-slate-50 rounded-xl">{activeProvider.location}</p>
                      )}
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5"><Briefcase className="w-3 h-3" /> Service Type</Label>
                      {isEditingProfile ? (
                        <select 
                          value={profileForm.service_type} 
                          onChange={e => setProfileForm({...profileForm, service_type: e.target.value})}
                          className="h-11 w-full appearance-none border border-slate-200 rounded-xl bg-white px-3 text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="food_truck">🍔 Food Truck</option>
                          <option value="car_mechanic">🔧 Car Mechanic</option>
                          <option value="car_electrician">⚡ Car Electrician</option>
                        </select>
                      ) : (
                        <p className="font-semibold text-slate-800 h-11 flex items-center px-3 bg-slate-50 rounded-xl">
                          {serviceTypeLabels[activeProvider.service_type] || activeProvider.service_type}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
