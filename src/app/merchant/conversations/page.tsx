'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { inboxApi, merchantApi } from '@/lib/api';
import { ConversationSummaryResponse, ChatLogResponse, ChannelType, ConversationStatus } from '@/types';
import { Send, Search, MessageSquare, User, Mail, Inbox, CheckCheck } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function ConversationsPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<ConversationSummaryResponse[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<ConversationSummaryResponse | null>(null);
  const [messages, setMessages] = useState<ChatLogResponse[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | ''>('all');
  const [channelFilter, setChannelFilter] = useState<string | ''>('all');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const organizationId = user?.organizationId || 1;

  const fetchConversations = async (pageNum: number = 0) => {
    try {
      const params: { organizationId: number; page: number; size: number; status?: string; channelType?: string } = {
        organizationId,
        page: pageNum,
        size: 20,
      };
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      if (channelFilter !== 'all') {
        params.channelType = channelFilter;
      }

      const res = await inboxApi.listConversations(params);
      setConversations(res.data.content);
      setTotalPages(res.data.totalPages);
      setPage(pageNum);
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
      toast.error('Failed to load conversations');
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const res = await inboxApi.getUnreadCount(organizationId);
      setUnreadCount(res.data.totalUnread);
    } catch (error) {
      console.error('Failed to fetch unread count:', error);
    }
  };

  useEffect(() => {
    fetchConversations(0);
    fetchUnreadCount();
  }, [statusFilter, channelFilter]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchConversations(0);
      return;
    }
    try {
      setLoading(true);
      const res = await inboxApi.searchConversations({
        organizationId,
        q: searchQuery,
        page: 0,
        size: 20,
      });
      setConversations(res.data.content);
      setTotalPages(res.data.totalPages);
      setPage(0);
    } catch (error) {
      console.error('Failed to search conversations:', error);
      toast.error('Failed to search conversations');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectConversation = async (conversation: ConversationSummaryResponse) => {
    setSelectedConversation(conversation);
    setMessagesLoading(true);
    try {
      const res = await inboxApi.getMessageHistory(conversation.id, {
        organizationId,
        size: 50,
      });
      setMessages(res.data.content);
      // Mark as read
      await inboxApi.markConversationRead(conversation.id, organizationId);
      fetchUnreadCount();
    } catch (error) {
      console.error('Failed to fetch messages:', error);
      toast.error('Failed to load messages');
    } finally {
      setMessagesLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation) return;
    setSending(true);
    try {
      await merchantApi.sendMessage({
        organizationId,
        customerIdentifier: selectedConversation.customerIdentifier,
        messageText: newMessage,
        channelType: selectedConversation.channelType,
        recipientId: selectedConversation.customerIdentifier,
      });
      const outgoingLog: ChatLogResponse = {
        id: Date.now(),
        conversationId: selectedConversation.id,
        organizationId,
        channelType: selectedConversation.channelType,
        channelId: selectedConversation.channelId,
        customerIdentifier: selectedConversation.customerIdentifier,
        senderType: 'HUMAN_STAFF',
        messageType: 'TEXT',
        messageText: newMessage,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, outgoingLog]);
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await inboxApi.markAllRead(organizationId);
      toast.success('All conversations marked as read');
      fetchUnreadCount();
      fetchConversations(page);
    } catch (error) {
      console.error('Failed to mark all as read:', error);
      toast.error('Failed to mark all as read');
    }
  };

  const getChannelIcon = (type: ChannelType) => {
    switch (type) {
      case 'WHATSAPP':
        return <span className="text-lg">💬</span>;
      case 'MESSENGER':
        return <span className="text-lg">💭</span>;
      case 'INSTAGRAM':
        return <span className="text-lg">📷</span>;
      default:
        return <MessageSquare className="h-5 w-5" />;
    }
  };

  const getChannelName = (type: ChannelType) => {
    switch (type) {
      case 'WHATSAPP':
        return 'WhatsApp';
      case 'MESSENGER':
        return 'Messenger';
      case 'INSTAGRAM':
        return 'Instagram';
      default:
        return type;
    }
  };

  const getStatusBadge = (status: ConversationStatus) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      OPEN: 'default',
      PENDING: 'secondary',
      CLOSED: 'outline',
      SPAM: 'destructive',
    };
    return <Badge variant={variants[status] || 'secondary'}>{status}</Badge>;
  };

  const filteredConversations = conversations.filter((conv) =>
    conv.customerIdentifier.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.lastMessageText.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <PortalLayout role="merchant">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Conversations</h1>
            <p className="text-muted-foreground">Manage customer conversations across all channels</p>
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" onClick={handleMarkAllRead}>
              <CheckCheck className="mr-2 h-4 w-4" />
              Mark all as read ({unreadCount})
            </Button>
          )}
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Conversations List */}
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Inbox className="h-4 w-4" />
                Conversations
              </CardTitle>
              <CardDescription>
                {unreadCount > 0 ? `${unreadCount} unread messages` : 'All messages read'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 mb-4">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search conversations..."
                    className="pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  />
                </div>
                <div className="flex gap-2">
                  <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value || 'all')}>
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="OPEN">Open</SelectItem>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="CLOSED">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={channelFilter} onValueChange={(value) => setChannelFilter(value || 'all')}>
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Channel" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Channels</SelectItem>
                      <SelectItem value="WHATSAPP">WhatsApp</SelectItem>
                      <SelectItem value="MESSENGER">Messenger</SelectItem>
                      <SelectItem value="INSTAGRAM">Instagram</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <ScrollArea className="h-[400px]">
                {loading ? (
                  <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredConversations.map((conv) => (
                      <div
                        key={conv.id}
                        onClick={() => handleSelectConversation(conv)}
                        className={`cursor-pointer rounded-lg border p-3 transition-colors hover:bg-muted/50 ${
                          selectedConversation?.id === conv.id ? 'border-primary bg-muted/50' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                              {getChannelIcon(conv.channelType)}
                            </div>
                            <div>
                              <p className="font-medium flex items-center gap-2">
                                {conv.customerIdentifier}
                                {conv.unreadCount > 0 && (
                                  <Badge variant="destructive" className="h-5 w-5 rounded-full p-0 text-xs flex items-center justify-center">
                                    {conv.unreadCount}
                                  </Badge>
                                )}
                              </p>
                              <p className="text-xs text-muted-foreground truncate max-w-[150px]">
                                {conv.lastMessageText}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {getChannelName(conv.channelType)} • {format(new Date(conv.lastMessageAt), 'HH:mm')}
                              </p>
                            </div>
                          </div>
                          {getStatusBadge(conv.status)}
                        </div>
                      </div>
                    ))}
                    {filteredConversations.length === 0 && (
                      <div className="py-8 text-center text-muted-foreground">No conversations found</div>
                    )}
                  </div>
                )}
              </ScrollArea>
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === 0}
                    onClick={() => fetchConversations(page - 1)}
                  >
                    Previous
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    Page {page + 1} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages - 1}
                    onClick={() => fetchConversations(page + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Chat Area */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {selectedConversation ? (
                  <>
                    {getChannelIcon(selectedConversation.channelType)}
                    {selectedConversation.customerIdentifier}
                  </>
                ) : (
                  'Select a conversation'
                )}
              </CardTitle>
              <CardDescription>
                {selectedConversation ? (
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Mail className="h-3 w-3" />
                      {getChannelName(selectedConversation.channelType)}
                    </span>
                    <span>Channel ID: {selectedConversation.channelId}</span>
                    {getStatusBadge(selectedConversation.status)}
                  </div>
                ) : (
                  'Choose a conversation from the list'
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedConversation ? (
                <div className="flex h-[500px] flex-col">
                  <ScrollArea className="flex-1 pr-4">
                    <div className="space-y-4">
                      {messagesLoading ? (
                        <div className="space-y-3">
                          {[...Array(5)].map((_, i) => (
                            <Skeleton key={i} className="h-12 w-full" />
                          ))}
                        </div>
                      ) : (
                        messages.map((msg) => (
                          <div
                            key={msg.id}
                            className={`flex ${msg.senderType === 'CUSTOMER' ? 'justify-start' : 'justify-end'}`}
                          >
                            <div
                              className={`max-w-[70%] rounded-lg px-4 py-2 ${
                                msg.senderType === 'CUSTOMER'
                                  ? 'bg-muted text-foreground'
                                  : msg.senderType === 'AI_AGENT'
                                  ? 'bg-primary/10 text-foreground'
                                  : 'bg-primary text-primary-foreground'
                              }`}
                            >
                              <p className="text-sm">{msg.messageText}</p>
                              <div className="mt-1 flex items-center justify-end gap-2">
                                <p className="text-xs opacity-70">
                                  {format(new Date(msg.createdAt), 'HH:mm')}
                                </p>
                                {msg.senderType === 'HUMAN_STAFF' && (
                                  <CheckCheck className="h-3 w-3 opacity-70" />
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                      <div ref={messagesEndRef} />
                    </div>
                  </ScrollArea>
                  <form onSubmit={handleSendMessage} className="mt-4 flex gap-2">
                    <Input
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message..."
                      disabled={sending}
                    />
                    <Button type="submit" disabled={sending || !newMessage.trim()}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </form>
                </div>
              ) : (
                <div className="flex h-[500px] items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <MessageSquare className="mx-auto h-12 w-12 opacity-50" />
                    <p className="mt-2">Select a conversation to start chatting</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PortalLayout>
  );
}
