import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Spin } from 'antd';
import BaseLayout from '@/layouts/BaseLayout';

const Dashboard = lazy(() => import('@/features/dashboard'));
const Models = lazy(() => import('@/features/models'));
const Evaluation = lazy(() => import('@/features/evaluation'));
const Datasets = lazy(() => import('@/features/datasets'));
const System = lazy(() => import('@/features/system'));
const Login = lazy(() => import('@/features/login'));
const NotFound = lazy(() => import('@/features/not-found'));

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
          <LazyLoad>
            <Dashboard />
          </LazyLoad>
        ),
      },
      {
        path: 'models',
        element: (
          <LazyLoad>
            <Models />
          </LazyLoad>
        ),
      },
      {
        path: 'evaluation',
        element: (
          <LazyLoad>
            <Evaluation />
          </LazyLoad>
        ),
      },
      {
        path: 'datasets',
        element: (
          <LazyLoad>
            <Datasets />
          </LazyLoad>
        ),
      },
      {
        path: 'system',
        element: (
          <LazyLoad>
            <System />
          </LazyLoad>
        ),
      },
    ],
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
