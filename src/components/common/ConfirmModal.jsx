import { Modal, Button } from 'react-bootstrap';

export default function ConfirmModal({
  show,
  onHide,
  onConfirm,
  title = '確認',
  message = '確定要執行此操作嗎？',
  confirmText = '確定',
  cancelText = '取消',
  variant = 'danger',
}) {
  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{message}</Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          {cancelText}
        </Button>
        <Button variant={variant} onClick={onConfirm}>
          {confirmText}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
