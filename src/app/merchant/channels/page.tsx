'use client';

import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { useAuth } from '@/contexts/AuthContext';
import { channelsApi } from '@/lib/api';
import { BadgeCheck, Loader2, LogIn, MessageSquare, Unplug } from 'lucide-react';
import { ChannelConfigResponse, ChannelType } from '@/types';
import { toast } from 'sonner';

type ChannelKey = 'whatsapp' | 'messenger' | 'instagram';

interface ChannelState {
  channelId: string;
  isActive: boolean;
  status: 'Active' | 'Inactive' | 'Unconnected';
  connectionStatus: 'unconnected' | 'connected';
  profileName?: string;
  isConnecting: boolean;
  hasPageAccessToken: boolean;
}

interface ChannelsState {
  whatsapp: ChannelState;
  messenger: ChannelState;
  instagram: ChannelState;
}

const initialChannelState: ChannelState = {
  channelId: '',
  isActive: false,
  status: 'Unconnected',
  connectionStatus: 'unconnected',
  profileName: undefined,
  isConnecting: false,
  hasPageAccessToken: false,
};

const initialChannelsState: ChannelsState = {
  whatsapp: { ...initialChannelState },
  messenger: { ...initialChannelState },
  instagram: { ...initialChannelState },
};

const platformProfiles: Record<ChannelType, { pageName: string; channelId: string }> = {
  WHATSAPP: {
    pageName: 'Acme Store WhatsApp',
    channelId: '110234567890123',
  },
  MESSENGER: {
    pageName: 'Acme Store Facebook Page',
    channelId: '220345678901234',
  },
  INSTAGRAM: {
    pageName: 'Acme Store Instagram',
    channelId: '330456789012345',
  },
};

const channelKeys: ChannelKey[] = ['whatsapp', 'messenger', 'instagram'];

// Map ChannelType to ChannelKey
const channelTypeToKey = (type: ChannelType): ChannelKey => {
  return type.toLowerCase() as ChannelKey;
};

// Map ChannelKey to ChannelType
const keyToChannelType = (key: ChannelKey): ChannelType => {
  return key.toUpperCase() as ChannelType;
};

