import { Card } from 'react-bootstrap';
import PageHeader from '../components/PageHeader.jsx';

export default function Placeholder({ title, phase }) {
  return (
    <>
      <PageHeader title={title} subtitle="Module" />
      <Card body className="text-center text-muted py-5">
        <div style={{ fontSize: 40 }}>🚧</div>
        <div className="mt-2">
          This screen is delivered in <strong>{phase}</strong>.
        </div>
      </Card>
    </>
  );
}
