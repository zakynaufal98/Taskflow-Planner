import { useParams } from 'react-router-dom';
import TaskForm from '../../components/task/TaskForm';
import { usePageData } from '../../hooks/usePageData';
import { getTask } from '../../services/taskService';
import { ErrorText, PageLoader } from '../dashboard/DashboardPage';

export default function EditTaskPage() {
  const { id } = useParams();
  const { data: task, loading, error } = usePageData((user) => getTask(user.id, id), [id]);

  if (loading) return <PageLoader />;
  if (error) return <ErrorText error={error} />;

  return (
    <div>
      <h2 className="mb-5 text-xl font-bold text-textPrimary">Edit Task</h2>
      <TaskForm initialValues={task} taskId={id} />
    </div>
  );
}
