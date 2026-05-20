import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { fetchWorkspaces, personalWorkspace, PERSONAL_WORKSPACE_ID } from '../services/workspaceService';

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const { user } = useAuth();
  const [workspaces, setWorkspaces] = useState([]);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState(PERSONAL_WORKSPACE_ID);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) {
      setWorkspaces([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const teamWorkspaces = await fetchWorkspaces(user.id);
      setWorkspaces([personalWorkspace(user), ...teamWorkspaces]);
    } catch {
      setWorkspaces([personalWorkspace(user)]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!workspaces.length) return;
    if (!workspaces.some((workspace) => workspace.id === selectedWorkspaceId)) {
      setSelectedWorkspaceId(PERSONAL_WORKSPACE_ID);
    }
  }, [selectedWorkspaceId, workspaces]);

  const selectedWorkspace = useMemo(
    () => workspaces.find((workspace) => workspace.id === selectedWorkspaceId) || workspaces[0] || personalWorkspace(user),
    [selectedWorkspaceId, user, workspaces]
  );

  const value = useMemo(() => ({
    loading,
    workspaces,
    selectedWorkspace,
    selectedWorkspaceId,
    setSelectedWorkspaceId,
    reloadWorkspaces: load
  }), [load, loading, selectedWorkspace, selectedWorkspaceId, workspaces]);

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error('useWorkspace must be used within WorkspaceProvider');
  return context;
}
