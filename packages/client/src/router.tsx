import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Spin } from 'antd';
import BaseLayout from '@/layouts/BaseLayout';
import useAppStore from '@/stores/useAppStore';

const Dashboard = lazy(() => import('@/features/dashboard'));
const Models = lazy(() => import('@/features/models'));
const Evaluation = lazy(() => import('@/features/evaluation'));
const Datasets = lazy(() => import('@/features/datasets'));
const System = lazy(() => import('@/features/system'));
const Login = lazy(() => import('@/features/login'));
const NotFound = lazy(() => import('@/features/not-found'));
const Forbidden = lazy(() => import('@/features/forbidden'));

function LazyLoad({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div style={{ display: 'flex', justifyContent: 'center', padding: 128 }}>
          <Spin size="large" />
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

/** 路由权限守卫 */
function AuthGuard({ children, permission }: { children: ReactNode; permission?: string }) {
  const { token, checkPermission } = useAppStore.getState();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (permission && !checkPermission(permission)) {
    return <Navigate to="/403" replace />;
  }

  return <>{children}</>;
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <LazyLoad>
        <Login />
      </LazyLoad>
    ),
  },
  {
    path: '/',
    element: <BaseLayout />,
    children: [
      {
        index: true,
        element: (
          <AuthGuard permission="dashboard">
            <LazyLoad>
              <Dashboard />
            </LazyLoad>
          </AuthGuard>
        ),
      },
      {
        path: 'models',
        element: (
          <AuthGuard permission="model:read">
            <LazyLoad>
              <Models />
            </LazyLoad>
          </AuthGuard>
        ),
      },
      {
        path: 'evaluation',
        element: (
          <AuthGuard permission="evaluation:read">
            <LazyLoad>
              <Evaluation />
            </LazyLoad>
          </AuthGuard>
        ),
      },
      {
        path: 'datasets',
        element: (
          <AuthGuard permission="dataset:read">
            <LazyLoad>
              <Datasets />
            </LazyLoad>
          </AuthGuard>
        ),
      },
      {
        path: 'system',
        element: (
          <AuthGuard permission="system:read">
            <LazyLoad>
              <System />
            </LazyLoad>
          </AuthGuard>
        ),
      },
    ],
  },
  {
    path: '/403',
    element: (
      <LazyLoad>
        <Forbidden />
      </LazyLoad>
    ),
  },
  {
    path: '/404',
    element: (
      <LazyLoad>
        <NotFound />
      </LazyLoad>
    ),
  },
  {
    path: '*',
    element: <Navigate to="/404" replace />,
  },
]);
