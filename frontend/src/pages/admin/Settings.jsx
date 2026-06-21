import { useEffect } from 'react';
import { Card, Form, Row, Col, Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader.jsx';
import { LoadingState } from '../../components/States.jsx';
import { settingsApi } from '../../api/resources.js';
import { apiError } from '../../api/client.js';

export default function Settings() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['settings'], queryFn: () => settingsApi.get() });
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    if (data) reset(data);
  }, [data, reset]);

  const mut = useMutation({
    mutationFn: (v) => settingsApi.update(v),
    onSuccess: () => { toast.success('Settings saved'); qc.invalidateQueries({ queryKey: ['settings'] }); },
    onError: (e) => toast.error(apiError(e)),
  });

  if (isLoading) return <LoadingState />;

  return (
    <>
      <PageHeader title="Settings" subtitle="Business configuration" />
      <Form onSubmit={handleSubmit((v) => mut.mutate(v))}>
        <Card className="mb-3">
          <div className="mt-card-head"><p className="mt-card-title">Business</p></div>
          <Card.Body>
            <Row className="g-3">
              <Col md={6}><Form.Label className="small fw-semibold">Business Name</Form.Label><Form.Control {...register('businessName')} /></Col>
              <Col md={6}><Form.Label className="small fw-semibold">Phone</Form.Label><Form.Control {...register('phone')} /></Col>
              <Col md={6}><Form.Label className="small fw-semibold">Email</Form.Label><Form.Control type="email" {...register('email')} /></Col>
              <Col md={6}><Form.Label className="small fw-semibold">Currency</Form.Label><Form.Control {...register('currency')} /></Col>
              <Col md={12}><Form.Label className="small fw-semibold">Address</Form.Label><Form.Control {...register('address')} /></Col>
            </Row>
          </Card.Body>
        </Card>

        <Card className="mb-3">
          <div className="mt-card-head"><p className="mt-card-title">Operations</p></div>
          <Card.Body>
            <Row className="g-3">
              <Col md={4}><Form.Label className="small fw-semibold">Default Tax %</Form.Label><Form.Control type="number" step="0.01" {...register('taxRate')} /></Col>
              <Col md={4}><Form.Label className="small fw-semibold">Low Stock Threshold</Form.Label><Form.Control type="number" {...register('lowStockThreshold')} /></Col>
              <Col md={4}><Form.Label className="small fw-semibold">Invoice Prefix</Form.Label><Form.Control {...register('invoicePrefix')} /></Col>
              <Col md={4}><Form.Label className="small fw-semibold">Purchase Prefix</Form.Label><Form.Control {...register('purchasePrefix')} /></Col>
              <Col md={4}><Form.Label className="small fw-semibold">Order Prefix</Form.Label><Form.Control {...register('orderPrefix')} /></Col>
            </Row>
            <hr />
            <Form.Check type="switch" className="mb-2" label="Auto-approve admin entries (admin submissions take effect immediately)" {...register('autoApproveAdmin')} />
            <Form.Check type="switch" label="Block sales above available stock (oversell protection)" {...register('blockOversell')} />
          </Card.Body>
        </Card>

        <Button type="submit" variant="success" disabled={mut.isPending}>
          {mut.isPending ? 'Saving…' : 'Save Settings'}
        </Button>
      </Form>
    </>
  );
}
