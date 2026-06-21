import axios from 'axios';
import type {
  ChatLogResponse,
  ChannelType,
  ConversationSummaryResponse,
  DashboardStats,
  ChannelConfigResponse,
  Order,
  Organization,
  Product,
  User,
  UserResponse,
  PageResponse,
  UnreadCountResponse,
  InventoryItem,
  OrderSummary,
  AuthResponse,
  MerchantResponse,
  OrganizationResponse,
} from '@/types';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

const isAuthError = (error: unknown) => axios.isAxiosError(error) && error.response?.status === 401;

const mockDelay = (ms = 150) => new Promise((resolve) => setTimeout(resolve, ms));

const readStored = <T,>(key: string, fallback: T): T => {
  if (typeof window === 'undefined') return fallback;

  try {
    const value = localStorage.getItem(`salesagent:${key}`);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
};

const writeStored = <T,>(key: string, value: T) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(`salesagent:${key}`, JSON.stringify(value));
  }
};

const nextId = <T extends { id: number }>(items: T[]) => Math.max(0, ...items.map((item) => item.id)) + 1;

export const getErrorMessage = (error: unknown, fallback = 'Something went wrong') => {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.error || error.response?.data?.message || error.message;
    return typeof message === 'string' && message ? message : fallback;
  }

  return error instanceof Error && error.message ? error.message : fallback;
};

const mockDashboard: DashboardStats = {
  totalConversations: 18,
  totalOrders: 24,
  totalProducts: 12,
  totalRevenue: 184500,
  activeChannels: 2,
};

const mockOrders: Order[] = [
  {
    id: 1001,
    organizationId: 1,
    customerPhone: '+9779841234567',
    deliveryAddress: 'New Road, Kathmandu',
    totalAmount: 1499,
    status: 'DELIVERED',
    createdAt: '2026-06-10T06:30:00.000Z',
    items: [{ id: 1, orderId: 1001, productId: 1, quantity: 2, price: 749.5 }],
  },
  {
    id: 1002,
    organizationId: 1,
    customerPhone: '+9779851234567',
    deliveryAddress: 'Lalitpur',
    totalAmount: 2499,
    status: 'PROCESSING',
    createdAt: '2026-06-11T07:00:00.000Z',
    items: [{ id: 2, orderId: 1002, productId: 2, quantity: 1, price: 2499 }],
  },
  {
    id: 1003,
    organizationId: 1,
    customerPhone: '+9779861234567',
    deliveryAddress: 'Bhaktapur',
    totalAmount: 899,
    status: 'PENDING',
    createdAt: '2026-06-11T09:15:00.000Z',
    items: [{ id: 3, orderId: 1003, productId: 3, quantity: 1, price: 899 }],
  },
];

const mockProducts: Product[] = [
  {
    id: 1,
    name: 'Handmade Dhaka Topi',
    price: 750,
    organizationId: 1,
    createdAt: '2026-05-20T05:00:00.000Z',
  },
  {
    id: 2,
    name: 'Organic Coffee Pack',
    price: 950,
    organizationId: 1,
    createdAt: '2026-05-22T05:00:00.000Z',
  },
  {
    id: 3,
    name: 'Himalayan Honey',
    price: 1200,
    organizationId: 1,
    createdAt: '2026-05-25T05:00:00.000Z',
  },
  {
    id: 4,
    name: 'Local Pickle Jar',
    price: 350,
    organizationId: 1,
    createdAt: '2026-05-28T05:00:00.000Z',
  },
];

