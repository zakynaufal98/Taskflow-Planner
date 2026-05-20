import { useSearchParams } from 'react-router-dom';
import TaskForm from '../../components/task/TaskForm';
import { useWorkspace } from '../../context/WorkspaceContext';
import { getCurrentMonth, getCurrentYear } from '../../utils/dateHelpers';

export default function AddTaskPage() {
  const [params] = useSearchParams();
  const { selectedWorkspaceId } = useWorkspace();
  const prefill = {
    task_type: params.get('type') || 'daily',
    target_month: Number(params.get('month')) || getCurrentMonth(),
    target_year: Number(params.get('year')) || getCurrentYear(),
    workspace_id: selectedWorkspaceId
  };

  return (
    <div>
      <h2 className="mb-5 text-xl font-bold text-textPrimary">Tambah Task</h2>
      <TaskForm initialValues={prefill} />
    </div>
  );
}
