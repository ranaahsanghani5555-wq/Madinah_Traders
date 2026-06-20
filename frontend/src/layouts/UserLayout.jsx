import DashboardLayout from './DashboardLayout.jsx';
import { userNav } from '../components/navConfig.js';

export default function UserLayout() {
  return <DashboardLayout nav={userNav} title="Employee Panel" />;
}