const mockConversationSummaries: ConversationSummaryResponse[] = [
  {
    id: 1,
    organizationId: 1,
    channelType: 'WHATSAPP',
    channelId: '101234567890123',
    customerIdentifier: 'CUST-001',
    status: 'OPEN',
    unreadCount: 2,
    lastMessageText: 'How much does shipping cost?',
    lastMessageSenderType: 'CUSTOMER',
    lastMessageAt: '2026-06-21T06:00:00.000Z',
    lastCustomerMessageAt: '2026-06-21T06:00:00.000Z',
    createdAt: '2026-06-10T05:00:00.000Z',
    updatedAt: '2026-06-21T06:00:00.000Z',
  },
  {
    id: 2,
    organizationId: 1,
    channelType: 'INSTAGRAM',
    channelId: '17841400000000000',
    customerIdentifier: 'CUST-002',
    status: 'OPEN',
    unreadCount: 0,
    lastMessageText: 'Yes, we have 15 units in stock.',
    lastMessageSenderType: 'AI_AGENT',
    lastMessageAt: '2026-06-21T05:55:00.000Z',
    lastCustomerMessageAt: '2026-06-21T05:50:00.000Z',
    createdAt: '2026-06-11T05:00:00.000Z',
    updatedAt: '2026-06-21T05:55:00.000Z',
  },
  {
    id: 3,
    organizationId: 1,
    channelType: 'MESSENGER',
    channelId: '123456789012345',
    customerIdentifier: 'CUST-003',
    status: 'PENDING',
    unreadCount: 1,
    lastMessageText: 'I want to buy product ABC123',
    lastMessageSenderType: 'CUSTOMER',
    lastMessageAt: '2026-06-21T05:45:00.000Z',
    lastCustomerMessageAt: '2026-06-21T05:45:00.000Z',
    createdAt: '2026-06-12T05:00:00.000Z',
    updatedAt: '2026-06-21T05:45:00.000Z',
  },
];

const mockChatLogs: ChatLogResponse[] = [
  {
    id: 1,
    conversationId: 1,
    organizationId: 1,
    channelType: 'WHATSAPP',
    channelId: '101234567890123',
    customerIdentifier: 'CUST-001',
    senderType: 'CUSTOMER',
    messageType: 'TEXT',
    messageText: 'Hello, ma order garna chahanchu.',
    createdAt: '2026-06-11T12:00:00.000Z',
  },
  {
    id: 2,
    conversationId: 1,
    organizationId: 1,
    channelType: 'WHATSAPP',
    channelId: '101234567890123',
    customerIdentifier: 'CUST-001',
    senderType: 'AI_AGENT',
    messageType: 'TEXT',
    messageText: 'Namaste! Kun product chahiyeko ho?',
    createdAt: '2026-06-11T12:00:30.000Z',
  },
  {
    id: 3,
    conversationId: 1,
    organizationId: 1,
    channelType: 'WHATSAPP',
    channelId: '101234567890123',
    customerIdentifier: 'CUST-001',
    senderType: 'CUSTOMER',
    messageType: 'TEXT',
    messageText: 'Handmade Dhaka Topi ko price kati ho?',
    createdAt: '2026-06-11T12:01:00.000Z',
  },
];

const mockChannels: ChannelConfigResponse[] = [
  {
    id: 1,
    channelId: '101234567890123',
    channelType: 'WHATSAPP',
    isActive: true,
    hasPageAccessToken: true,
  },
  {
    id: 2,
    channelId: '123456789012345',
    channelType: 'MESSENGER',
    isActive: true,
    hasPageAccessToken: true,
  },
  {
    id: 3,
    channelId: '17841400000000000',
    channelType: 'INSTAGRAM',
    isActive: false,
    hasPageAccessToken: false,
  },
];

const mockOrganizations: Organization[] = [
  {
    id: 1,
    name: 'Himalayan Traders',
    panNumber: '123456789',
    createdAt: '2026-01-10T05:00:00.000Z',
  },
  {
    id: 2,
    name: 'Kathmandu Retail Pvt Ltd',
    panNumber: '987654321',
    createdAt: '2026-02-12T05:00:00.000Z',
  },
];

const mockAdminMerchants: MerchantResponse[] = [
  {
    id: 1,
    email: 'merchant@example.com',
    name: 'Aarav Sharma',
    role: 'merchant',
    organizationId: 1,
  },
  {
    id: 2,
    email: 'admin@example.com',
    name: 'Admin User',
    role: 'admin',
  },
];

