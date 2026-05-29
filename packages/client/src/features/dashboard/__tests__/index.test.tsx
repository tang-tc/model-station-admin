import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Dashboard from '../index';

// Ant Design 的 Statistic 组件需要等待动画完成，防止 act warning
function renderDashboard() {
  return render(<Dashboard />);
}

describe('Dashboard', () => {
  it('renders page title', () => {
    renderDashboard();
    expect(screen.getByText('仪表盘')).toBeInTheDocument();
  });

  it('renders four stat cards', () => {
    renderDashboard();
    expect(screen.getByText('模型总数')).toBeInTheDocument();
    expect(screen.getByText('评测运行中')).toBeInTheDocument();
    expect(screen.getByText('数据集')).toBeInTheDocument();
    expect(screen.getByText('部署上线')).toBeInTheDocument();
  });

  it('displays model count', () => {
    renderDashboard();
    expect(screen.getByText('42')).toBeInTheDocument();
  });
});
