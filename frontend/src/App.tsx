import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import TasksPage from '@/features/tasks/pages/TasksPage';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background">
        <Routes>
          <Route path="/" element={<TasksPage />} />
        </Routes>
        <Toaster />
      </div>
    </Router>
  );
}

export default App;