const mockInventory: InventoryItem[] = [
  {
    sku: 'PROD-001',
    productName: 'Wireless Headphones',
    totalStock: 150,
    reservedStock: 75,
    availableStock: 75,
  },
  {
    sku: 'PROD-002',
    productName: 'Smartphone Case',
    totalStock: 300,
    reservedStock: 120,
    availableStock: 180,
  },
  {
    sku: 'PROD-003',
    productName: 'Laptop Stand',
    totalStock: 200,
    reservedStock: 45,
    availableStock: 155,
  },
  {
    sku: 'PROD-004',
    productName: 'USB-C Cable',
    totalStock: 500,
    reservedStock: 200,
    availableStock: 300,
  },
  {
    sku: 'PROD-005',
    productName: 'Bluetooth Speaker',
    totalStock: 100,
    reservedStock: 30,
    availableStock: 70,
  },
];

// Auth API
export const authApi = {
  login: (email: string, password: string) =>
    api.post<AuthResponse>('/api/auth/login', { email, password }),
  register: (data: { email: string; password: string; name: string; role: string; organizationId?: number }) =>
    api.post<AuthResponse>('/api/auth/register', data),
  me: () => api.get<UserResponse>('/api/auth/me'),
};

// Unified Inbox API
export const inboxApi = {
  listConversations: async (params: {
    organizationId: number;
    page?: number;
    size?: number;
    status?: string;
    channelType?: string;
    sort?: string;
  }) => {
    try {
      return await api.get<PageResponse<ConversationSummaryResponse>>('/api/v1/merchant/chats/inbox', { params });
    } catch (error) {
      if (isAuthError(error)) throw error;
      await mockDelay();
      const filtered = mockConversationSummaries.filter((c) => {
        if (params.status && c.status !== params.status) return false;
        if (params.channelType && c.channelType !== params.channelType) return false;
        return true;
      });
      return {
        data: {
          content: filtered,
          page: params.page ?? 0,
          size: params.size ?? 20,
          totalElements: filtered.length,
          totalPages: 1,
          first: true,
          last: true,
          empty: filtered.length === 0,
        } as PageResponse<ConversationSummaryResponse>,
      };
    }
  },

  getMessageHistory: async (conversationId: number, params: { organizationId: number; size?: number; beforeId?: number; beforeCreatedAt?: string }) => {
    try {
      return await api.get<PageResponse<ChatLogResponse>>(`/api/v1/merchant/chats/inbox/${conversationId}/messages`, { params });
    } catch (error) {
      if (isAuthError(error)) throw error;
      await mockDelay();
      const logs = mockChatLogs.filter((log) => log.conversationId === conversationId);
      return {
        data: {
          content: logs,
          page: 0,
          size: params.size ?? 50,
          totalElements: logs.length,
          totalPages: 1,
          first: true,
          last: true,
          empty: logs.length === 0,
        } as PageResponse<ChatLogResponse>,
      };
    }
  },

  getUnreadCount: async (organizationId: number) => {
    try {
      return await api.get<UnreadCountResponse>('/api/v1/merchant/chats/inbox/unread-count', { params: { organizationId } });
    } catch (error) {
      if (isAuthError(error)) throw error;
      await mockDelay();
      return {
        data: {
          organizationId,
          totalUnread: mockConversationSummaries.reduce((sum, c) => sum + c.unreadCount, 0),
          byChannel: {
            WHATSAPP: mockConversationSummaries.filter((c) => c.channelType === 'WHATSAPP').reduce((sum, c) => sum + c.unreadCount, 0),
            MESSENGER: mockConversationSummaries.filter((c) => c.channelType === 'MESSENGER').reduce((sum, c) => sum + c.unreadCount, 0),
            INSTAGRAM: mockConversationSummaries.filter((c) => c.channelType === 'INSTAGRAM').reduce((sum, c) => sum + c.unreadCount, 0),
          },
        } as UnreadCountResponse,
      };
    }
  },

  searchConversations: async (params: { organizationId: number; q: string; page?: number; size?: number; status?: string; channelType?: string; sort?: string }) => {
    try {
      return await api.get<PageResponse<ConversationSummaryResponse>>('/api/v1/merchant/chats/inbox/search', { params });
    } catch (error) {
      if (isAuthError(error)) throw error;
      await mockDelay();
      const query = params.q.toLowerCase();
      const filtered = mockConversationSummaries.filter((c) =>
        c.customerIdentifier.toLowerCase().includes(query) ||
        c.lastMessageText.toLowerCase().includes(query)
      );
      return {
        data: {
          content: filtered,
          page: params.page ?? 0,
          size: params.size ?? 20,
          totalElements: filtered.length,
          totalPages: 1,
          first: true,
          last: true,
          empty: filtered.length === 0,
        } as PageResponse<ConversationSummaryResponse>,
      };
    }
  },

  markConversationRead: async (conversationId: number, organizationId: number, userId?: number) => {
    try {
      return await api.post<ConversationSummaryResponse>(`/api/v1/merchant/chats/inbox/${conversationId}/read`, { organizationId, userId });
    } catch (error) {
      if (isAuthError(error)) throw error;
      await mockDelay();
      const conversation = mockConversationSummaries.find((c) => c.id === conversationId);
      if (conversation) {
        conversation.unreadCount = 0;
      }
      return { data: conversation };
    }
  },

  markAllRead: async (organizationId: number, userId?: number, channelType?: string) => {
    try {
      return await api.post<UnreadCountResponse>('/api/v1/merchant/chats/inbox/read-all', { organizationId, userId, channelType });
    } catch (error) {
      if (isAuthError(error)) throw error;
      await mockDelay();
      mockConversationSummaries.forEach((c) => {
        if (!channelType || c.channelType === channelType) {
          c.unreadCount = 0;
        }
      });
      return {
        data: {
          organizationId,
          totalUnread: 0,
          byChannel: {
            WHATSAPP: 0,
            MESSENGER: 0,
            INSTAGRAM: 0,
          },
        } as UnreadCountResponse,
      };
    }
  },
};

