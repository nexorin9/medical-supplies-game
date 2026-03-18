const path = require('path');
const { parseInventory, parseSurgeryRecords } = require('./parser');
const {
  matchSuppliesWithSurgery,
  getDepartmentStats,
  getPopularSupplies
} = require('./matcher');

/**
 * 运行完整匹配测试
 */
function runTests() {
  const dataDir = path.join(__dirname, '../../data');

  console.log('=== 测试数据匹配引擎 ===\n');

  // 加载数据
  console.log('步骤 1: 加载数据文件');
  const suppliesPath = path.join(dataDir, 'sample-inventory.xlsx');
  const surgeriesPath = path.join(dataDir, 'sample-surgery-records.xlsx');

  const supplies = parseInventory(suppliesPath);
  const surgeries = parseSurgeryRecords(surgeriesPath);

  console.log(`- 耗材记录数: ${supplies.length}`);
  console.log(`- 手术记录数: ${surgeries.length}`);
  console.log();

  // 执行匹配
  console.log('步骤 2: 执行匹配');
  const result = matchSuppliesWithSurgery(supplies, surgeries);

  console.log(`- 匹配成功: ${result.matched.length} 条`);
  console.log(`- 耗材未匹配: ${result.unmatchedSupplies.length} 条`);
  console.log(`- 手术未匹配: ${result.unmatchedSurgeries.length} 条`);
  console.log();

  // 显示匹配示例
  if (result.matched.length > 0) {
    console.log('步骤 3: 匹配示例');
    console.log(JSON.stringify(result.matched[0], null, 2));
    console.log();
  }

  // 科室统计
  console.log('步骤 4: 科室使用统计');
  const deptStats = getDepartmentStats(result.matched);
  Object.values(deptStats).forEach(stat => {
    console.log(`- ${stat.department}: ${stat.count} 次使用, 总量 ${stat.totalQuantity}, 金额 ${stat.totalAmount}`);
  });
  console.log();

  // 热门耗材
  console.log('步骤 5: 热门耗材排名');
  const popular = getPopularSupplies(result.matched, 5);
  popular.forEach((item, index) => {
    console.log(`${index + 1}. ${item.name} (使用: ${item.count} 次, 科室: ${item.departmentCount})`);
  });
  console.log();

  console.log('=== 测试完成 ===');
}

module.exports = {
  matchSuppliesWithSurgery,
  getDepartmentStats,
  getPopularSupplies,
  runTests
};
