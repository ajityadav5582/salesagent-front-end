'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { adminApi } from '@/lib/api';
import { OrganizationResponse } from '@/types';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function AdminOrganizationsPage() {
  useAuth();
  const [organizations, setOrganizations] = useState<OrganizationResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingOrg, setEditingOrg] = useState<OrganizationResponse | null>(null);
  const [formData, setFormData] = useState({ name: '', panNumber: '' });

  useEffect(() => {
    const fetchOrganizations = async () => {
      try {
        const res = await adminApi.getOrganizations();
        setOrganizations(res.data);
      } catch (error) {
        console.error('Failed to fetch organizations:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrganizations();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingOrg) {
        await adminApi.updateOrganization(editingOrg.id, {
          name: formData.name,
          panNumber: formData.panNumber,
        });
        toast.success('Organization updated successfully');
      } else {
        await adminApi.createOrganization({
          name: formData.name,
          panNumber: formData.panNumber,
        });
        toast.success('Organization created successfully');
      }
      setDialogOpen(false);
      setFormData({ name: '', panNumber: '' });
      setEditingOrg(null);
      const res = await adminApi.getOrganizations();
      setOrganizations(res.data);
    } catch (error) {
      toast.error('Failed to save organization');
      console.error(error);
    }
  };

  const handleEdit = (org: OrganizationResponse) => {
    setEditingOrg(org);
    setFormData({ name: org.name, panNumber: org.panNumber });
    setDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await adminApi.deleteOrganization(id);
      toast.success('Organization deleted successfully');
      setOrganizations(organizations.filter((o) => o.id !== id));
    } catch (error) {
      toast.error('Failed to delete organization');
      console.error(error);
    }
  };

  return (
    <PortalLayout role="admin">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Organizations</h1>
            <p className="text-muted-foreground">Manage merchant organizations</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Organization
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingOrg ? 'Edit Organization' : 'Add New Organization'}</DialogTitle>
                <DialogDescription>
                  {editingOrg ? 'Update organization details' : 'Create a new organization'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Organization Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="panNumber">PAN Number</Label>
                  <Input
                    id="panNumber"
                    value={formData.panNumber}
                    onChange={(e) => setFormData({ ...formData, panNumber: e.target.value })}
                    required
                  />
                </div>
                <Button type="submit" className="w-full">
                  {editingOrg ? 'Update Organization' : 'Create Organization'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Organizations</CardTitle>
            <CardDescription>Manage all organizations in the system</CardDescription>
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
                      <th className="p-3 text-left text-sm font-medium">PAN Number</th>
                      <th className="p-3 text-left text-sm font-medium">Created</th>
                      <th className="p-3 text-left text-sm font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {organizations.map((org) => (
                      <tr key={org.id} className="border-b">
                        <td className="p-3 text-sm font-medium">{org.name}</td>
                        <td className="p-3 text-sm">{org.panNumber}</td>
                        <td className="p-3 text-sm">{format(new Date(org.createdAt), 'MMM dd, yyyy')}</td>
                        <td className="p-3 text-sm">
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" onClick={() => handleEdit(org)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDelete(org.id)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {organizations.length === 0 && (
                  <div className="p-8 text-center text-muted-foreground">No organizations found</div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PortalLayout>
  );
}
