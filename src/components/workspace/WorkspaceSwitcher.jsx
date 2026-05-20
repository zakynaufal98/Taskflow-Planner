import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, Loader2, Plus, UserPlus, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { addWorkspaceMember, createWorkspace, fetchWorkspaceMembers, PERSONAL_WORKSPACE_ID } from '../../services/workspaceService';

const roleOptions = [
  { value: 'member', label: 'Member' },
  { value: 'admin', label: 'Admin' },
  { value: 'viewer', label: 'Viewer' }
];

export default function WorkspaceSwitcher({ collapsed = false, onSelect }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { loading, workspaces, selectedWorkspace, selectedWorkspaceId, setSelectedWorkspaceId, reloadWorkspaces } = useWorkspace();
  const [open, setOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('member');
  const [members, setMembers] = useState([]);
  const [busy, setBusy] = useState(false);

  const isTeamWorkspace = selectedWorkspaceId !== PERSONAL_WORKSPACE_ID;
  const visibleWorkspaces = useMemo(() => workspaces.length ? workspaces : [selectedWorkspace], [selectedWorkspace, workspaces]);

  useEffect(() => {
    if (!open || !isTeamWorkspace) {
      setMembers([]);
      return undefined;
    }

    let active = true;
    fetchWorkspaceMembers(selectedWorkspaceId).then((items) => {
      if (active) setMembers(items);
    }).catch(() => {
      if (active) setMembers([]);
    });
    return () => {
      active = false;
    };
  }, [isTeamWorkspace, open, selectedWorkspaceId]);

  const selectWorkspace = (workspaceId) => {
    setSelectedWorkspaceId(workspaceId);
    setOpen(false);
    if (onSelect) onSelect();
  };

  const submitWorkspace = async (event) => {
    event.preventDefault();
    const name = newName.trim();
    if (!name) return;

    setBusy(true);
    try {
      const workspace = await createWorkspace(user.id, { name });
      await reloadWorkspaces();
      setSelectedWorkspaceId(workspace.id);
      setNewName('');
      showToast({ title: 'Workspace dibuat', message: name });
    } catch (error) {
      showToast({ title: 'Gagal membuat workspace', message: error.message, type: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const submitInvite = async (event) => {
    event.preventDefault();
    if (!isTeamWorkspace || !inviteEmail.trim()) return;

    setBusy(true);
    try {
      await addWorkspaceMember(selectedWorkspaceId, inviteEmail, inviteRole);
      setInviteEmail('');
      setMembers(await fetchWorkspaceMembers(selectedWorkspaceId));
      showToast({ title: 'Member ditambahkan', message: inviteEmail });
    } catch (error) {
      showToast({ title: 'Gagal menambahkan member', message: error.message, type: 'error' });
    } finally {
      setBusy(false);
    }
  };

  if (collapsed) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-center justify-between gap-2 rounded-md border border-line bg-surface2 px-2.5 py-2 text-left text-sm text-textPrimary hover:bg-surface3"
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/15 text-primary">
            <Users size={15} />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-medium">{selectedWorkspace?.name || 'Personal'}</span>
            <span className="block truncate text-[11px] text-textSecondary">{isTeamWorkspace ? 'Team workspace' : 'Personal task'}</span>
          </span>
        </span>
        <ChevronDown size={15} className="shrink-0 text-textSecondary" />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-11 z-50 overflow-hidden rounded-md border border-line bg-cardBg shadow-soft">
          <div className="max-h-56 overflow-y-auto p-1.5">
            {visibleWorkspaces.map((workspace) => (
              <button
                key={workspace.id}
                type="button"
                onClick={() => selectWorkspace(workspace.id)}
                className="flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm text-textSecondary hover:bg-surface2 hover:text-textPrimary"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{workspace.name}</span>
                  <span className="block text-[11px]">{workspace.isPersonal ? 'Private' : workspace.role}</span>
                </span>
                {workspace.id === selectedWorkspaceId && <Check size={15} className="text-primary" />}
              </button>
            ))}
            {loading && (
              <div className="flex items-center gap-2 px-2.5 py-2 text-xs text-textSecondary">
                <Loader2 size={14} className="animate-spin" />
                Memuat workspace...
              </div>
            )}
          </div>

          <form onSubmit={submitWorkspace} className="border-t border-line p-2">
            <div className="flex gap-1.5">
              <input
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
                placeholder="Workspace baru"
                className="min-w-0 flex-1 rounded-md border border-line bg-surface2 px-2 py-1.5 text-xs text-textPrimary outline-none focus:border-primary"
              />
              <button
                disabled={busy || !newName.trim()}
                className="rounded-md bg-primary px-2 text-white disabled:opacity-50"
                aria-label="Buat workspace"
              >
                <Plus size={14} />
              </button>
            </div>
          </form>

          {isTeamWorkspace && (
            <form onSubmit={submitInvite} className="border-t border-line p-2">
              <p className="mb-2 text-[11px] font-medium uppercase text-textSecondary">Invite member</p>
              <div className="space-y-1.5">
                <input
                  value={inviteEmail}
                  onChange={(event) => setInviteEmail(event.target.value)}
                  type="email"
                  placeholder="email@team.com"
                  className="w-full rounded-md border border-line bg-surface2 px-2 py-1.5 text-xs text-textPrimary outline-none focus:border-primary"
                />
                <div className="flex gap-1.5">
                  <select
                    value={inviteRole}
                    onChange={(event) => setInviteRole(event.target.value)}
                    className="min-w-0 flex-1 rounded-md border border-line bg-surface2 px-2 py-1.5 text-xs text-textPrimary outline-none focus:border-primary"
                  >
                    {roleOptions.map((role) => (
                      <option key={role.value} value={role.value}>{role.label}</option>
                    ))}
                  </select>
                  <button
                    disabled={busy || !inviteEmail.trim()}
                    className="inline-flex items-center gap-1 rounded-md bg-primary px-2 py-1.5 text-xs font-medium text-white disabled:opacity-50"
                  >
                    <UserPlus size={13} />
                    Invite
                  </button>
                </div>
              </div>
              {members.length > 0 && (
                <div className="mt-2 space-y-1">
                  {members.slice(0, 4).map((member) => (
                    <div key={member.id} className="flex items-center justify-between gap-2 rounded-md bg-surface2 px-2 py-1.5 text-[11px]">
                      <span className="truncate text-textPrimary">{member.full_name || member.user_id.slice(0, 8)}</span>
                      <span className="shrink-0 text-textSecondary">{member.role}</span>
                    </div>
                  ))}
                </div>
              )}
            </form>
          )}
        </div>
      )}
    </div>
  );
}
