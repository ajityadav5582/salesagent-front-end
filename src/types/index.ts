export interface Organization {
  id: number;
  name: string;
  panNumber: string;
  createdAt: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
  role: 'merchant' | 'admin' | 'staff';
  organizationId?: number;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  organizationId: number;
  createdAt: string;
}

export interface Order {
  id: number;
  organizationId: number;
  customerPhone: string;
  deliveryAddress: string;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  quantity: number;
  price: number;
}

export interface OrderSummary {
  orderId: string;
  customerName: string;
  itemCount: number;
  totalAmount: number;
  status: string;
}

export interface ChatLog {
  id: number;
  organizationId: number;
  customerIdentifier: string;
  senderType: 'CUSTOMER' | 'AI_AGENT' | 'HUMAN_STAFF';
  messageText: string;
  createdAt: string;
}

export interface ChatLogResponse {
  id: number;
  conversationId: number;
  organizationId: number;
  channelType: ChannelType;
  channelId: string;
  customerIdentifier: string;
  senderType: SenderType;
  messageType: MessageType;
  messageText: string;
  providerMessageId?: string;
  createdAt: string;
}

export type ChannelType = 'WHATSAPP' | 'MESSENGER' | 'INSTAGRAM';

export interface MerchantChannel {
  id: number;
  organizationId: number;
  channelType: ChannelType;
  channelId: string;
  isActive: boolean;
  pageAccessToken?: string;
  hasPageAccessToken?: boolean;
}

export interface ChannelConfigResponse {
  id: number;
  channelId: string;
  channelType: ChannelType;
  isActive: boolean;
  hasPageAccessToken: boolean;
}

export interface ConversationThread {
  id: number;
  customerName: string;
  status: 'active' | 'idle';
  lastMessage: string;
  customerIdentifier: string;
}

export interface ConversationSummaryResponse {
  id: number;
  organizationId: number;
  channelType: ChannelType;
  channelId: string;
  customerIdentifier: string;
  status: ConversationStatus;
  unreadCount: number;
  lastMessageText: string;
  lastMessageSenderType: SenderType;
  lastMessageAt: string;
  lastCustomerMessageAt: string;
  createdAt: string;
  updatedAt: string;
}

export type ConversationStatus = 'OPEN' | 'PENDING' | 'CLOSED' | 'SPAM';
export type SenderType = 'CUSTOMER' | 'AI_AGENT' | 'HUMAN_STAFF';
export type MessageType = 'TEXT' | 'IMAGE' | 'AUDIO' | 'VIDEO' | 'STICKER' | 'TEMPLATE' | 'UNKNOWN';

export interface InboundMessageRequest {
  organizationId: number;
  customerIdentifier: string;
  messageText: string;
  channelType: string;
  recipientId: string;
}

export interface DashboardStats {
  totalConversations: number;
  totalOrders: number;
  totalProducts: number;
  totalRevenue: number;
  activeChannels: number;
}

export interface ChartData {
  name: string;
  value: number;
  orders?: number;
  revenue?: number;
}

export type OrderStatus = 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'OUT_FOR_DELIVERY';

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface UnreadCountResponse {
  organizationId: number;
  totalUnread: number;
  byChannel: Record<ChannelType, number>;
}

export interface InventoryItem {
  sku: string;
  productName: string;
  totalStock: number;
  reservedStock: number;
  availableStock: number;
}

export interface AuthResponse {
  token: string;
  user: UserResponse;
}

export interface UserResponse {
  id: number;
  email: string;
  name: string;
  role: string;
  organizationId?: number;
}

export interface MerchantResponse {
  id: number;
  email: string;
  name: string;
  role: string;
  organizationId?: number;
}

export interface OrganizationResponse {
  id: number;
  name: string;
  panNumber: string;
  createdAt: string;
}

export interface DeleteResponse {
  deleted: boolean;
}

export interface ErrorResponse {
  error: string;
}