export default function ChannelsPage() {
  useAuth();
  const [channels, setChannels] = useState<ChannelsState>(initialChannelsState);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const connectingTimeoutRef = useRef<number | null>(null);

  const mapChannelTypeToKey = (type: string): ChannelKey => {
    const upperType = type.toUpperCase() as ChannelType;
    if (upperType === 'WHATSAPP' || upperType === 'MESSENGER' || upperType === 'INSTAGRAM') {
      return upperType.toLowerCase() as ChannelKey;
    }
    return 'whatsapp';
  };

  useEffect(() => {
    const fetchChannels = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await channelsApi.getChannels();
        const fetchedChannels = response.data as ChannelConfigResponse[];
        const newChannels: ChannelsState = { ...initialChannelsState };

        fetchedChannels.forEach((channel) => {
          const key = mapChannelTypeToKey(channel.channelType);
          const isConnected = channel.hasPageAccessToken;

          newChannels[key] = {
            channelId: channel.channelId || '',
            isActive: channel.isActive,
            status: isConnected ? (channel.isActive ? 'Active' : 'Inactive') : 'Unconnected',
            connectionStatus: isConnected ? 'connected' : 'unconnected',
            profileName: isConnected ? platformProfiles[keyToChannelType(key)].pageName : undefined,
            isConnecting: false,
            hasPageAccessToken: isConnected,
          };
        });

        setChannels(newChannels);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch channels';
        setError(errorMessage);
        toast.error(errorMessage);
        console.error('Failed to fetch channels:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchChannels();
  }, []);

  useEffect(() => {
    return () => {
      if (connectingTimeoutRef.current) {
        window.clearTimeout(connectingTimeoutRef.current);
      }
    };
  }, []);

  const handleInputChange = (channelKey: ChannelKey, value: string) => {
    const channel = channels[channelKey];

    if (channel.connectionStatus === 'connected' || channel.isConnecting) {
      return;
    }

    setChannels((prev) => ({
      ...prev,
      [channelKey]: {
        ...prev[channelKey],
        channelId: value,
      },
    }));
  };

  const handleToggle = async (channelKey: ChannelKey) => {
    const channel = channels[channelKey];

    if (channel.connectionStatus !== 'connected') {
      return;
    }

    const nextIsActive = !channel.isActive;
    const channelType = keyToChannelType(channelKey);

    try {
      await channelsApi.saveChannel({
        channelId: channel.channelId,
        channelType: channelType,
        isActive: nextIsActive,
      });

      setChannels((prev) => ({
        ...prev,
        [channelKey]: {
          ...prev[channelKey],
          isActive: nextIsActive,
          status: nextIsActive ? 'Active' : 'Inactive',
        },
      }));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update channel status';
      toast.error(errorMessage);
      console.error('Failed to update channel status:', err);
    }
  };

  const onConnectPlatform = async (platformType: ChannelType) => {
    const channelKey = channelTypeToKey(platformType);
    const currentChannel = channels[channelKey];

    if (currentChannel.connectionStatus === 'connected' || currentChannel.isConnecting) {
      return;
    }

    if (connectingTimeoutRef.current) {
      window.clearTimeout(connectingTimeoutRef.current);
    }

    setChannels((prev) => ({
      ...prev,
      [channelKey]: {
        ...prev[channelKey],
        isConnecting: true,
        connectionStatus: 'unconnected',
      },
    }));

    toast.info(`${getChannelName(platformType)} Meta onboarding started`);

    connectingTimeoutRef.current = window.setTimeout(async () => {
      const profile = platformProfiles[platformType];

      try {
        const response = await channelsApi.saveChannel({
          channelId: profile.channelId,
          channelType: platformType,
          isActive: true,
        });

        const savedChannel = response.data as ChannelConfigResponse;
        const hasToken = savedChannel.hasPageAccessToken;

        setChannels((prev) => ({
          ...prev,
          [channelKey]: {
            ...prev[channelKey],
            channelId: profile.channelId,
            isActive: true,
            status: hasToken ? 'Active' : 'Unconnected',
            connectionStatus: hasToken ? 'connected' : 'unconnected',
            profileName: hasToken ? profile.pageName : undefined,
            isConnecting: false,
            hasPageAccessToken: hasToken,
          },
        }));
        connectingTimeoutRef.current = null;

        if (hasToken) {
          toast.success(`${getChannelName(platformType)} connected successfully`);
        } else {
          toast.info(`${getChannelName(platformType)} channel saved. Complete Meta OAuth to activate.`);
        }
      } catch (err) {
        setChannels((prev) => ({
          ...prev,
          [channelKey]: {
            ...prev[channelKey],
            isConnecting: false,
            hasPageAccessToken: false,
          },
        }));
        connectingTimeoutRef.current = null;

        const errorMessage = err instanceof Error ? err.message : 'Failed to connect channel';
        toast.error(errorMessage);
        console.error('Failed to connect channel:', err);
      }
    }, 1500);
  };

  const handleDisconnect = async (channelKey: ChannelKey) => {
    if (connectingTimeoutRef.current) {
      window.clearTimeout(connectingTimeoutRef.current);
      connectingTimeoutRef.current = null;
    }

    const channelType = keyToChannelType(channelKey);

    try {
      await channelsApi.disconnectChannel(channelType);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to disconnect channel';
      toast.error(errorMessage);
      console.error('Failed to disconnect channel:', err);
    }

    setChannels((prev) => ({
      ...prev,
      [channelKey]: {
        ...initialChannelState,
        connectionStatus: 'unconnected',
        status: 'Unconnected',
        hasPageAccessToken: false,
      },
    }));

    toast.info(`${getChannelName(channelType)} disconnected`);
  };

  // Get channel icon (using emojis for simplicity)
  const getChannelIcon = (type: ChannelType) => {
    switch (type) {
      case 'WHATSAPP':
        return <span className="text-2xl">💬</span>;
      case 'MESSENGER':
        return <span className="text-2xl">💭</span>;
      case 'INSTAGRAM':
        return <span className="text-2xl">📷</span>;
      default:
        return <MessageSquare className="h-6 w-6" />;
    }
  };

  // Get channel display name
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

  const getInputPlaceholder = (type: ChannelType) => {
    switch (type) {
      case 'WHATSAPP':
        return 'Meta onboarding will populate the WhatsApp Channel ID';
      case 'MESSENGER':
        return 'Meta onboarding will populate the Messenger Page ID';
      case 'INSTAGRAM':
        return 'Meta onboarding will populate the Instagram Business Account ID';
      default:
        return 'Meta onboarding will populate the Channel ID';
    }
  };

  const renderChannelCard = (channelKey: ChannelKey) => {
    const channel = channels[channelKey];
    const channelType = keyToChannelType(channelKey);
    const isConnected = channel.connectionStatus === 'connected';
    const isUnconnected = channel.connectionStatus === 'unconnected';

    return (
      <Card key={channelKey} className={!isConnected ? 'opacity-60' : ''}>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {getChannelIcon(channelType)}
              <CardTitle className="text-lg">{getChannelName(channelType)}</CardTitle>
            </div>
            <Switch
              checked={channel.isActive}
              disabled={!isConnected || channel.isConnecting}
              aria-label={`Activate ${getChannelName(channelType)}`}
              onCheckedChange={() => handleToggle(channelKey)}
            />
          </div>
          <CardDescription>
            Status:{' '}
            <Badge
              className={
                isConnected && channel.isActive
                  ? 'border-green-600 bg-green-600 text-white hover:bg-green-700'
                  : 'border-muted bg-muted text-muted-foreground hover:bg-muted/80'
              }
            >
              {channel.status}
            </Badge>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor={`${channelKey}-channelId`}>Channel ID</Label>
              {isConnected && (
                <span className="text-xs text-muted-foreground">Locked after Meta handshake</span>
              )}
            </div>
            <Input
              id={`${channelKey}-channelId`}
              value={channel.channelId}
              onChange={(event) => handleInputChange(channelKey, event.target.value)}
              placeholder={getInputPlaceholder(channelType)}
              readOnly={isConnected}
              disabled={!isConnected || channel.isConnecting}
              className="font-mono"
            />
            {isUnconnected && (
              <p className="text-xs text-muted-foreground">
                Manual ID entry is disabled. Connect through Meta to validate and populate this field.
              </p>
            )}
          </div>

          {channel.hasPageAccessToken && (
            <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-900">
              <div className="flex items-start gap-2">
                <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-medium">Connected to: {channel.profileName}</p>
                  <p className="text-xs text-green-700">
                    Technical token is locked to prevent accidental edits.
                  </p>
                </div>
              </div>
            </div>
          )}

          {isUnconnected ? (
            <Button
              type="button"
              className="w-full bg-[#1877F2] text-white hover:bg-[#166FE5]"
              onClick={() => onConnectPlatform(channelType)}
              disabled={channel.isConnecting}
            >
              {channel.isConnecting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <LogIn className="mr-2 h-4 w-4" />
              )}
              {channel.isConnecting ? 'Connecting with Meta...' : 'Connect via Meta'}
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              className="w-full border-red-300 text-red-700 hover:bg-red-50 hover:text-red-800"
              onClick={() => handleDisconnect(channelKey)}
              disabled={channel.isConnecting}
            >
              <Unplug className="mr-2 h-4 w-4" />
              Disconnect Channel
            </Button>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <PortalLayout role="merchant">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Channels</h1>
          <p className="text-muted-foreground">Configure your communication channels</p>
        </div>

        {error && (
          <div className="rounded-lg border border-destructive bg-destructive/10 p-4 text-destructive">
            <p className="font-medium">Error loading channels</p>
            <p className="text-sm">{error}</p>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            channelKeys.map((_, index) => (
              <Card key={index}>
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-48" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-20 w-full" />
                </CardContent>
              </Card>
            ))
          ) : (
            channelKeys.map((channelKey) => renderChannelCard(channelKey))
          )}
        </div>

        {!loading && !error && Object.values(channels).every((channel) => !channel.isActive) && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <MessageSquare className="h-12 w-12 text-muted-foreground opacity-50" />
              <p className="mt-2 text-center text-muted-foreground">
                No channels connected. Connect a channel to start receiving messages.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </PortalLayout>
  );
}
