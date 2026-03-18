// 故事模板定义

/**
 * 时间线节点
 */
export interface TimelineNode {
  stage: string;
  icon: string;
  description: string;
}

/**
 * 故事模板
 */
export interface StoryTemplate {
  id: string;
  name: string;
  description: string;
  style: string;
  timelineNodes: TimelineNode[];
  narrative: string;
}

/**
 * 故事生成结果
 */
export interface GeneratedStory {
  style: string;
  templateName: string;
  narrative: string;
  timeline: TimelineNode[];
  metadata: {
    generatedAt: string;
    suppliesId: string;
    surgeryId?: string;
  };
}

/**
 * 故事数据接口
 */
export interface StoryData {
  suppliesId: string;
  name: string;
  department: string;
  outDate: string;
  surgeryName: string;
  surgeon: string;
  patientId: string;
  outcome: string;
  surgeryDate?: string;
  batchNo?: string;
  quantity?: number;
  manufactureDate?: string;
  recipient?: string;
}

// 故事模板定义
export const templates: StoryTemplate[] = [
  {
    id: 'standard',
    name: '标准版',
    description: '客观、专业的医疗记录风格',
    style: 'standard',
    timelineNodes: [
      { stage: '入库', icon: '📦', description: '从工厂生产出厂，进入医院仓库' },
      { stage: '分配', icon: '➡️', description: '根据手术需求，分配到相关科室' },
      { stage: '手术', icon: '^\u0027', description: '在手术中被使用，发挥关键作用' },
      { stage: '随访', icon: '📊', description: '手术后的数据记录与分析' }
    ],
    narrative: '这是一段关于 {name} 的医疗记录。{name} 于 {outDate} 从 {department} 科室出库，参与了 {surgeryName} 手术。主刀医生 {surgeon} 在手术中使用了这件耗材，手术结果为 {outcome}。耗材在手术中表现良好，为手术的成功提供了保障。'
  },
  {
    id: 'humor',
    name: '幽默版',
    description: '轻松幽默的拟人化故事风格',
    style: 'humor',
    timelineNodes: [
      { stage: '入库', icon: '🏠', description: '耗材的人生起点 - 医院仓库' },
      { stage: '分配', icon: '💼', description: '耗材的"职业规划" - 调配到作战一线' },
      { stage: '手术', icon: '🦸', description: '耗材的高光时刻 - 援助主刀医生' },
      { stage: '随访', icon: '🏆', description: '耗材的荣耀时刻 - 战功记录' }
    ],
    narrative: '欢迎来到 {name} 的人生剧场！这位来自 {department} 科室的"战士"，于 {outDate} "入职"，随后立即被派往手术一线。在 {surgeryName} 手术中，{name} 与主刀医生 {surgeon} 配合默契，成功完成了任务！最终以 {outcome} 的佳绩载入史册。'
  },
  {
    id: 'medical',
    name: '医疗版',
    description: '严谨的医学专业风格',
    style: 'medical',
    timelineNodes: [
      { stage: '入库', icon: '🏥', description: '耗材进入医院物资管理系统' },
      { stage: '分配', icon: '📋', description: '耗材被分配至临床使用科室' },
      { stage: '手术', icon: '⚕️', description: '耗材在无菌环境下用于手术操作' },
      { stage: '随访', icon: '📈', description: '术后数据录入与质量追溯' }
    ],
    narrative: '耗材 {name} 的临床使用记录：于 {outDate} 在 {department} 科室完成出库操作。参与 {surgeryName} 手术，手术由 {surgeon} 主任医师主刀。手术过程顺利，{outcome}。耗材使用符合规范，术后数据已完整记录。'
  },
  {
    id: 'concise',
    name: '简洁版',
    description: '极简风格，快速阅读',
    style: 'concise',
    timelineNodes: [
      { stage: '入库', icon: 'arrow_right', description: '{outDate}' },
      { stage: '分配', icon: 'arrow_right', description: '科室: {department}' },
      { stage: '手术', icon: 'arrow_right', description: '{surgeryName}' },
      { stage: '随访', icon: 'arrow_right', description: '{outcome}' }
    ],
    narrative: '{name} | {department} | {outDate} | {surgeryName} | {surgeon} | {outcome}'
  },
  {
    id: 'detailed',
    name: '详细版',
    description: '详尽的 lifecycle 记录',
    style: 'detailed',
    timelineNodes: [
      { stage: '入库', icon: '📦', description: '生产日期: {manufactureDate}；入库日期: {outDate}；批次号: {batchNo}' },
      { stage: '分配', icon: '➡️', description: '出库科室: {department}；领用人: {recipient}；库存数量减少: {quantity}' },
      { stage: '手术', icon: '^\u0027', description: '手术名称: {surgeryName}；主刀: {surgeon}；患者: {patientId}；耗材使用: 正常' },
      { stage: '随访', icon: '📊', description: '手术结果: {outcome}；术后随访: 已完成；数据归档: 已完成' }
    ],
    narrative: '耗材 {name} (ID: {suppliesId}) 的完整生命周期：\n\n' +
      '1. 入库记录\n   - 入库日期: {outDate}\n   - 所属科室: {department}\n   - 批次信息: {batchNo}\n\n' +
      '2. 分配追踪\n   - 分配日期: {outDate}\n   - 领用科室: {department}\n   - 库存变化: -{quantity} 件\n\n' +
      '3. 手术时刻\n   - 手术名称: {surgeryName}\n   - 主刀医生: {surgeon}\n   - 患者编号: {patientId}\n   - 使用状态: 正常使用\n\n' +
      '4. 随访记录\n   - 手术结果: {outcome}\n   - 记录时间: {surgeryDate}\n   - 完整性: 数据完整'
  }
];

