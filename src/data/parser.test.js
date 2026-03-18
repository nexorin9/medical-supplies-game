const fs = require('fs');
const path = require('path');
const { parseInventoryCSV, parseSurgeryRecordsCSV } = require('./parser');

/**
 * 测试解析功能
 */
function runTests() {
  const dataDir = path.join(__dirname, '../../data');

  console.log('=== 测试 Excel/CSV 数据解析 ===\n');

  // 测试 1: 解析耗材库存 Excel
  console.log('测试 1: 解析耗材库存 Excel');
  const inventoryPath = path.join(dataDir, 'sample-inventory.xlsx');
  const inventoryData = parseInventory(inventoryPath);
  console.log(`- 文件路径: ${inventoryPath}`);
  console.log(`- 解析记录数: ${inventoryData.length}`);
  if (inventoryData.length > 0) {
    console.log('- 示例记录:', JSON.stringify(inventoryData[0], null, 2));
  }
  console.log();

  // 测试 2: 解析手术记录 Excel
  console.log('测试 2: 解析手术记录 Excel');
  const surgeryPath = path.join(dataDir, 'sample-surgery-records.xlsx');
  const surgeryData = parseSurgeryRecords(surgeryPath);
  console.log(`- 文件路径: ${surgeryPath}`);
  console.log(`- 解析记录数: ${surgeryData.length}`);
  if (surgeryData.length > 0) {
    console.log('- 示例记录:', JSON.stringify(surgeryData[0], null, 2));
  }
  console.log();

  // 测试 3: 解析耗材库存 CSV
  console.log('测试 3: 解析耗材库存 CSV');
  const inventoryCSVPath = path.join(dataDir, 'sample-inventory.csv');
  const inventoryCSVData = parseInventoryCSV(inventoryCSVPath);
  console.log(`- 文件路径: ${inventoryCSVPath}`);
  console.log(`- 解析记录数: ${inventoryCSVData.length}`);
  console.log();

  // 测试 4: 解析手术记录 CSV
  console.log('测试 4: 解析手术记录 CSV');
  const surgeryCSVPath = path.join(dataDir, 'sample-surgery-records.csv');
  const surgeryCSVData = parseSurgeryRecordsCSV(surgeryCSVPath);
  console.log(`- 文件路径: ${surgeryCSVPath}`);
  console.log(`- 解析记录数: ${surgeryCSVData.length}`);
  console.log();

  // 测试 5: 验证记录完整性
  console.log('测试 5: 验证记录完整性');
  const invalidRecord = { suppliesId: '', name: 'Test' };
  const validRecord = { suppliesId: 'S001', name: 'Test', department: '心内科', outDate: '2025-01-15', surgeryType: '手术', patientId: 'P001' };
  console.log(`- 无效记录验证: ${validateSuppliesRecord(invalidRecord) ? '失败' : '通过'}`);
  console.log(`- 有效记录验证: ${validateSuppliesRecord(validRecord) ? '通过' : '失败'}`);
  console.log();

  // 测试完成
  console.log('=== 所有测试完成 ===');
}

// 导出所有函数
module.exports = {
  ...require('./parser'),
  runTests
};
