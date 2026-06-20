import { useEffect } from 'react';
import { Modal, Button, Form, Row, Col } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

/**
 * fields: [{ name, label, type, options?, placeholder?, col?, required?, step?, help? }]
 *   type: text | number | email | textarea | select | checkbox | date
 */
export default function CrudFormModal({
  show,
  title,
  fields,
  schema,
  initialValues = {},
  onSubmit,
  onCancel,
  saving,
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: schema ? zodResolver(schema) : undefined, defaultValues: initialValues });

  useEffect(() => {
    if (show) reset(initialValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);

  return (
    <Modal show={show} onHide={onCancel} centered size="lg">
      <Form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Modal.Header closeButton>
          <Modal.Title className="h5">{title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row className="g-3">
            {fields.map((f) => (
              <Col xs={12} md={f.col || 6} key={f.name}>
                {f.type === 'checkbox' ? (
                  <Form.Check
                    type="switch"
                    label={f.label}
                    {...register(f.name)}
                    isInvalid={!!errors[f.name]}
                  />
                ) : (
                  <Form.Group>
                    <Form.Label className="small fw-semibold">
                      {f.label} {f.required && <span className="text-danger">*</span>}
                    </Form.Label>
                    {f.type === 'select' ? (
                      <Form.Select {...register(f.name)} isInvalid={!!errors[f.name]}>
                        <option value="">— select —</option>
                        {(f.options || []).map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </Form.Select>
                    ) : f.type === 'textarea' ? (
                      <Form.Control
                        as="textarea"
                        rows={2}
                        placeholder={f.placeholder}
                        {...register(f.name)}
                        isInvalid={!!errors[f.name]}
                      />
                    ) : (
                      <Form.Control
                        type={f.type || 'text'}
                        step={f.step}
                        placeholder={f.placeholder}
                        {...register(f.name)}
                        isInvalid={!!errors[f.name]}
                      />
                    )}
                    {f.help && <Form.Text muted>{f.help}</Form.Text>}
                    <Form.Control.Feedback type="invalid">
                      {errors[f.name]?.message}
                    </Form.Control.Feedback>
                  </Form.Group>
                )}
              </Col>
            ))}
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" onClick={onCancel} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="success" disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
