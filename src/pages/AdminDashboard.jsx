import React from 'react';
import { useProviders, useRequests, useUpdateProvider, useUpdateRequestStatus, useCustomers, useServices, useCreateNotification } from '@/api/queries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { LayoutDashboard, Users, Clock, ShieldCheck, UserX, XCircle, CheckCircle, BellRing } from 'lucide-react';
import { toast } from 'sonner';

const STATUS_COLORS = {
  pending: '#eab308',
  accepted: '#3b82f6',
  in_progress: '#f97316',
  completed: '#22c55e',
  cancelled: '#ef4444'
};
const COLORS = ['#0ea5e9', '#f59e0b', '#8b5cf6'];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = React.useState('overview');
  
  const { data: providers = [], isLoading: pLoading } = useProviders();
  const { data: requests = [], isLoading: rLoading } = useRequests();
  const { data: customers = [] } = useCustomers();
  const { data: services = [] } = useServices();
  
  const updateProvider = useUpdateProvider();
  const updateStatus = useUpdateRequestStatus();
  const createNotification = useCreateNotification();

  const handleProviderAction = (id, action) => {
    updateProvider.mutate({ id, updates: { approved: action === 'approve' } }, {
      onSuccess: () => toast.success(`Provider ${action}d`)
    });
  };

  const handleCancelRequest = (id) => {
    if (confirm("Are you sure you want to cancel this request?")) {
      updateStatus.mutate({ request_id: id, status: 'cancelled' }, {
        onSuccess: () => toast.success("Request cancelled by admin.")
      });
    }
  };

  const handleAlertProvider = (providerId, reqId) => {
    createNotification.mutate({
      user_id: providerId,
      user_role: 'provider',
      title: '⚠️ Pending Request Alert!',
      message: `Admin reminder: You have a pending request (#${reqId.replace('req', '')}) that needs your review.`,
      type: 'warning'
    }, {
      onSuccess: () => toast.success("Provider has been alerted via notification!")
    });
  };

  const isLoading = pLoading || rLoading;

  // Chart Data Processing
  const typeCounts = { food_truck: 0, car_mechanic: 0, car_electrician: 0 };
  const statusCounts = { pending: 0, accepted: 0, in_progress: 0, completed: 0, cancelled: 0 };
  
  requests.forEach(r => {
    const svc = services.find(s => s.service_id === r.service_id);
    const prov = svc ? providers.find(p => p.provider_id === svc.provider_id) : null;
    if (prov && typeCounts[prov.service_type] !== undefined) typeCounts[prov.service_type]++;
    if (statusCounts[r.status] !== undefined) statusCounts[r.status]++;
  });

  const barData = [
    { name: 'Food', count: typeCounts.food_truck },
    { name: 'Mechanic', count: typeCounts.car_mechanic },
    { name: 'Electrician', count: typeCounts.car_electrician },
  ];

  const pieData = Object.keys(statusCounts).map(k => ({
    name: k, value: statusCounts[k], color: STATUS_COLORS[k]
  })).filter(d => d.value > 0);

  if (isLoading) return <div className="container py-24 text-center">Loading Data System...</div>;

  return (
    <div className="container py-8 max-w-7xl">
      <div className="mb-8 flex items-center gap-3">
        <ShieldCheck className="w-10 h-10 text-primary" />
        <div>
           <h1 className="text-3xl font-bold tracking-tight">Admin Console</h1>
           <p className="text-muted-foreground">Manage platform operations and monitor live metrics.</p>
        </div>
      </div>

      <div className="flex gap-2 mb-8 border-b pb-2 overflow-x-auto">
        {['overview', 'providers', 'requests'].map(tab => (
          <Button 
            key={tab} 
            variant={activeTab === tab ? 'default' : 'ghost'} 
            onClick={() => setActiveTab(tab)}
            className="capitalize rounded-full px-6"
          >
            {tab === 'overview' && <LayoutDashboard className="w-4 h-4 mr-2" />}
            {tab === 'providers' && <Users className="w-4 h-4 mr-2" />}
            {tab === 'requests' && <Clock className="w-4 h-4 mr-2" />}
            {tab}
          </Button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-4 gap-4">
            <Card><CardContent className="p-6"><h3 className="text-muted-foreground font-medium mb-1">Total Users</h3><p className="text-3xl font-bold">{customers.length}</p></CardContent></Card>
            <Card><CardContent className="p-6"><h3 className="text-muted-foreground font-medium mb-1">Total Providers</h3><p className="text-3xl font-bold">{providers.length}</p></CardContent></Card>
            <Card><CardContent className="p-6"><h3 className="text-muted-foreground font-medium mb-1">Total Requests</h3><p className="text-3xl font-bold">{requests.length}</p></CardContent></Card>
            <Card className="bg-primary text-primary-foreground"><CardContent className="p-6"><h3 className="font-medium mb-1 opacity-90">Pending Approvals</h3><p className="text-3xl font-bold">{providers.filter(p=>!p.approved).length}</p></CardContent></Card>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle>Requests by Service Category</CardTitle></CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px' }} />
                    <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Request Status Distribution</CardTitle></CardHeader>
              <CardContent className="h-80 pb-10">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}>
                      {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'providers' && (
        <Card>
          <CardHeader><CardTitle>Partner Directory ({providers.length})</CardTitle></CardHeader>
          <CardContent>
            <div className="rounded-md border overflow-x-auto">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="bg-muted/50 border-b">
                  <tr>
                    <th className="p-3 font-semibold">Business Name</th>
                    <th className="p-3 font-semibold">Contact</th>
                    <th className="p-3 font-semibold">Service Type</th>
                    <th className="p-3 font-semibold">Location</th>
                    <th className="p-3 font-semibold text-center">Status</th>
                    <th className="p-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {providers.map(p => (
                    <tr key={p.provider_id} className={!p.approved ? 'bg-yellow-50/50' : 'hover:bg-muted/30'}>
                      <td className="p-3 font-medium text-slate-800">{p.name}</td>
                      <td className="p-3 font-mono text-xs">{p.email}<br/>{p.phone}</td>
                      <td className="p-3">
                         <Badge variant="outline" className="bg-white">{p.service_type.replace('_', ' ')}</Badge>
                      </td>
                      <td className="p-3">{p.location}</td>
                      <td className="p-3 text-center">
                        {p.approved ? <Badge variant="success">Approved</Badge> : <Badge variant="destructive">Pending</Badge>}
                      </td>
                      <td className="p-3 text-right">
                        {p.approved ? (
                           <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => handleProviderAction(p.provider_id, 'revoke')}>Revoke Access</Button>
                        ) : (
                           <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={() => handleProviderAction(p.provider_id, 'approve')}>Approve</Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'requests' && (
        <Card>
          <CardHeader><CardTitle>Service Requests Ledger ({requests.length})</CardTitle></CardHeader>
          <CardContent>
            <div className="rounded-md border overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted/50 border-b">
                  <tr>
                    <th className="p-3 font-semibold">Req ID</th>
                    <th className="p-3 font-semibold">Time</th>
                    <th className="p-3 font-semibold">Customer</th>
                    <th className="p-3 font-semibold">Service / Provider</th>
                    <th className="p-3 font-semibold text-center">Status</th>
                    <th className="p-3 font-semibold text-right">Admin Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {requests.slice().reverse().map(req => {
                    const cust = customers.find(c => c.customer_id === req.customer_id) || {};
                    const svc = services.find(s => s.service_id === req.service_id) || {};
                    const prov = providers.find(p => p.provider_id === svc.provider_id) || {};
                    
                    return (
                    <tr key={req.request_id} className="hover:bg-muted/20">
                      <td className="p-3 font-mono text-xs text-slate-500">#{req.request_id.replace('req', '')}</td>
                      <td className="p-3 text-xs">{new Date(req.request_time).toLocaleString()}</td>
                      <td className="p-3">
                        <div className="font-medium text-slate-800">{cust.name}</div>
                        <div className="text-xs text-muted-foreground">{cust.phone} • {cust.location}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-medium text-primary text-xs">{svc.service_name || 'N/A'}</div>
                        <div className="text-xs text-slate-500 font-bold">{prov.name || 'N/A'}</div>
                      </td>
                      <td className="p-3 text-center">
                        <Badge variant={STATUS_COLORS[req.status] ? 'default' : 'secondary'} style={{backgroundColor: STATUS_COLORS[req.status] || '#94a3b8'}} className="uppercase text-[10px] tracking-wider font-bold">
                          {req.status.replace('_', ' ')}
                        </Badge>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex justify-end gap-2 items-center">
                          {req.status === 'pending' && prov?.provider_id && (
                            <Button size="sm" variant="outline" className="text-amber-600 border-amber-300 hover:bg-amber-50 h-8 font-semibold shadow-sm" onClick={() => handleAlertProvider(prov.provider_id, req.request_id)}>
                              <BellRing className="w-3.5 h-3.5 mr-1.5"/> Alert Provider
                            </Button>
                          )}
                          {['pending', 'accepted', 'in_progress'].includes(req.status) ? (
                            <Button size="sm" variant="ghost" className="text-red-500 h-8 hover:text-red-700 hover:bg-red-50" onClick={() => handleCancelRequest(req.request_id)}>
                              <XCircle className="w-4 h-4 mr-1"/> Cancel
                            </Button>
                          ) : (
                            <span className="text-muted-foreground text-xs italic py-1 w-full text-right block">Closed</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  )})}
                </tbody>
              </table>
              {requests.length === 0 && <div className="p-8 text-center text-muted-foreground">No requests found.</div>}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
