import { InventoryRecord, SurgeryRecord } from './parser';

// 匹配结果接口
export interface MatchedRecord {
  suppliesId: string;
  name: string;
  department: string;
  surgeryId: string;
  surgeryDate: string;
  surgeryName: string;
  surgeon: string;
  outcome: string;
  patientId: string;
  supplyType: string;
  quantity: number;
  price: number;
  totalTimeLine: {
    入库: string;
    分配: string;
    手术: string;
    随访: string;
  };
}

// 未匹配的耗材记录
export interface UnmatchedSupply {
  suppliesId: string;
  name: string;
  department: string;
  reason: string;
}

// 未匹配的手术记录
export interface UnmatchedSurgery {
  surgeryId: string;
  patientId: string;
  surgeryName: string;
  reason: string;
}

// 匹配结果
export interface MatchResult {
  matched: MatchedRecord[];
  unmatchedSupplies: UnmatchedSupply[];
  unmatchedSurgeries: UnmatchedSurgery[];
}

// 生命週期对象
export interface Lifecycle {
  suppliesId: string;
  name: string;
  surgeryDate: string;
  surgeryName: string;
  surgeon: string;
  outcome: string;
  department: string;
  patientId: string;
  timeline: TimelineStage[];
}

// 时间轴阶段
export interface TimelineStage {
  stage: string;
  time: string;
  description: string;
}

/**
 * 匹配耗材与手术记录
 * @param supplies - 耗材出库记录数组
 * @param surgeries - 手术记录数组
 * @returns 匹配结果
 */
export function matchSuppliesWithSurgery(
  supplies: InventoryRecord[],
  surgeries: SurgeryRecord[]
): MatchResult {
  const matched: MatchedRecord[] = [];
  const unmatchedSupplies: UnmatchedSupply[] = [];
  const unmatchedSurgeries: UnmatchedSurgery[] = [];
  const matchedSurgeryIds = new Set<string>();

  supplies.forEach(supply => {
    let matchFound = false;

    for (const surgery of surgeries) {
      if (supply.patientId === surgery.patientId) {
        const surgeryDate = new Date(surgery.surgeryTime);
        const outDate = new Date(supply.outDate);
        const timeDiff = Math.abs(surgeryDate.getTime() - outDate.getTime());
        const daysDiff = timeDiff / (1000 * 60 * 60 * 24);

        // 允许 7 天内的差异
        if (daysDiff <= 7 && surgeryDate >= outDate) {
          matched.push({
            suppliesId: supply.suppliesId,
            name: supply.name,
            department: supply.department,
            surgeryId: surgery.surgeryId,
            surgeryDate: surgery.surgeryTime,
            surgeryName: surgery.surgeryName,
            surgeon: surgery.surgeon,
            outcome: surgery.outcome,
            patientId: supply.patientId,
            supplyType: supply.supplyType,
            quantity: supply.quantity,
            price: supply.price,
            totalTimeLine: {
              入库: supply.outDate,
              分配: surgery.surgeryTime,
              手术: surgery.surgeryTime,
              随访: surgery.outcome
            }
          });
          matchedSurgeryIds.add(surgery.surgeryId);
          matchFound = true;
          break;
        }
      }
    }

    if (!matchFound) {
      unmatchedSupplies.push({
        suppliesId: supply.suppliesId,
        name: supply.name,
        department: supply.department,
        reason: '未找到匹配的手术记录'
      });
    }
  });

  surgeries.forEach(surgery => {
    if (!matchedSurgeryIds.has(surgery.surgeryId)) {
      unmatchedSurgeries.push({
        surgeryId: surgery.surgeryId,
        patientId: surgery.patientId,
        surgeryName: surgery.surgeryName,
        reason: '未找到匹配的耗材出库记录'
      });
    }
  });

  return {
    matched,
    unmatchedSupplies,
    unmatchedSurgeries
  };
}

/**
 * 容错匹配：使用模糊匹配策略
 */
export function fuzzyMatch(
  supply: InventoryRecord,
  surgeries: SurgeryRecord[]
): SurgeryRecord | null {
  const sameDepartmentSurgeries = surgeries.filter(s =>
    s.patientId === supply.patientId
  );

  if (sameDepartmentSurgeries.length > 0) {
    const surgeryDates = sameDepartmentSurgeries.map(s =>
      new Date(s.surgeryTime).getTime()
    );
    const outDate = new Date(supply.outDate).getTime();
    const closestIndex = surgeryDates.reduce(
      (minIndex, date, index, arr) =>
        Math.abs(date - outDate) < Math.abs(arr[minIndex] - outDate) ? index : minIndex,
      0
    );
    return sameDepartmentSurgeries[closestIndex];
  }

  return null;
}

/**
 * 生成耗材生命周期对象
 */
export function generateLifecycle(
  supply: InventoryRecord,
  surgery: SurgeryRecord
): Lifecycle {
  return {
    suppliesId: supply.suppliesId,
    name: supply.name,
    surgeryDate: surgery.surgeryTime,
    surgeryName: surgery.surgeryName,
    surgeon: surgery.surgeon,
    outcome: surgery.outcome,
    department: supply.department,
    patientId: supply.patientId,
    timeline: [
      {
        stage: '入库',
        time: supply.outDate,
        description: '耗材生产出厂，进入医院仓库'
      },
      {
        stage: '分配',
        time: supply.outDate,
        description: `耗材被分配到 ${supply.department} 科室`
      },
      {
        stage: '手术',
        time: surgery.surgeryTime,
        description: `在 ${surgery.surgeryName} 手术中使用`
      },
      {
        stage: '随访',
        time: surgery.surgeryTime,
        description: `手术结果: ${surgery.outcome}`
      }
    ]
  };
}

// 科室使用统计
export interface DepartmentStats {
  department: string;
  totalQuantity: number;
  totalAmount: number;
  count: number;
  supplies: { id: string; name: string }[];
}

/**
 * 获取科室使用统计
 */
export function getDepartmentStats(
  matchedRecords: MatchedRecord[]
): Record<string, DepartmentStats> {
  const stats: Record<string, DepartmentStats> = {};

  matchedRecords.forEach(record => {
    const dept = record.department;
    if (!stats[dept]) {
      stats[dept] = {
        department: dept,
        totalQuantity: 0,
        totalAmount: 0,
        count: 0,
        supplies: []
      };
    }
    stats[dept].totalQuantity += record.quantity || 1;
    stats[dept].totalAmount += (record.quantity || 1) * record.price;
    stats[dept].count += 1;
    stats[dept].supplies.push({
      id: record.suppliesId,
      name: record.name
    });
  });

  return stats;
}

// 热门耗材统计
export interface PopularSupply {
  suppliesId: string;
  name: string;
  count: number;
  totalQuantity: number;
  departmentCount: number;
}

/**
 * 获取热门耗材排名
 */
export function getPopularSupplies(
  matchedRecords: MatchedRecord[],
  limit: number = 10
): PopularSupply[] {
  const supplyStats: Record<string, PopularSupply> = {};

  matchedRecords.forEach(record => {
    const key = `${record.name}_${record.suppliesId}`;
    if (!supplyStats[key]) {
      supplyStats[key] = {
        suppliesId: record.suppliesId,
        name: record.name,
        count: 0,
        totalQuantity: 0,
        departments: new Set<string>()
      };
    }
    supplyStats[key].count += 1;
    supplyStats[key].totalQuantity += record.quantity || 1;
    supplyStats[key].departments.add(record.department);
  });

  return Object.values(supplyStats)
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
    .map(item => ({
      ...item,
      departmentCount: item.departments.size
    }));
}
