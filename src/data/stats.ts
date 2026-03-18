import { parseInventory, InventoryRecord } from './parser';

// 科室统计
export interface DepartmentStat {
  department: string;
  totalQuantity: number;
  totalAmount: number;
  useCount: number;
  supplyCount: number;
  patientCount: number;
  surgeryCount: number;
}

// 热门耗材
export interface PopularSupply {
  suppliesId: string;
  name: string;
  supplyType: string;
  totalQuantity: number;
  totalAmount: number;
  departmentCount: number;
}

// 月度统计
export interface MonthlyStat {
  month: string;
  count: number;
  quantity: number;
}

// 周转率
export interface TurnoverRate {
  totalOutbound: number;
  estimatedStock: number;
  turnoverRate: string;
  description: string;
}

// 综合统计
export interface OverallStats {
  summary: {
    totalRecords: number;
    uniqueSupplies: number;
    totalQuantity: number;
    totalAmount: number;
    departmentCount: number;
    patientCount: number;
    surgeryTypeCount: number;
  };
  turnoverRate: TurnoverRate;
  popularSupplies: PopularSupply[];
  usageFrequency: {
    monthly: MonthlyStat[];
    byDepartment: DepartmentStat[];
    bySurgery: { surgery: string; count: number; quantity: number }[];
  };
}

const DATA_DIR = process.env.DATA_DIR || './data';

// 内存缓存
let inventoryData: InventoryRecord[] | null = null;

/**
 * 加载数据
 */
function loadData() {
  if (!inventoryData) {
    const { parseInventory } = require('./parser');
    const path = require('path');
    const inventoryPath = path.join(DATA_DIR, 'sample-inventory.xlsx');
    inventoryData = parseInventory(inventoryPath);
  }
  return { inventoryData };
}

/**
 * 计算科室使用统计
 */
export function getDepartmentStats(): DepartmentStat[] {
  const { inventoryData } = loadData();

  if (!inventoryData || inventoryData.length === 0) {
    return [];
  }

  const stats: Record<string, DepartmentStat & { supplies: Set<string>; patients: Set<string>; surgeries: Set<string> }> = {};

  inventoryData.forEach(record => {
    const dept = record.department;
    if (!stats[dept]) {
      stats[dept] = {
        department: dept,
        totalQuantity: 0,
        totalAmount: 0,
        useCount: 0,
        supplies: new Set<string>(),
        patients: new Set<string>(),
        surgeries: new Set<string>()
      };
    }
    stats[dept].totalQuantity += record.quantity || 1;
    stats[dept].totalAmount += (record.quantity || 1) * record.price;
    stats[dept].useCount += 1;
    stats[dept].supplies.add(record.suppliesId);
    stats[dept].patients.add(record.patientId);
    stats[dept].surgeries.add(record.surgeryType);
  });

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
 */
export function getTurnoverRate(): TurnoverRate {
  const { inventoryData } = loadData();

  if (!inventoryData || inventoryData.length === 0) {
    return {
      totalOutbound: 0,
      estimatedStock: 0,
      turnoverRate: '0.00',
      description: '无数据'
    };
  }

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
 */
export function getPopularSupplies(limit: number = 10): PopularSupply[] {
  const { inventoryData } = loadData();

  if (!inventoryData || inventoryData.length === 0) {
    return [];
  }

  const supplyStats: Record<string, { suppliesId: string; name: string; supplyType: string; totalQuantity: number; totalAmount: number; usageDepartments: Set<string> }> = {};

  inventoryData.forEach(record => {
    const key = `${record.name}_${record.suppliesId}`;
    if (!supplyStats[key]) {
      supplyStats[key] = {
        suppliesId: record.suppliesId,
        name: record.name,
        supplyType: record.supplyType,
        totalQuantity: 0,
        totalAmount: 0,
        usageDepartments: new Set<string>()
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
 */
export function getUsageFrequency() {
  const { inventoryData } = loadData();

  if (!inventoryData || inventoryData.length === 0) {
    return { monthly: [], byDepartment: [], bySurgery: [] };
  }

  // 按月份统计
  const monthlyStats: Record<string, { month: string; count: number; quantity: number }> = {};
  inventoryData.forEach(record => {
    const month = record.outDate.substring(0, 7); // YYYY-MM
    if (!monthlyStats[month]) {
      monthlyStats[month] = { month, count: 0, quantity: 0 };
    }
    monthlyStats[month].count += 1;
    monthlyStats[month].quantity += record.quantity || 1;
  });

  // 按科室统计
  const deptStats: Record<string, { department: string; count: number; quantity: number }> = {};
  inventoryData.forEach(record => {
    const dept = record.department;
    if (!deptStats[dept]) {
      deptStats[dept] = { department: dept, count: 0, quantity: 0 };
    }
    deptStats[dept].count += 1;
    deptStats[dept].quantity += record.quantity || 1;
  });

  // 按手术类型统计
  const surgeryStats: Record<string, { surgery: string; count: number; quantity: number }> = {};
  inventoryData.forEach(record => {
    const surgery = record.surgeryType;
    if (!surgeryStats[surgery]) {
      surgeryStats[surgery] = { surgery, count: 0, quantity: 0 };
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
 */
export function getOverallStats(): OverallStats {
  const { inventoryData } = loadData();

  if (!inventoryData || inventoryData.length === 0) {
    return {
      summary: {
        totalRecords: 0,
        uniqueSupplies: 0,
        totalQuantity: 0,
        totalAmount: 0,
        departmentCount: 0,
        patientCount: 0,
        surgeryTypeCount: 0
      },
      turnoverRate: getTurnoverRate(),
      popularSupplies: [],
      usageFrequency: getUsageFrequency()
    };
  }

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
