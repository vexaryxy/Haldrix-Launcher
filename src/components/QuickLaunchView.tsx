import React, { useState } from 'react';
import {
  BookOpen,
  Compass,
  Copy,
  ExternalLink,
  Globe,
  Link2,
  PlusSquare,
  Server,
  ShoppingBag,
  Sparkles,
  Terminal,
  User,
  Users,
  X,
} from 'lucide-react';
import { useLauncher } from '../store';

interface QuickActionDef {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  directUri?: string;
  needsInput?: 'connect_server' | 'add_server' | 'realm_invite' | 'load_world' | 'slash_command' | 'marketplace_pass' | 'custom_uri';
}

export const QuickLaunchView: React.FC = () => {
  const { accent, showToast } = useLauncher();
  const [modalAction, setModalAction] = useState<QuickActionDef | null>(null);
  const [serverName, setServerName] = useState('');
  const [serverIp, setServerIp] = useState('');
  const [serverPort, setServerPort] = useState('19132');
  const [realmCode, setRealmCode] = useState('');
  const [worldName, setWorldName] = useState('');
  const [command, setCommand] = useState('');
  const [passTab, setPassTab] = useState('Home');
  const [customUri, setCustomUri] = useState('minecraft://');
  const [lastGeneratedUri, setLastGeneratedUri] = useState<string | null>(null);

  const actions: QuickActionDef[] = [
    { id: 'how_to_play', title: 'How to Play', description: 'Open the Minecraft Bedrock How to Play guide.', icon: <BookOpen className="w-4 h-4" />, directUri: 'minecraft://showHowToPlayScreen' },
    { id: 'servers_tab', title: 'Servers Tab', description: 'Jump directly to the multiplayer Servers tab.', icon: <Server className="w-4 h-4" />, directUri: 'minecraft://openServersTab' },
    { id: 'profile', title: 'Profile Screen', description: 'Open character creator & player profile screen.', icon: <User className="w-4 h-4" />, directUri: 'minecraft://showProfileScreen' },
    { id: 'store', title: 'Marketplace Home', description: 'Open Minecraft Marketplace storefront.', icon: <ShoppingBag className="w-4 h-4" />, directUri: 'minecraft://openStore' },
    { id: 'minecoins', title: 'Minecoin Offers', description: 'View Minecoin bundles & offers.', icon: <Sparkles className="w-4 h-4" />, directUri: 'minecraft://showMinecoinOffers' },
    { id: 'marketplace_pass', title: 'Marketplace Pass', description: 'Open a specific Marketplace Pass tab.', icon: <Compass className="w-4 h-4" />, needsInput: 'marketplace_pass' },
    { id: 'connect_server', title: 'Connect to Server', description: 'Connect directly to a Bedrock server by IP and port.', icon: <Globe className="w-4 h-4" />, needsInput: 'connect_server' },
    { id: 'add_server', title: 'Add External Server', description: 'Register an external Bedrock server entry.', icon: <PlusSquare className="w-4 h-4" />, needsInput: 'add_server' },
    { id: 'realm_invite', title: 'Accept Realm Invite', description: 'Join a Realm using an invitation code.', icon: <Users className="w-4 h-4" />, needsInput: 'realm_invite' },
    { id: 'load_world', title: 'Load Local World', description: 'Launch straight into a local world by name.', icon: <Compass className="w-4 h-4" />, needsInput: 'load_world' },
    { id: 'command', title: 'Slash Command', description: 'Launch and execute a slash command.', icon: <Terminal className="w-4 h-4" />, needsInput: 'slash_command' },
    { id: 'custom_uri', title: 'Custom minecraft:// URI', description: 'Execute any custom minecraft:// deep-link URI.', icon: <Link2 className="w-4 h-4" />, needsInput: 'custom_uri' },
  ];

  const dispatchUri = (uri: string) => {
    setLastGeneratedUri(uri);
    showToast(`Prepared URI: ${uri}`);
  };

  const handleConfirmModal = () => {
    if (!modalAction) return;
    switch (modalAction.needsInput) {
      case 'marketplace_pass':
        dispatchUri(`minecraft://openCsbPdpScreen?tab=${encodeURIComponent(passTab)}`);
        break;
      case 'connect_server':
        if (!serverIp.trim()) return showToast('Server IP is required');
        dispatchUri(`minecraft://connect/?serverUrl=${encodeURIComponent(serverIp.trim())}&serverPort=${Number(serverPort) || 19132}`);
        break;
      case 'add_server':
        if (!serverName.trim() || !serverIp.trim()) return showToast('Server name and IP are required');
        dispatchUri(
          `minecraft://?addExternalServer=${encodeURIComponent(serverName.trim())}|${encodeURIComponent(serverIp.trim())}:${
            Number(serverPort) || 19132
          }`
        );
        break;
      case 'realm_invite':
        if (!realmCode.trim()) return showToast('Invite code is required');
        dispatchUri(`minecraft://acceptRealmInvite?inviteID=${encodeURIComponent(realmCode.trim())}`);
        break;
      case 'load_world':
        if (!worldName.trim()) return showToast('World name is required');
        dispatchUri(`minecraft://connect/?localWorld=${encodeURIComponent(worldName.trim())}`);
        break;
      case 'slash_command': {
        const clean = command.trim().replace(/^\/+/, '');
        if (!clean) return showToast('Command is required');
        dispatchUri(`minecraft://slashcommand?command=${encodeURIComponent(clean)}`);
        break;
      }
      case 'custom_uri':
        if (!customUri.trim().startsWith('minecraft://')) return showToast('URI must start with minecraft://');
        dispatchUri(customUri.trim());
        break;
    }
    setModalAction(null);
  };

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Quick Launch</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Deep-link directly into Minecraft Bedrock screens, servers, worlds, and commands.
        </p>
      </div>

      {lastGeneratedUri && (
        <div className="launcher-card p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Generated Deep Link
            </div>
            <div className="text-xs font-mono truncate mt-0.5">{lastGeneratedUri}</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(lastGeneratedUri);
                showToast('Copied URI to clipboard');
              }}
              className="px-3 py-1.5 rounded-lg border border-[var(--outline)] text-xs font-medium flex items-center gap-1.5 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy
            </button>
            <a
              href={lastGeneratedUri}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-white flex items-center gap-1.5"
              style={{ backgroundColor: accent }}
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open URI
            </a>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            onClick={() => (action.directUri ? dispatchUri(action.directUri) : setModalAction(action))}
            className="launcher-card p-4 text-left hover:border-[var(--accent)] transition-colors cursor-pointer flex items-start gap-3"
          >
            <div
              className="w-9 h-9 rounded-xl shrink-0 flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-fg)' }}
            >
              {action.icon}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold">{action.title}</div>
              <div className="text-xs text-[var(--text-secondary)] mt-0.5 line-clamp-2">{action.description}</div>
            </div>
          </button>
        ))}
      </div>

      {modalAction && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="launcher-card w-full max-w-md p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-base">{modalAction.title}</h3>
              <button
                type="button"
                onClick={() => setModalAction(null)}
                className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalAction.needsInput === 'marketplace_pass' && (
              <div className="space-y-2">
                <label className="text-xs font-medium text-[var(--text-secondary)]">Tab</label>
                <select
                  value={passTab}
                  onChange={(e) => setPassTab(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm"
                >
                  {['Home', 'Content', 'Faq', 'Subscribe'].map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {(modalAction.needsInput === 'connect_server' || modalAction.needsInput === 'add_server') && (
              <div className="space-y-3">
                {modalAction.needsInput === 'add_server' && (
                  <div>
                    <label className="text-xs font-medium text-[var(--text-secondary)]">Server Name</label>
                    <input
                      type="text"
                      value={serverName}
                      onChange={(e) => setServerName(e.target.value)}
                      placeholder="My Bedrock Server"
                      className="mt-1 w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm"
                    />
                  </div>
                )}
                <div>
                  <label className="text-xs font-medium text-[var(--text-secondary)]">Server Address</label>
                  <input
                    type="text"
                    value={serverIp}
                    onChange={(e) => setServerIp(e.target.value)}
                    placeholder="play.example.net"
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[var(--text-secondary)]">Port</label>
                  <input
                    type="number"
                    value={serverPort}
                    onChange={(e) => setServerPort(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm"
                  />
                </div>
              </div>
            )}

            {modalAction.needsInput === 'realm_invite' && (
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">Realm Invite Code</label>
                <input
                  type="text"
                  value={realmCode}
                  onChange={(e) => setRealmCode(e.target.value)}
                  placeholder="AbCdEfGhIjK"
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm"
                />
              </div>
            )}

            {modalAction.needsInput === 'load_world' && (
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">Local World Name</label>
                <input
                  type="text"
                  value={worldName}
                  onChange={(e) => setWorldName(e.target.value)}
                  placeholder="Emerald Survival"
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm"
                />
              </div>
            )}

            {modalAction.needsInput === 'slash_command' && (
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">Command</label>
                <input
                  type="text"
                  value={command}
                  onChange={(e) => setCommand(e.target.value)}
                  placeholder="gamemode creative"
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm"
                />
              </div>
            )}

            {modalAction.needsInput === 'custom_uri' && (
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">Minecraft URI</label>
                <input
                  type="text"
                  value={customUri}
                  onChange={(e) => setCustomUri(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm font-mono"
                />
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalAction(null)}
                className="px-4 py-2 rounded-xl border border-[var(--outline)] text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmModal}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white cursor-pointer"
                style={{ backgroundColor: accent }}
              >
                Prepare URI
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
