import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import TaskModal from '../components/task/TaskModal';

const TaskModalContext = createContext(null);

export function TaskModalProvider({ children }) {
  const [modal, setModal] = useState({ open: false, initialValues: {} });

  const openTaskModal = useCallback((initialValues = {}) => {
    setModal({ open: true, initialValues });
  }, []);

  const closeTaskModal = useCallback(() => {
    setModal((current) => ({ ...current, open: false }));
  }, []);

  const value = useMemo(() => ({ openTaskModal, closeTaskModal }), [openTaskModal, closeTaskModal]);

  return (
    <TaskModalContext.Provider value={value}>
      {children}
      <TaskModal open={modal.open} initialValues={modal.initialValues} onClose={closeTaskModal} />
    </TaskModalContext.Provider>
  );
}

export function useTaskModal() {
  const context = useContext(TaskModalContext);
  if (!context) throw new Error('useTaskModal must be used within TaskModalProvider');
  return context;
}