// Merchant API
export const merchantApi = {
  getDashboard: async () => {
    try {
      return await api.get<DashboardStats>('/api/merchant/dashboard');
    } catch (error) {
      if (isAuthError(error)) throw error;
      await mockDelay();
      return { data: readStored('merchant-dashboard', mockDashboard) };
    }
  },
  getConversations: async () => {
    try {
      return await api.get<ConversationSummaryResponse[]>('/api/v1/merchant/chats/inbox', {
        params: { organizationId: 1, page: 0, size: 20 },
      });
    } catch (error) {
      if (isAuthError(error)) throw error;
      await mockDelay();
      return { data: readStored('merchant-conversations', mockConversationSummaries) };
    }
  },
  getMessages: async (conversationId: number) => {
    try {
      return await api.get<ChatLogResponse[]>(`/api/v1/merchant/chats/inbox/${conversationId}/messages`, {
        params: { organizationId: 1, size: 50 },
      });
    } catch (error) {
      if (isAuthError(error)) throw error;
      await mockDelay();
      const logs = readStored('merchant-chat-logs', mockChatLogs);
      return {
        data: logs.filter((log) => log.conversationId === conversationId),
      };
    }
  },
  getOrders: async () => {
    try {
      return await api.get<Order[]>('/api/merchant/orders');
    } catch (error) {
      if (isAuthError(error)) throw error;
      await mockDelay();
      return { data: readStored('merchant-orders', mockOrders) };
    }
  },
  getProducts: async () => {
    try {
      return await api.get<Product[]>('/api/merchant/products');
    } catch (error) {
      if (isAuthError(error)) throw error;
      await mockDelay();
      return { data: readStored('merchant-products', mockProducts) };
    }
  },
  createProduct: async (data: { name: string; price: number; description?: string }) => {
    try {
      return await api.post('/api/merchant/products', data);
    } catch (error) {
      if (isAuthError(error)) throw error;
      const products = readStored('merchant-products', mockProducts);
      const product: Product = {
        id: nextId(products),
        name: data.name,
        price: data.price,
        organizationId: 1,
        createdAt: new Date().toISOString(),
      };
      const nextProducts = [...products, product];
      writeStored('merchant-products', nextProducts);
      await mockDelay();
      return { data: product };
    }
  },
  updateProduct: async (id: number, data: { name?: string; price?: number; description?: string }) => {
    try {
      return await api.put(`/api/merchant/products/${id}`, data);
    } catch (error) {
      if (isAuthError(error)) throw error;
      const products = readStored('merchant-products', mockProducts);
      const nextProducts = products.map((product) =>
        product.id === id ? { ...product, name: data.name ?? product.name, price: data.price ?? product.price } : product
      );
      writeStored('merchant-products', nextProducts);
      await mockDelay();
      return { data: nextProducts.find((product) => product.id === id) };
    }
  },
  deleteProduct: async (id: number) => {
    try {
      return await api.delete(`/api/merchant/products/${id}`);
    } catch (error) {
      if (isAuthError(error)) throw error;
      const products = readStored('merchant-products', mockProducts);
      writeStored('merchant-products', products.filter((product) => product.id !== id));
      await mockDelay();
      return { data: { deleted: true } };
    }
  },
  getChannels: async () => {
    try {
      return await api.get<ChannelConfigResponse[]>('/api/channels');
    } catch (error) {
      if (isAuthError(error)) throw error;
      await mockDelay();
      return { data: readStored('merchant-channels', mockChannels) };
    }
  },
  saveChannel: async (data: { channelId: string; channelType: ChannelType; isActive: boolean; pageAccessToken?: string }) => {
    try {
      return await api.post<ChannelConfigResponse>('/api/channels/save', data);
    } catch (error) {
      if (isAuthError(error)) throw error;
      const channels = readStored('merchant-channels', mockChannels);
      const existingIndex = channels.findIndex(
        (c) => c.channelType === data.channelType
      );
      let nextChannels: ChannelConfigResponse[];
      if (existingIndex >= 0) {
        nextChannels = channels.map((c, i) =>
          i === existingIndex
            ? { ...c, channelId: data.channelId, isActive: data.isActive, hasPageAccessToken: !!data.pageAccessToken }
            : c
        );
      } else {
        const newChannel: ChannelConfigResponse = {
          id: nextId(channels),
          channelId: data.channelId,
          channelType: data.channelType,
          isActive: data.isActive,
          hasPageAccessToken: !!data.pageAccessToken,
        };
        nextChannels = [...channels, newChannel];
      }
      writeStored('merchant-channels', nextChannels);
      await mockDelay();
      return { data: nextChannels.find((c) => c.channelType === data.channelType) };
    }
  },
  disconnectChannel: async (channelType: ChannelType) => {
    try {
      return await api.delete(`/api/channels/${channelType}`);
    } catch (error) {
      if (isAuthError(error)) throw error;
      const channels = readStored('merchant-channels', mockChannels);
      const nextChannels = channels.map((c) =>
        c.channelType === channelType
          ? { ...c, isActive: false, channelId: '', hasPageAccessToken: false }
          : c
      );
      writeStored('merchant-channels', nextChannels);
      await mockDelay();
      return { data: null };
    }
  },
  sendMessage: async (data: { organizationId?: number; customerIdentifier: string; messageText: string; channelType: string; recipientId: string }) => {
    try {
      return await api.post('/api/v1/merchant/chats/inbound', {
        organizationId: data.organizationId,
        customerIdentifier: data.customerIdentifier,
        messageText: data.messageText,
        channelType: data.channelType,
        recipientId: data.recipientId,
      });
    } catch (error) {
      if (isAuthError(error)) throw error;
      const logs = readStored('merchant-chat-logs', mockChatLogs);
      const outgoingLog: ChatLogResponse = {
        id: nextId(logs),
        conversationId: 1,
        organizationId: data.organizationId ?? 1,
        channelType: data.channelType as ChannelType,
        channelId: '',
        customerIdentifier: data.customerIdentifier,
        senderType: 'HUMAN_STAFF',
        messageType: 'TEXT',
        messageText: data.messageText,
        createdAt: new Date().toISOString(),
      };
      writeStored('merchant-chat-logs', [...logs, outgoingLog]);
      await mockDelay();
      return { data: 'Message processed' };
    }
  },
  getRecentOrders: async () => {
    try {
      return await api.get<OrderSummary[]>('/api/orders/recent');
    } catch (error) {
      if (isAuthError(error)) throw error;
      await mockDelay();
      return {
        data: [
          { orderId: 'ORD-1001', customerName: 'John Doe', itemCount: 2, totalAmount: 149.99, status: 'DELIVERED' },
          { orderId: 'ORD-1002', customerName: 'Jane Smith', itemCount: 1, totalAmount: 89.99, status: 'SHIPPED' },
          { orderId: 'ORD-1003', customerName: 'Bob Wilson', itemCount: 3, totalAmount: 299.97, status: 'PROCESSING' },
          { orderId: 'ORD-1004', customerName: 'Alice Brown', itemCount: 1, totalAmount: 199.99, status: 'PENDING' },
          { orderId: 'ORD-1005', customerName: 'Charlie Davis', itemCount: 2, totalAmount: 399.98, status: 'OUT_FOR_DELIVERY' },
        ],
      };
    }
  },
  getInventory: async () => {
    try {
      return await api.get<InventoryItem[]>('/api/stock/inventory');
    } catch (error) {
      if (isAuthError(error)) throw error;
      await mockDelay();
      return { data: readStored('merchant-inventory', mockInventory) };
    }
  },
};

