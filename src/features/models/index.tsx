import { Button, Space, Table, Tag, type TableProps } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import type { ModelInfo } from '@/types';

const columns: TableProps<ModelInfo>['columns'] = [
  { title: '模型名称', dataIndex: 'name', key: 'name' },
  { title: '版本', dataIndex: 'version', key: 'version' },
  { title: '框架', dataIndex: 'framework', key: 'framework' },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    render: (status: string) => {
      const colorMap: Record<string, string> = {
        ready: 'green',
        training: 'blue',
        deployed: 'purple',
        draft: 'default',
        archived: 'red',
      };
      return <Tag color={colorMap[status]}>{status}</Tag>;
    },
  },
  { title: '创建人', dataIndex: 'creator', key: 'creator' },
  { title: '更新时间', dataIndex: 'updatedAt', key: 'updatedAt' },
  {
    title: '操作',
    key: 'action',
    render: () => (
      <Space>
        <a>编辑</a>
        <a>评测</a>
        <a style={{ color: 'red' }}>删除</a>
      </Space>
    ),
  },
];

function Models() {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2>模型管理</h2>
        <Button type="primary" icon={<PlusOutlined />}>
          新建模型
        </Button>
      </div>
      <Table<ModelInfo>
        columns={columns}
        dataSource={[]}
        locale={{ emptyText: '暂无模型数据' }}
        rowKey="id"
      />
    </div>
  );
}

export default Models;
