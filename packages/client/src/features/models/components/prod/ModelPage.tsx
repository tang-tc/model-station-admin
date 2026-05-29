import { Button, Space, Table, Tag, type TableProps } from 'antd';
import { PlusOutlined, ExportOutlined, PlayCircleOutlined } from '@ant-design/icons';
import { Permission } from '@/components/Permission';
import type { ModelInfo } from '@/types';

// ==================== 正式环境：稳定版 ====================

const columns: TableProps<ModelInfo>['columns'] = [
  { title: '模型名称', dataIndex: 'name', key: 'name' },
  { title: '版本', dataIndex: 'version', key: 'version' },
  { title: '框架', dataIndex: 'framework', key: 'framework' },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    render: (status: string) => {
      const map: Record<string, string> = {
        ready: 'green', training: 'blue', deployed: 'purple',
        draft: 'default', archived: 'red',
      };
      return <Tag color={map[status]}>{status}</Tag>;
    },
  },
  { title: '创建人', dataIndex: 'creator', key: 'creator' },
  { title: '更新时间', dataIndex: 'updatedAt', key: 'updatedAt' },
  {
    title: '操作',
    key: 'action',
    render: () => (
      <Space>
        {/* 操作级权限控制 */}
        <Permission code="model:write">
          <a>编辑</a>
        </Permission>
        <Permission code="model:write">
          <a>
            <PlayCircleOutlined /> 评测
          </a>
        </Permission>
        <Permission code="model:delete">
          <a style={{ color: 'red' }}>删除</a>
        </Permission>
      </Space>
    ),
  },
];

const mockData: ModelInfo[] = [
  { id: '1', name: 'GPT-4o-Mini', version: 'v2.3.0', framework: 'PyTorch', status: 'deployed', createdAt: '2025-12-01', updatedAt: '2026-05-20', creator: '张三' },
  { id: '2', name: 'CLIP-ViT-L', version: 'v1.0.0', framework: 'TensorFlow', status: 'ready', createdAt: '2026-01-15', updatedAt: '2026-05-18', creator: '李四' },
  { id: '3', name: 'BERT-Chinese', version: 'v3.1.2', framework: 'PyTorch', status: 'training', createdAt: '2026-03-10', updatedAt: '2026-05-22', creator: '王五' },
];

export function ModelsProd() {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2>模型管理</h2>
        <Space>
          <Permission code="model:export">
            <Button icon={<ExportOutlined />}>导出</Button>
          </Permission>
          <Permission code="model:write">
            <Button type="primary" icon={<PlusOutlined />}>
              新建模型
            </Button>
          </Permission>
        </Space>
      </div>

      <Table<ModelInfo>
        columns={columns}
        dataSource={mockData}
        rowKey="id"
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }}
      />
    </div>
  );
}