// Admin API
export const adminApi = {
  getDashboard: async () => {
    try {
      return await api.get<DashboardStats>('/api/admin/dashboard');
    } catch (error) {
      if (isAuthError(error)) throw error;
      await mockDelay();
      return { data: mockDashboard };
    }
  },
  getMerchants: async () => {
    try {
      return await api.get<MerchantResponse[]>('/api/admin/merchants');
    } catch (error) {
      if (isAuthError(error)) throw error;
      await mockDelay();
      return { data: readStored('admin-merchants', mockAdminMerchants) };
    }
  },
  createMerchant: async (data: { email: string; password: string; name: string; role: string; organizationId?: number }) => {
    try {
      return await api.post<MerchantResponse>('/api/admin/merchants', data);
    } catch (error) {
      if (isAuthError(error)) throw error;
      const merchants = readStored('admin-merchants', mockAdminMerchants);
      const merchant: MerchantResponse = {
        id: nextId(merchants),
        email: data.email,
        name: data.name,
        role: data.role,
        organizationId: data.organizationId,
      };
      const nextMerchants = [...merchants, merchant];
      writeStored('admin-merchants', nextMerchants);
      await mockDelay();
      return { data: merchant };
    }
  },
  updateMerchant: async (id: number, data: { name?: string; email?: string; role?: string; organizationId?: number }) => {
    try {
      return await api.put<MerchantResponse>(`/api/admin/merchants/${id}`, data);
    } catch (error) {
      if (isAuthError(error)) throw error;
      const merchants = readStored('admin-merchants', mockAdminMerchants);
      const nextMerchants = merchants.map((merchant) =>
        merchant.id === id
          ? {
              ...merchant,
              name: data.name ?? merchant.name,
              email: data.email ?? merchant.email,
              role: (data.role ?? merchant.role) as MerchantResponse['role'],
              organizationId: data.organizationId ?? merchant.organizationId,
            }
          : merchant
      );
      writeStored('admin-merchants', nextMerchants);
      await mockDelay();
      return { data: nextMerchants.find((merchant) => merchant.id === id) };
    }
  },
  deleteMerchant: async (id: number) => {
    try {
      return await api.delete(`/api/admin/merchants/${id}`);
    } catch (error) {
      if (isAuthError(error)) throw error;
      const merchants = readStored('admin-merchants', mockAdminMerchants);
      writeStored('admin-merchants', merchants.filter((merchant) => merchant.id !== id));
      await mockDelay();
      return { data: { deleted: true } };
    }
  },
  getOrganizations: async () => {
    try {
      return await api.get<OrganizationResponse[]>('/api/admin/organizations');
    } catch (error) {
      if (isAuthError(error)) throw error;
      await mockDelay();
      return { data: readStored('admin-organizations', mockOrganizations) };
    }
  },
  createOrganization: async (data: { name: string; panNumber: string }) => {
    try {
      return await api.post<OrganizationResponse>('/api/admin/organizations', data);
    } catch (error) {
      if (isAuthError(error)) throw error;
      const organizations = readStored('admin-organizations', mockOrganizations);
      const organization: Organization = {
        id: nextId(organizations),
        name: data.name,
        panNumber: data.panNumber,
        createdAt: new Date().toISOString(),
      };
      const nextOrganizations = [...organizations, organization];
      writeStored('admin-organizations', nextOrganizations);
      await mockDelay();
      return { data: organization };
    }
  },
  updateOrganization: async (id: number, data: { name?: string; panNumber?: string }) => {
    try {
      return await api.put<OrganizationResponse>(`/api/admin/organizations/${id}`, data);
    } catch (error) {
      if (isAuthError(error)) throw error;
      const organizations = readStored('admin-organizations', mockOrganizations);
      const nextOrganizations = organizations.map((organization) =>
        organization.id === id
          ? {
              ...organization,
              name: data.name ?? organization.name,
              panNumber: data.panNumber ?? organization.panNumber,
            }
          : organization
      );
      writeStored('admin-organizations', nextOrganizations);
      await mockDelay();
      return { data: nextOrganizations.find((organization) => organization.id === id) };
    }
  },
  deleteOrganization: async (id: number) => {
    try {
      return await api.delete(`/api/admin/organizations/${id}`);
    } catch (error) {
      if (isAuthError(error)) throw error;
      const organizations = readStored('admin-organizations', mockOrganizations);
      writeStored('admin-organizations', organizations.filter((organization) => organization.id !== id));
      await mockDelay();
      return { data: { deleted: true } };
    }
  },
};

