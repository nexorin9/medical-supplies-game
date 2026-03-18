/**
 * 耗材故事 API 实现
 * 提供耗材列表和耗材详情的 API 接口
 */

const path = require('path');
const { parseInventory, parseSurgeryRecords } = require('../data/parser');
const { matchSuppliesWithSurgery, getDepartmentStats, getPopularSupplies } = require('../data/matcher');
const { generateStory, getTemplates } = require('../storytelling/templates');

// 数据缓存
let inventoryCache = null;
let surgeryCache = null;
let matchedCache = null;
const DATA_DIR = path.join(__dirname, '../../data');

/**
 * 加载并解析数据文件
 */
function loadData() {
  if (!inventoryCache) {
    const inventoryPath = path.join(DATA_DIR, 'sample-inventory.xlsx');
    inventoryCache = parseInventory(inventoryPath);
  }
  if (!surgeryCache) {
    const surgeryPath = path.join(DATA_DIR, 'sample-surgery-records.xlsx');
    surgeryCache = parseSurgeryRecords(surgeryPath);
  }
  if (!matchedCache) {
    matchedCache = matchSuppliesWithSurgery(inventoryCache, surgeryCache);
  }
  return { inventoryCache, surgeryCache, matchedCache };
}

/**
 * 获取耗材列表
 * @returns {Array} 耗材基础信息列表
 */
function getSuppliesList() {
  const { inventoryCache } = loadData();
  return inventoryCache.map(supply => ({
    suppliesId: supply.suppliesId,
    name: supply.name,
    department: supply.department,
    outDate: supply.outDate,
    surgeryType: supply.surgeryType,
    patientId: supply.patientId
  }));
}

/**
 * 获取单个耗材详情
 * @param {string} suppliesId - 耗材 ID
 * @param {string} style - 故事风格
 * @returns {Object|null} 耗材详情或 null
 */
function getSuppliesDetail(suppliesId, style = 'standard') {
  const { matchedCache } = loadData();
  const supply = matchedCache.find(m => m.suppliesId === suppliesId);

  if (!supply) {
    return null;
  }

  // 生成故事
  const story = generateStory(supply, style);

  return {
    suppliesId: supply.suppliesId,
    name: supply.name,
    department: supply.department,
    outDate: supply.outDate,
    surgeryId: supply.surgeryId,
    surgeryDate: supply.surgeryDate,
    surgeryName: supply.surgeryName,
    surgeon: supply.surgeon,
    patientId: supply.patientId,
    outcome: supply.outcome,
    supplyType: supply.supplyType,
    quantity: supply.quantity,
    price: supply.price,
    story: story,
    statistics: {
      departmentTotal: supply.totalQuantity || 1,
      departmentAmount: supply.totalAmount || (supply.quantity * supply.price)
    }
  };
}

/**
 * 获取热门耗材列表
 * @param {number} limit - 返回数量限制
 * @returns {Array} 热门耗材列表
 */
function getPopularSupplies(limit = 10) {
  const { matchedCache } = loadData();
  return getPopularSupplies(matchedCache, limit);
}

/**
 * 获取科室统计
 * @returns {Object} 科室统计对象
 */
function getDepartmentStatistics() {
  const { matchedCache } = loadData();
  return getDepartmentStats(matchedCache);
}

/**
 * 获取可用的故事风格
 * @returns {Array} 风格列表
 */
function getStoryStyles() {
  return getTemplates();
}

module.exports = {
  getSuppliesList,
  getSuppliesDetail,
  getPopularSupplies,
  getDepartmentStatistics,
  getStoryStyles
};
