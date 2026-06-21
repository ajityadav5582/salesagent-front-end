'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { adminApi } from '@/lib/api';
import { MerchantResponse, OrganizationResponse } from '@/types';
import { Edit, Trash2, UserPlus } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminMerchantsPage() {
  useAuth();
  const [merchants, setMerchants] = useState<MerchantResponse[]>([]);
  const [organizations, setOrganizations] = useState<OrganizationResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMerchant, setEditingMerchant] = useState<MerchantResponse | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'merchant', organizationId: '' });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [merchantsRes, orgsRes] = await Promise.all([
          adminApi.getMerchants(),
          adminApi.getOrganizations(),
        ]);
        setMerchants(merchantsRes.data);
        setOrganizations(orgsRes.data);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const organizationId = formData.role === 'merchant' && formData.organizationId ? Number(formData.organizationId) : undefined;

      if (editingMerchant) {
        await adminApi.updateMerchant(editingMerchant.id, {
          name: formData.name,
          email: formData.email,
          role: formData.role,
          organizationId,
        });
        toast.success('Merchant updated successfully');
      } else {
        await adminApi.createMerchant({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          organizationId,
        });
        toast.success('Merchant created successfully');
      }
      setDialogOpen(false);
      setFormData({ name: '', email: '', password: '', role: 'merchant', organizationId: '' });
      setEditingMerchant(null);
      const res = await adminApi.getMerchants();
      setMerchants(res.data);
    } catch (error) {
      toast.error('Failed to save merchant');
      console.error(error);
    }
  };

  const handleEdit = (merchant: MerchantResponse) => {
    setEditingMerchant(merchant);
    setFormData({
      name: merchant.name,
      email: merchant.email,
      password: '',
      role: merchant.role,
      organizationId: merchant.organizationId?.toString() || '',
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await adminApi.deleteMerchant(id);
      toast.success('Merchant deleted successfully');
      setMerchants(merchants.filter((m) => m.id !== id));
    } catch (error) {
      toast.error('Failed to delete merchant');
      console.error(error);
    }
  };

  return (
    <PortalLayout role="admin">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Merchants</h1>
            <p className="text-muted-foreground">Manage merchant accounts</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger>
              <Button>
                <UserPlus className="mr-2 h-4 w-4" />
                Add Merchant
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingMerchant ? 'Edit Merchant' : 'Add New Merchant'}</DialogTitle>
                <DialogDescription>
                  {editingMerchant ? 'Update merchant details' : 'Create a new merchant account'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
                {!editingMerchant && (
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Select value={formData.role} onValueChange={(value) => value && setFormData({ ...formData, role: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="merchant">Merchant</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="staff">Staff</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {formData.role === 'merchant' && (
                  <div className="space-y-2">
                    <Label htmlFor="organizationId">Organization</Label>
                    <Select
                      value={formData.organizationId}
                      onValueChange={(value) => setFormData({ ...formData, organizationId: value ?? '' })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select organization" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">No organization</SelectItem>
                        {organizations.map((org) => (
                          <SelectItem key={org.id} value={org.id.toString()}>
                            {org.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <Button type="submit" className="w-full">
                  {editingMerchant ? 'Update Merchant' : 'Create Merchant'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Merchants</CardTitle>
            <CardDescription>Manage all merchant accounts in the system</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : (
              <div className="rounded-md border">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="p-3 text-left text-sm font-medium">Name</th>
                      <th className="p-3 text-left text-sm font-medium">Email</th>
                      <th className="p-3 text-left text-sm font-medium">Role</th>
                      <th className="p-3 text-left text-sm font-medium">Organization</th>
                      <th className="p-3 text-left text-sm font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {merchants.map((merchant) => (
                      <tr key={merchant.id} className="border-b">
                        <td className="p-3 text-sm font-medium">{merchant.name}</td>
                        <td className="p-3 text-sm">{merchant.email}</td>
                        <td className="p-3 text-sm">
                          <Badge variant={merchant.role === 'admin' ? 'default' : 'secondary'}>
                            {merchant.role}
                          </Badge>
                        </td>
                        <td className="p-3 text-sm">
                          {organizations.find((o) => o.id === merchant.organizationId)?.name || 'N/A'}
                        </td>
                        <td className="p-3 text-sm">
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" onClick={() => handleEdit(merchant)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDelete(merchant.id)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {merchants.length === 0 && (
                  <div className="p-8 text-center text-muted-foreground">No merchants found</div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PortalLayout>
  );
}