// Channels API - for the new channel configuration endpoints
export const channelsApi = {
  getChannels: async () => {
    try {
      return await api.get<ChannelConfigResponse[]>('/api/channels');
    } catch (error) {
      if (isAuthError(error)) throw error;
      await mockDelay();
      return { data: readStored('merchant-channels', mockChannels) };
    }
  },
  saveChannel: async (data: { channelId: string; channelType: ChannelType; isActive: boolean; pageAccessToken?: string }) => {
    try {
      return await api.post<ChannelConfigResponse>('/api/channels/save', data);
    } catch (error) {
      if (isAuthError(error)) throw error;
      const channels = readStored('merchant-channels', mockChannels);
      const existingIndex = channels.findIndex(
        (c) => c.channelType === data.channelType
      );
      let nextChannels: ChannelConfigResponse[];
      if (existingIndex >= 0) {
        nextChannels = channels.map((c, i) =>
          i === existingIndex
            ? { ...c, channelId: data.channelId, isActive: data.isActive, hasPageAccessToken: !!data.pageAccessToken }
            : c
        );
      } else {
        const newChannel: ChannelConfigResponse = {
          id: nextId(channels),
          channelId: data.channelId,
          channelType: data.channelType,
          isActive: data.isActive,
          hasPageAccessToken: !!data.pageAccessToken,
        };
        nextChannels = [...channels, newChannel];
      }
      writeStored('merchant-channels', nextChannels);
      await mockDelay();
      return { data: nextChannels.find((c) => c.channelType === data.channelType) };
    }
  },
  disconnectChannel: async (channelType: ChannelType) => {
    try {
      return await api.delete(`/api/channels/${channelType}`);
    } catch (error) {
      if (isAuthError(error)) throw error;
      const channels = readStored('merchant-channels', mockChannels);
      const nextChannels = channels.map((c) =>
        c.channelType === channelType
          ? { ...c, isActive: false, channelId: '', hasPageAccessToken: false }
          : c
      );
      writeStored('merchant-channels', nextChannels);
      await mockDelay();
      return { data: null };
    }
  },
};
