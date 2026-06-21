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

  // Send only the editable fields (never _id/timestamps), with numbers coerced.
  const onSubmit = (v) =>
    mut.mutate({
      businessName: v.businessName,
      phone: v.phone,
      email: v.email,
      currency: v.currency,
      address: v.address,
      taxRate: Number(v.taxRate) || 0,
      lowStockThreshold: Number(v.lowStockThreshold) || 0,
      invoicePrefix: v.invoicePrefix,
      purchasePrefix: v.purchasePrefix,
      orderPrefix: v.orderPrefix,
      autoApproveAdmin: !!v.autoApproveAdmin,
      blockOversell: !!v.blockOversell,
    });

  if (isLoading) return <LoadingState />;

  return (
    <>
      <PageHeader title="Settings" subtitle="Business configuration" />
      <Form onSubmit={handleSubmit(onSubmit)}>
        <Card className="mb-3">
          <div className="mt-card-head"><p className="mt-card-title">Business</p></div>
          <Card.Body>
            <Row className="g-3">
              <Col md={6}><Form.Label className="form-label">Business Name</Form.Label><Form.Control {...register('businessName')} /></Col>
              <Col md={6}><Form.Label className="form-label">Phone</Form.Label><Form.Control {...register('phone')} /></Col>
              <Col md={6}><Form.Label className="form-label">Email</Form.Label><Form.Control type="email" {...register('email')} /></Col>
              <Col md={6}><Form.Label className="form-label">Currency</Form.Label><Form.Control {...register('currency')} /></Col>
              <Col md={12}><Form.Label className="form-label">Address</Form.Label><Form.Control {...register('address')} /></Col>
            </Row>
          </Card.Body>
        </Card>

        <Card className="mb-3">
          <div className="mt-card-head"><p className="mt-card-title">Operations</p></div>
          <Card.Body>
            <Row className="g-3">
              <Col md={4}><Form.Label className="form-label">Default Tax %</Form.Label><Form.Control type="number" step="0.01" {...register('taxRate')} /></Col>
              <Col md={4}><Form.Label className="form-label">Low Stock Threshold</Form.Label><Form.Control type="number" {...register('lowStockThreshold')} /></Col>
              <Col md={4}><Form.Label className="form-label">Invoice Prefix</Form.Label><Form.Control {...register('invoicePrefix')} /></Col>
              <Col md={4}><Form.Label className="form-label">Purchase Prefix</Form.Label><Form.Control {...register('purchasePrefix')} /></Col>
              <Col md={4}><Form.Label className="form-label">Order Prefix</Form.Label><Form.Control {...register('orderPrefix')} /></Col>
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