/**
 * 根据风格和数据生成故事
 */
export function generateStory(data: StoryData, style: string = 'standard'): GeneratedStory {
  const template = templates.find(t => t.style === style) || templates[0];

  // 数据填充
  const filledNarrative = template.narrative
    .replace('{name}', data.name || '耗材')
    .replace('{suppliesId}', data.suppliesId || 'N/A')
    .replace('{department}', data.department || '未知科室')
    .replace('{outDate}', data.outDate || '未知日期')
    .replace('{surgeryName}', data.surgeryName || '未知手术')
    .replace('{surgeon}', data.surgeon || '未知医生')
    .replace('{patientId}', data.patientId || '未知患者')
    .replace('{outcome}', data.outcome || '未知结果')
    .replace('{surgeryDate}', data.surgeryDate || '未知日期')
    .replace('{batchNo}', data.batchNo || 'N/A')
    .replace('{quantity}', String(data.quantity || 1))
    .replace('{manufactureDate}', data.manufactureDate || '未知')
    .replace('{recipient}', data.recipient || '未知');

  // 生成时间轴
  const timeline = template.timelineNodes.map(node => ({
    ...node,
    description: node.description
      .replace('{outDate}', data.outDate || '未知日期')
      .replace('{department}', data.department || '未知科室')
      .replace('{surgeryName}', data.surgeryName || '未知手术')
      .replace('{surgeryDate}', data.surgeryDate || '未知日期')
      .replace('{patientId}', data.patientId || '未知患者')
  }));

  return {
    style: template.style,
    templateName: template.name,
    narrative: filledNarrative,
    timeline: timeline,
    metadata: {
      generatedAt: new Date().toISOString(),
      suppliesId: data.suppliesId,
      surgeryId: data.surgeryId
    }
  };
}

/**
 * 获取所有故事模板
 */
export function getTemplates() {
  return templates.map(t => ({
    id: t.id,
    name: t.name,
    description: t.description,
    style: t.style
  }));
}

/**
 * 获取指定 ID 的模板
 */
export function getTemplateById(id: string): StoryTemplate | null {
  return templates.find(t => t.id === id) || null;
}
