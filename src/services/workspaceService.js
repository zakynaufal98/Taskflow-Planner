import { supabase } from '../lib/supabaseClient';

export const PERSONAL_WORKSPACE_ID = 'personal';

export function personalWorkspace(user) {
  return {
    id: PERSONAL_WORKSPACE_ID,
    name: 'Personal',
    description: 'Task pribadi',
    role: 'owner',
    isPersonal: true,
    members: [],
    owner_id: user?.id || null
  };
}

export async function fetchWorkspaces(userId) {
  const { data, error } = await supabase
    .from('workspace_members')
    .select('role, workspaces(id, name, description, owner_id, created_at)')
    .eq('user_id', userId);

  if (error) {
    if (error.code === '42P01' || error.code === '42703') return [];
    throw error;
  }

  return (data || [])
    .filter((item) => item.workspaces)
    .map((item) => ({ ...item.workspaces, role: item.role, isPersonal: false }));
}

export async function createWorkspace(userId, payload) {
  const { data: workspace, error } = await supabase
    .from('workspaces')
    .insert({
      name: payload.name.trim(),
      description: payload.description || '',
      owner_id: userId
    })
    .select()
    .single();
  if (error) throw error;

  const { error: memberError } = await supabase.from('workspace_members').insert({
    workspace_id: workspace.id,
    user_id: userId,
    role: 'owner'
  });
  if (memberError) throw memberError;

  return { ...workspace, role: 'owner', isPersonal: false };
}

export async function fetchWorkspaceMembers(workspaceId) {
  if (!workspaceId || workspaceId === PERSONAL_WORKSPACE_ID) return [];

  const { data, error } = await supabase
    .from('workspace_members')
    .select('id, role, user_id, created_at')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: true });

  if (error) {
    if (error.code === '42P01' || error.code === '42703') return [];
    throw error;
  }

  const userIds = (data || []).map((item) => item.user_id);
  const { data: profiles } = userIds.length
    ? await supabase.from('profiles').select('id, full_name, avatar_url').in('id', userIds)
    : { data: [] };
  const profileMap = new Map((profiles || []).map((profile) => [profile.id, profile]));

  return (data || []).map((item) => ({
    ...item,
    full_name: profileMap.get(item.user_id)?.full_name || '',
    avatar_url: profileMap.get(item.user_id)?.avatar_url || ''
  }));
}

export async function addWorkspaceMember(workspaceId, email, role = 'member') {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) throw new Error('Email member wajib diisi.');

  const { data: userId, error: lookupError } = await supabase.rpc('get_user_id_by_email', {
    email_input: normalizedEmail
  });
  if (lookupError) throw lookupError;
  if (!userId) throw new Error('User dengan email tersebut belum terdaftar.');

  const { data, error } = await supabase
    .from('workspace_members')
    .upsert({ workspace_id: workspaceId, user_id: userId, role }, { onConflict: 'workspace_id,user_id' })
    .select()
    .single();
  if (error) throw error;
  return data;
}
