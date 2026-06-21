'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { adminApi } from '@/lib/api';
import { DashboardStats, Organization, MerchantResponse } from '@/types';
import {
  Users,
  Building2,
  TrendingUp,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { format } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [merchants, setMerchants] = useState<MerchantResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashboardRes, orgsRes, merchantsRes] = await Promise.all([
          adminApi.getDashboard(),
          adminApi.getOrganizations(),
          adminApi.getMerchants(),
        ]);
        setStats(dashboardRes.data);
        setOrganizations(orgsRes.data);
        setMerchants(merchantsRes.data);
      } catch (error) {
        console.error('Failed to fetch admin dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const chartData = [
    { name: 'Jan', merchants: 5, organizations: 3 },
    { name: 'Feb', merchants: 8, organizations: 5 },
    { name: 'Mar', merchants: 12, organizations: 7 },
    { name: 'Apr', merchants: 15, organizations: 9 },
    { name: 'May', merchants: 20, organizations: 12 },
    { name: 'Jun', merchants: 25, organizations: 15 },
  ];

  return (
    <PortalLayout role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user?.name}!</p>
        </div>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Merchants</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <Skeleton className="h-8 w-20" />
                  ) : (
                    <div className="text-2xl font-bold">{merchants.length}</div>
                  )}
                  <div className="flex items-center text-xs text-muted-foreground">
                    <ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
                    +12% from last month
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Organizations</CardTitle>
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <Skeleton className="h-8 w-20" />
                  ) : (
                    <div className="text-2xl font-bold">{organizations.length}</div>
                  )}
                  <div className="flex items-center text-xs text-muted-foreground">
                    <ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
                    +3 new this week
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <Skeleton className="h-8 w-20" />
                  ) : (
                    <div className="text-2xl font-bold">{merchants.length}</div>
                  )}
                  <div className="flex items-center text-xs text-muted-foreground">
                    <ArrowDownRight className="mr-1 h-3 w-3 text-red-500" />
                    -2 from last week
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <Skeleton className="h-8 w-20" />
                  ) : (
                    <div className="text-2xl font-bold">Rs. {stats?.totalRevenue?.toLocaleString() || 0}</div>
                  )}
                  <div className="flex items-center text-xs text-muted-foreground">
                    <ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
                    +15% from last month
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Organizations & Merchants */}
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Organizations</CardTitle>
                  <CardDescription>Latest registered organizations</CardDescription>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="space-y-3">
                      {[...Array(5)].map((_, i) => (
                        <Skeleton key={i} className="h-12 w-full" />
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {organizations.slice(0, 5).map((org) => (
                        <div key={org.id} className="flex items-center justify-between">
                          <div className="space-y-1">
                            <p className="text-sm font-medium">{org.name}</p>
                            <p className="text-xs text-muted-foreground">PAN: {org.panNumber}</p>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(org.createdAt), 'MMM dd, yyyy')}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Merchants</CardTitle>
                  <CardDescription>Latest registered merchants</CardDescription>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="space-y-3">
                      {[...Array(5)].map((_, i) => (
                        <Skeleton key={i} className="h-12 w-full" />
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {merchants.slice(0, 5).map((merchant) => (
                        <div key={merchant.id} className="flex items-center justify-between">
                          <div className="space-y-1">
                            <p className="text-sm font-medium">{merchant.name}</p>
                            <p className="text-xs text-muted-foreground">{merchant.email}</p>
                          </div>
                          <Badge variant={merchant.role === 'admin' ? 'default' : 'secondary'}>
                            {merchant.role}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Growth Overview</CardTitle>
                <CardDescription>Merchants and organizations over time</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="merchants" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="organizations" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </PortalLayout>
  );
}
