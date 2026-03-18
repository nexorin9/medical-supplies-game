const path = require('path');
const { getDepartmentStats, getTurnoverRate, getPopularSupplies, getUsageFrequency, getOverallStats } = require('./stats');

/**
 * 运行测试
 */
function runTests() {
  console.log('=== 测试统计分析模块 ===\n');

  // 测试 1: 科室统计
  console.log('测试 1: 科室使用统计');
  const deptStats = getDepartmentStats();
  console.log(`- 科室数量: ${deptStats.length}`);
  deptStats.forEach(stat => {
    console.log(`  ${stat.department}: ${stat.useCount} 次, ${stat.totalQuantity} 件, ¥${stat.totalAmount}`);
  });
  console.log();

  // 测试 2: 周转率
  console.log('测试 2: 耗材周转率');
  const turnover = getTurnoverRate();
  console.log(`- ${turnover.description}`);
  console.log();

  // 测试 3: 热门耗材
  console.log('测试 3: 热门耗材排名');
  const popular = getPopularSupplies(5);
  popular.forEach((item, index) => {
    console.log(`${index + 1}. ${item.name} (${item.totalQuantity} 件, ¥${item.totalAmount})`);
  });
  console.log();

  // 测试 4: 使用频率
  console.log('测试 4: 使用频率统计');
  const usage = getUsageFrequency();
  console.log(`- 月度记录: ${usage.monthly.length} 个月份`);
  console.log(`- 科室记录: ${usage.byDepartment.length} 个科室`);
  console.log(`- 手术类型: ${usage.bySurgery.length} 种手术`);
  console.log();

  // 测试 5: 综合统计
  console.log('测试 5: 综合统计报告');
  const overall = getOverallStats();
  console.log(`- 记录总数: ${overall.summary.totalRecords}`);
  console.log(`- 独特耗材: ${overall.summary.uniqueSupplies}`);
  console.log(`- 总数量: ${overall.summary.totalQuantity}`);
  console.log(`- 总金额: ${overall.summary.totalAmount}`);
  console.log(`- 科室数: ${overall.summary.departmentCount}`);
  console.log();

  console.log('=== 测试完成 ===');
}

module.exports = {
  getDepartmentStats,
  getTurnoverRate,
  getPopularSupplies,
  getUsageFrequency,
  getOverallStats,
  runTests
};
