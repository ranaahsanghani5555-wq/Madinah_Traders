import DashboardLayout from './DashboardLayout.jsx';
import { adminNav } from '../components/navConfig.js';

export default function AdminLayout() {
  return <DashboardLayout nav={adminNav} title="Admin Panel" />;
}
