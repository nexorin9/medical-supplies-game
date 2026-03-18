const path = require('path');
const { generateStory, getTemplates, getTemplateById } = require('./templates');

/**
 * 运行故事模板测试
 */
function runTests() {
  const testData = {
    suppliesId: 'S001',
    name: '心脏起搏器',
    department: '心内科',
    outDate: '2025-01-15',
    surgeryName: '冠状动脉搭桥术',
    surgeon: '张伟',
    patientId: 'P001',
    outcome: '成功',
    surgeryDate: '2025-01-15 09:00'
  };

  console.log('=== 测试故事模板生成引擎 ===\n');

  // 测试 1: 获取所有模板
  console.log('测试 1: 获取所有故事模板');
  const templates = getTemplates();
  console.log(`- 模板数量: ${templates.length}`);
  templates.forEach(t => {
    console.log(`  * ${t.name} (${t.style}) - ${t.description}`);
  });
  console.log();

  // 测试 2: 获取指定模板
  console.log('测试 2: 获取指定模板');
  const humorTemplate = getTemplateById('humor');
  console.log(`- 模板名称: ${humorTemplate?.name}`);
  console.log(`- 风格: ${humorTemplate?.style}`);
  console.log();

  // 测试 3: 生成不同风格的故事
  console.log('测试 3: 生成不同风格的故事');
  const styles = ['standard', 'humor', 'medical', 'concise', 'detailed'];
  styles.forEach(style => {
    console.log(`\n风格: ${style}`);
    const story = generateStory(testData, style);
    console.log(`- 模板: ${story.templateName}`);
    console.log(`- 叙事: ${story.narrative.substring(0, 80)}...`);
    console.log(`- 时间轴节点数: ${story.timeline.length}`);
  });
  console.log();

  // 测试 4: 详细故事示例
  console.log('测试 4: 详细风格故事示例');
  const detailedStory = generateStory(testData, 'detailed');
  console.log(detailedStory.narrative);
  console.log();

  console.log('=== 测试完成 ===');
}

module.exports = {
  generateStory,
  getTemplates,
  getTemplateById,
  runTests
};
