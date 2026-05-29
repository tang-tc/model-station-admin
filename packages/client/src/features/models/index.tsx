import { usePermission } from '@/hooks/usePermission';
import { ModelsProd } from './components/prod/ModelPage';
import { ModelsTest } from './components/test/ModelPage';

/**
 * 模型管理入口：按当前环境分发组件。
 *
 * - currentEnv = test  → 测试版（实验列 + 批量对比 + 警告条）
 * - currentEnv = prod → 正式版（稳定功能）
 */
function Models() {
  const { currentEnv } = usePermission();

  if (currentEnv === 'test') {
    return <ModelsTest />;
  }

  return <ModelsProd />;
}

export default Models;
