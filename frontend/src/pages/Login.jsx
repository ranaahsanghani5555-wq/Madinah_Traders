import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Navigate } from 'react-router-dom';
import { Form, Button, Card, Alert } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiError } from '../api/client.js';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

export default function Login() {
  const { login, isAuthenticated, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  if (!loading && isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin/dashboard' : '/app/dashboard'} replace />;
  }

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const user = await login(values);
      toast.success(`Welcome, ${user.name}`);
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/app/dashboard', { replace: true });
    } catch (err) {
      setServerError(apiError(err));
    }
  };

  return (
    <div className="mt-auth-wrap p-3">
      <Card className="mt-auth-card" style={{ width: 410, maxWidth: '100%' }}>
        <Card.Body className="p-4 p-md-5">
          <img
            src="/brand-icon.svg"
            width={64}
            height={64}
            alt="Madina Munawara Traders"
            className="d-block mx-auto mb-3"
            style={{ borderRadius: 18 }}
          />
          <h4 className="mt-brand text-center mb-1">Madina Munawara Traders</h4>
          <p className="text-muted text-center small mb-1">Kabuta · Machinery · Spares</p>
          <p className="text-muted text-center small mb-4" style={{ fontSize: '0.78rem' }}>Business Management System</p>

          {serverError && (
            <Alert variant="danger" className="py-2">
              {serverError}
            </Alert>
          )}

          <Form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                autoComplete="username"
                placeholder="admin@madinatraders.com"
                isInvalid={!!errors.email}
                {...register('email')}
              />
              <Form.Control.Feedback type="invalid">{errors.email?.message}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                isInvalid={!!errors.password}
                {...register('password')}
              />
              <Form.Control.Feedback type="invalid">
                {errors.password?.message}
              </Form.Control.Feedback>
            </Form.Group>

            <Button type="submit" variant="success" className="w-100" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </Form>

          <div className="mt-4 small text-muted border-top pt-3">
            <div className="fw-semibold mb-1">Demo accounts</div>
            <div>Admin: admin@madinatraders.com / Admin@123</div>
            <div>Employee: employee@madinatraders.com / User@123</div>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}
