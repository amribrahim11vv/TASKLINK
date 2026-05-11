import React, { useState } from 'react';
import { useCustomers, useProviders, useUpdateCustomer, useDeleteCustomer, useUpdateProvider, useDeleteProvider } from '@/api/queries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Users, Search, Edit, ShieldAlert, Trash2, X, Save } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';

export default function UserManagement() {
  const { data: customers = [], isLoading: cLoading } = useCustomers();
  const { data: providers = [], isLoading: pLoading } = useProviders();
  
  const updateCustomer = useUpdateCustomer();
  const deleteCustomer = useDeleteCustomer();
  const updateProvider = useUpdateProvider();
  const deleteProvider = useDeleteProvider();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  
  // Modal State
  const [selectedUser, setSelectedUser] = useState(null);
  const [editForm, setEditForm] = useState({});

  const isLoading = cLoading || pLoading;

  // Combine customers and providers into a generic user array for display
  const combinedUsers = [
    ...customers.map(c => ({ id: c.customer_id, ...c, role: 'customer' })),
    ...providers.map(p => ({ id: p.provider_id, ...p, role: 'provider' }))
  ];
  
  const filteredUsers = combinedUsers.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || u.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const openModal = (user) => {
    setSelectedUser(user);
    setEditForm({ name: user.name, phone: user.phone, location: user.location, password: user.password });
  };

  const handleUpdate = () => {
    if (selectedUser.role === 'customer') {
      updateCustomer.mutate({ id: selectedUser.id, updates: editForm }, {
        onSuccess: () => {
          toast.success("Customer updated successfully");
          setSelectedUser(null);
        }
      });
    } else {
      updateProvider.mutate({ id: selectedUser.id, updates: editForm }, {
        onSuccess: () => {
          toast.success("Provider updated successfully");
          setSelectedUser(null);
        }
      });
    }
  };

  const handleDelete = () => {
    if (confirm(`Are you sure you want to completely delete ${selectedUser.name}? This action cannot be undone.`)) {
      if (selectedUser.role === 'customer') {
        deleteCustomer.mutate(selectedUser.id, {
          onSuccess: () => {
            toast.success("Customer deleted.");
            setSelectedUser(null);
          }
        });
      } else {
        deleteProvider.mutate(selectedUser.id, {
          onSuccess: () => {
            toast.success("Provider deleted.");
            setSelectedUser(null);
          }
        });
      }
    }
  };

  if (isLoading) return <div className="container py-24 text-center">Loading User Data...</div>;

  return (
    <div className="container py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Identity Management</h1>
        <p className="text-muted-foreground">Oversight for Customers and Service Providers.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card className="border-slate-200 shadow-sm"><CardContent className="p-4 flex flex-col items-center justify-center text-center"><Users className="w-5 h-5 text-slate-400 mb-2"/> <div className="text-3xl font-black text-slate-800">{combinedUsers.length}</div><div className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-1">Total Entities</div></CardContent></Card>
        <Card className="border-slate-200 shadow-sm"><CardContent className="p-4 flex flex-col items-center justify-center text-center"><ShieldAlert className="w-5 h-5 text-red-400 mb-2"/> <div className="text-3xl font-black text-slate-800">1</div><div className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-1">Admin</div></CardContent></Card>
        <Card className="border-slate-200 shadow-sm"><CardContent className="p-4 flex flex-col items-center justify-center text-center"><Badge variant="default" className="mb-2 bg-blue-500 hover:bg-blue-600">Provider</Badge><div className="text-3xl font-black text-slate-800">{providers.length}</div><div className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-1">Registered</div></CardContent></Card>
        <Card className="border-slate-200 shadow-sm"><CardContent className="p-4 flex flex-col items-center justify-center text-center"><Badge variant="secondary" className="mb-2 bg-purple-100 text-purple-700 hover:bg-purple-200">Customer</Badge><div className="text-3xl font-black text-slate-800">{customers.length}</div><div className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-1">Active</div></CardContent></Card>
      </div>

      <Card className="shadow-sm border-slate-200">
        <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/50 pb-4">
          <CardTitle className="text-lg">Entity Directory</CardTitle>
          <div className="flex gap-4">
            <div className="relative w-64">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input placeholder="Search name or email..." className="pl-9 h-10 bg-white border-slate-200" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            </div>
            <select className="h-10 border border-slate-200 rounded-md px-3 text-sm bg-white font-medium text-slate-700 outline-none" value={filterRole} onChange={e => setFilterRole(e.target.value)}>
              <option value="all">All Roles</option>
              <option value="provider">Providers</option>
              <option value="customer">Customers</option>
            </select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="p-4 font-semibold text-slate-600 uppercase text-xs tracking-wider">Identity</th>
                  <th className="p-4 font-semibold text-slate-600 uppercase text-xs tracking-wider">Contact</th>
                  <th className="p-4 font-semibold text-slate-600 uppercase text-xs tracking-wider">Role & Status</th>
                  <th className="p-4 font-semibold text-slate-600 uppercase text-xs tracking-wider">Location</th>
                  <th className="p-4 font-semibold text-center text-slate-600 uppercase text-xs tracking-wider">Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-slate-800">{u.name}</div>
                      <div className="text-xs text-slate-400 font-mono">ID: {u.id}</div>
                    </td>
                    <td className="p-4">
                      <div className="text-slate-600 font-medium">{u.email}</div>
                      <div className="text-slate-400 text-xs">{u.phone}</div>
                    </td>
                    <td className="p-4">
                      <Badge className={u.role === 'provider' ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' : 'bg-purple-100 text-purple-700 hover:bg-purple-200'} variant="outline">
                        {u.role.toUpperCase()}
                      </Badge>
                      {u.role === 'provider' && (
                         <div className="text-[10px] uppercase font-bold text-slate-400 mt-1">{u.service_type.replace('_', ' ')}</div>
                      )}
                    </td>
                    <td className="p-4 text-slate-600">
                      {u.location}
                    </td>
                    <td className="p-4 text-center">
                      <Button variant="ghost" size="icon" onClick={() => openModal(u)} className="h-8 w-8 text-slate-400 hover:text-slate-800 bg-slate-100/50 hover:bg-slate-200 rounded-full transition-colors">
                        <Edit className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && <tr><td colSpan="5" className="p-12 text-center text-slate-400 font-medium bg-slate-50">No identities matched your filter.</td></tr>}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Audit Modal */}
      <AnimatePresence>
        {selectedUser && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              key="audit-modal"
              initial={{ scale: 0.95, opacity: 0, y: 20 }} 
              animate={{ scale: 1, opacity: 1, y: 0 }} 
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="flex justify-between items-center p-6 border-b border-slate-100">
                <div>
                  <h2 className="text-xl font-bold text-slate-800">Entity Audit details</h2>
                  <p className="text-xs text-slate-500 font-mono mt-1">ID: {selectedUser.id}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedUser(null)} className="h-8 w-8 rounded-full hover:bg-slate-100">
                  <X className="w-5 h-5 text-slate-500" />
                </Button>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-4 mb-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Email Address</p>
                    <p className="font-medium text-slate-700 text-sm">{selectedUser.email}</p>
                  </div>
                  <div>
                     <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Role</p>
                     <Badge variant="outline" className="mt-1">{selectedUser.role.toUpperCase()}</Badge>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-600 mb-1 block">Full Name / Business Name</label>
                    <Input value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} className="h-9" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-600 mb-1 block">Phone Number</label>
                      <Input value={editForm.phone} onChange={e => setEditForm({...editForm, phone: e.target.value})} className="h-9" />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-600 mb-1 block">Location</label>
                      <Input value={editForm.location} onChange={e => setEditForm({...editForm, location: e.target.value})} className="h-9" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600 mb-1 block">Password (System Auth Hash)</label>
                    <Input value={editForm.password} onChange={e => setEditForm({...editForm, password: e.target.value})} className="h-9 font-mono text-xs" />
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                <Button variant="destructive" onClick={handleDelete} className="gap-2 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 shadow-none border border-red-200">
                  <Trash2 className="w-4 h-4" /> Terminate Identity
                </Button>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setSelectedUser(null)}>Cancel</Button>
                  <Button onClick={handleUpdate} className="gap-2 bg-primary">
                    <Save className="w-4 h-4" /> Save Changes
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
