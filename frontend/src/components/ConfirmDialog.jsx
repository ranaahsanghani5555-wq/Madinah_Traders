import { Modal, Button } from 'react-bootstrap';

export default function ConfirmDialog({
  show,
  title = 'Are you sure?',
  body = 'This action cannot be undone.',
  confirmText = 'Confirm',
  variant = 'danger',
  onConfirm,
  onCancel,
  loading,
}) {
  return (
    <Modal show={show} onHide={onCancel} centered>
      <Modal.Header closeButton>
        <Modal.Title className="h5">{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{body}</Modal.Body>
      <Modal.Footer>
        <Button variant="light" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button variant={variant} onClick={onConfirm} disabled={loading}>
          {loading ? 'Working…' : confirmText}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
