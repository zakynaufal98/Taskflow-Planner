import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CATEGORIES, PRIORITIES, STATUSES, TASK_TYPES } from '../../data/constants';
import { createTask, defaultTaskValues, updateTask } from '../../services/taskService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { fetchWorkspaceMembers, PERSONAL_WORKSPACE_ID } from '../../services/workspaceService';

const fieldClass = 'w-full rounded-md border border-line bg-surface2 px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20';

export default function TaskForm({ initialValues, taskId, onCancel, onSaved, variant = 'page' }) {
  const { user } = useAuth();
  const { selectedWorkspace, workspaces } = useWorkspace();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [values, setValues] = useState(defaultTaskValues({
    workspace_id: selectedWorkspace?.id || PERSONAL_WORKSPACE_ID,
    visibility: selectedWorkspace?.isPersonal ? 'private' : 'team',
    ...initialValues
  }));
  const [members, setMembers] = useState([]);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const isEdit = Boolean(taskId);
  const isTeamTask = values.workspace_id && values.workspace_id !== PERSONAL_WORKSPACE_ID;
  const workspaceOptions = workspaces.length ? workspaces : [selectedWorkspace];

  const requiredReady = useMemo(() => values.title.trim() && values.task_type && values.priority && values.status, [values]);

  const update = (key, value) => setValues((current) => ({ ...current, [key]: value }));

  useEffect(() => {
    let active = true;
    fetchWorkspaceMembers(values.workspace_id).then((items) => {
      if (active) setMembers(items);
    });
    return () => {
      active = false;
    };
  }, [values.workspace_id]);

  const updateWorkspace = (workspaceId) => {
    const nextWorkspace = workspaceOptions.find((workspace) => workspace.id === workspaceId);
    setValues((current) => ({
      ...current,
      workspace_id: workspaceId,
      visibility: nextWorkspace?.isPersonal ? 'private' : 'team',
      assignee_id: ''
    }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!values.title.trim()) nextErrors.title = 'Title wajib diisi.';
    if (!values.task_type) nextErrors.task_type = 'Task type wajib dipilih.';
    if (!values.priority) nextErrors.priority = 'Priority wajib dipilih.';
    if (!values.status) nextErrors.status = 'Status wajib dipilih.';
    if (Number(values.progress) < 0 || Number(values.progress) > 100) nextErrors.progress = 'Progress harus 0 sampai 100.';
    if (values.start_date && values.due_date && values.due_date < values.start_date) nextErrors.due_date = 'Due date tidak boleh lebih awal dari start date.';
    if (values.target_month && (Number(values.target_month) < 1 || Number(values.target_month) > 12)) nextErrors.target_month = 'Target month harus 1 sampai 12.';
    if (values.target_year && Number(values.target_year) < 2000) nextErrors.target_year = 'Target year tidak valid.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = {
        ...values,
        title: values.title.trim(),
        target_month: values.target_month ? Number(values.target_month) : null,
        target_year: values.target_year ? Number(values.target_year) : null,
        progress: Number(values.progress)
      };
      const saved = isEdit ? await updateTask(user.id, taskId, payload) : await createTask(user.id, payload);
      showToast({ title: isEdit ? 'Task diperbarui' : 'Task dibuat', message: saved.title });
      window.dispatchEvent(new Event('taskflow:tasks-changed'));
      if (onSaved) onSaved(saved);
      else navigate(`/tasks/${saved.id}`);
    } catch (error) {
      showToast({ title: 'Gagal menyimpan task', message: error.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className={variant === 'modal' ? 'space-y-5' : 'mx-auto max-w-4xl rounded-xl border border-line bg-cardBg p-5 card-top-highlight'}>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-textSecondary">Title</label>
          <input value={values.title} onChange={(event) => update('title', event.target.value)} className={fieldClass} placeholder="Contoh: Persiapan kegiatan bulan Maret" />
          {errors.title && <p className="mt-1 text-xs text-danger">{errors.title}</p>}
        </div>
        <div className="md:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-textSecondary">Description</label>
          <textarea value={values.description || ''} onChange={(event) => update('description', event.target.value)} rows={4} className={fieldClass} placeholder="Detail singkat task..." />
        </div>
        <Select label="Task Type" value={values.task_type} onChange={(value) => update('task_type', value)} options={TASK_TYPES} error={errors.task_type} />
        <Select label="Priority" value={values.priority} onChange={(value) => update('priority', value)} options={PRIORITIES} error={errors.priority} />
        <Select label="Workspace" value={values.workspace_id} onChange={updateWorkspace} options={workspaceOptions.map((workspace) => ({ value: workspace.id, label: workspace.name }))} />
        <Select label="Visibility" value={values.visibility} onChange={(value) => update('visibility', value)} options={[{ value: 'private', label: 'Private' }, { value: 'team', label: 'Team' }]} />
        {isTeamTask && (
          <Select
            label="Assignee"
            value={values.assignee_id || ''}
            onChange={(value) => update('assignee_id', value)}
            options={[{ value: '', label: 'Belum di-assign' }, ...members.map((member) => ({ value: member.user_id, label: member.full_name || member.user_id.slice(0, 8) }))]}
          />
        )}
        <Select label="Category" value={values.category} onChange={(value) => update('category', value)} options={CATEGORIES} />
        <Select label="Status" value={values.status} onChange={(value) => update('status', value)} options={STATUSES} error={errors.status} />
        <Field label="Start Date" type="date" value={values.start_date || ''} onChange={(value) => update('start_date', value)} />
        <Field label="Due Date" type="date" value={values.due_date || ''} onChange={(value) => update('due_date', value)} error={errors.due_date} />
        <Field label="Target Month" type="number" min="1" max="12" value={values.target_month || ''} onChange={(value) => update('target_month', value)} error={errors.target_month} />
        <Field label="Target Year" type="number" min="2000" value={values.target_year || ''} onChange={(value) => update('target_year', value)} error={errors.target_year} />
        <div>
          <label className="mb-1.5 block text-xs font-medium text-textSecondary">Progress</label>
          <input type="range" min="0" max="100" value={values.progress} onChange={(event) => update('progress', event.target.value)} className="w-full accent-primary" />
          <input type="number" min="0" max="100" value={values.progress} onChange={(event) => update('progress', event.target.value)} className={`${fieldClass} mt-2`} />
          {errors.progress && <p className="mt-1 text-xs text-danger">{errors.progress}</p>}
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-textSecondary">Progress Note</label>
          <textarea value={values.progress_note || ''} onChange={(event) => update('progress_note', event.target.value)} rows={4} className={fieldClass} placeholder="Catatan perkembangan..." />
        </div>
      </div>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel || (() => navigate(-1))} className="rounded-md border border-line px-4 py-2 text-sm font-medium text-textSecondary hover:bg-surface2 transition-colors">Batal</button>
        <button disabled={saving || !requiredReady} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primaryHover disabled:cursor-not-allowed disabled:opacity-60 transition-colors">
          {saving ? 'Menyimpan...' : 'Simpan Task'}
        </button>
      </div>
    </form>
  );
}

function Field({ label, value, onChange, error, ...props }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-textSecondary">{label}</label>
      <input {...props} value={value} onChange={(event) => onChange(event.target.value)} className={fieldClass} />
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
    </div>
  );
}

function Select({ label, value, onChange, options, error }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-textSecondary">{label}</label>
      <select value={value || ''} onChange={(event) => onChange(event.target.value)} className={fieldClass}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
    </div>
  );
}
