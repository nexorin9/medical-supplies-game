const path = require('path');
const { parseInventory, parseSurgeryRecords } = require('./parser');

const DATA_DIR = path.join(__dirname, '../../data');

// 内存缓存
let inventoryData = null;
let surgeryData = null;
let statsCache = null;

/**
 * 加载数据
 */
function loadData() {
  if (!inventoryData) {
    const inventoryPath = path.join(DATA_DIR, 'sample-inventory.xlsx');
    inventoryData = parseInventory(inventoryPath);
  }
  if (!surgeryData) {
    const surgeryPath = path.join(DATA_DIR, 'sample-surgery-records.xlsx');
    surgeryData = parseSurgeryRecords(surgeryPath);
  }
  return { inventoryData, surgeryData };
}

/**
 * 计算科室使用统计
 * @returns {Object} 科室统计对象
 */
function getDepartmentStats() {
  const { inventoryData, surgeryData } = loadData();

  const stats = {};

  inventoryData.forEach(record => {
    const dept = record.department;
    if (!stats[dept]) {
      stats[dept] = {
        department: dept,
        totalQuantity: 0,
        totalAmount: 0,
        useCount: 0,
        supplies: new Set(),
        patients: new Set(),
        surgeries: new Set()
      };
    }
    stats[dept].totalQuantity += record.quantity || 1;
    stats[dept].totalAmount += (record.quantity || 1) * record.price;
    stats[dept].useCount += 1;
    stats[dept].supplies.add(record.suppliesId);
    stats[dept].patients.add(record.patientId);
    stats[dept].surgeries.add(record.surgeryType);
  });

  // 转换为数组并计算值
  return Object.values(stats).map(stat => ({
    department: stat.department,
    totalQuantity: stat.totalQuantity,
    totalAmount: stat.totalAmount,
    useCount: stat.useCount,
    supplyCount: stat.supplies.size,
    patientCount: stat.patients.size,
    surgeryCount: stat.surgeries.size
  }));
}

/**
 * 计算耗材周转率（简化模型）
 * 周转率 = 总出库量 / 在库量（假设）
 * @returns {Object} 周转率统计
 */
function getTurnoverRate() {
  const { inventoryData } = loadData();

  // 假设总库存为出库量的 1.5 倍（简化模型）
  const totalOutbound = inventoryData.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const estimatedStock = totalOutbound * 1.5;
  const turnoverRate = totalOutbound / estimatedStock;

  return {
    totalOutbound,
    estimatedStock,
    turnoverRate: turnoverRate.toFixed(2),
    description: `总出库量: ${totalOutbound}, 估算库存: ${estimatedStock}, 周转率: ${turnoverRate.toFixed(2)}/周期`
  };
}

/**
 * 获取热门耗材排名
 * @param {number} limit - 返回数量限制
 * @returns {Array} 热门耗材列表
 */
function getPopularSupplies(limit = 10) {
  const { inventoryData } = loadData();

  const supplyStats = {};

  inventoryData.forEach(record => {
    const key = `${record.name}_${record.suppliesId}`;
    if (!supplyStats[key]) {
      supplyStats[key] = {
        suppliesId: record.suppliesId,
        name: record.name,
        supplyType: record.supplyType,
        totalQuantity: 0,
        totalAmount: 0,
        usageDepartments: new Set()
      };
    }
    supplyStats[key].totalQuantity += record.quantity || 1;
    supplyStats[key].totalAmount += (record.quantity || 1) * record.price;
    supplyStats[key].usageDepartments.add(record.department);
  });

  return Object.values(supplyStats)
    .sort((a, b) => b.totalQuantity - a.totalQuantity)
    .slice(0, limit)
    .map(item => ({
      ...item,
      departmentCount: item.usageDepartments.size
    }));
}

/**
 * 获取耗材使用频率统计
 * @returns {Object} 频率统计
 */
function getUsageFrequency() {
  const { inventoryData } = loadData();

  // 按月份统计
  const monthlyStats = {};
  inventoryData.forEach(record => {
    const month = record.outDate.substring(0, 7); // YYYY-MM
    if (!monthlyStats[month]) {
      monthlyStats[month] = { month, count: 0, quantity: 0 };
    }
    monthlyStats[month].count += 1;
    monthlyStats[month].quantity += record.quantity || 1;
  });

  // 按科室统计
  const deptStats = {};
  inventoryData.forEach(record => {
    const dept = record.department;
    if (!deptStats[dept]) {
      deptStats[dept] = { department: dept, count: 0, quantity: 0 };
    }
    deptStats[dept].count += 1;
    deptStats[dept].quantity += record.quantity || 1;
  });

  // 按手术类型统计
  const surgeryStats = {};
  inventoryData.forEach(record => {
    const surgery = record.surgeryType;
    if (!surgeryStats[surgery]) {
      surgeryStats[surgery] = { surgery: surgery, count: 0, quantity: 0 };
    }
    surgeryStats[surgery].count += 1;
    surgeryStats[surgery].quantity += record.quantity || 1;
  });

  return {
    monthly: Object.values(monthlyStats),
    byDepartment: Object.values(deptStats),
    bySurgery: Object.values(surgeryStats)
  };
}

/**
 * 综合统计报告
 * @returns {Object} 综合统计
 */
function getOverallStats() {
  const { inventoryData } = loadData();

  const totalSupplies = inventoryData.length;
  const uniqueSupplies = new Set(inventoryData.map(s => s.suppliesId)).size;
  const totalQuantity = inventoryData.reduce((sum, s) => sum + (s.quantity || 1), 0);
  const totalAmount = inventoryData.reduce((sum, s) => sum + (s.quantity || 1) * s.price, 0);

  const departments = new Set(inventoryData.map(s => s.department)).size;
  const patients = new Set(inventoryData.map(s => s.patientId)).size;
  const surgeries = new Set(inventoryData.map(s => s.surgeryType)).size;

  return {
    summary: {
      totalRecords: totalSupplies,
      uniqueSupplies,
      totalQuantity,
      totalAmount,
      departmentCount: departments,
      patientCount: patients,
      surgeryTypeCount: surgeries
    },
    turnoverRate: getTurnoverRate(),
    popularSupplies: getPopularSupplies(5),
    usageFrequency: getUsageFrequency()
  };
}

module.exports = {
  getDepartmentStats,
  getTurnoverRate,
  getPopularSupplies,
  getUsageFrequency,
  getOverallStats
};
