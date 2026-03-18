/**
 * 数据匹配引擎
 * 将耗材出库记录与手术记录关联，生成耗材'生命周期'时间轴
 */

/**
 * 匹配耗材与手术记录
 * @param {Array} supplies - 耗材出库记录数组
 * @param {Array} surgeries - 手术记录数组
 * @returns {Object} 匹配结果 { matched: Array, unmatchedSupplies: Array, unmatchedSurgeries: Array }
 */
function matchSuppliesWithSurgery(supplies, surgeries) {
  const matched = [];
  const unmatchedSupplies = [];
  const unmatchedSurgeries = [];
  const matchedSurgeryIds = new Set();

  // 遍历每个耗材记录
  supplies.forEach(supply => {
    let matchFound = false;

    // 尝试匹配手术记录
    for (const surgery of surgeries) {
      // 匹配条件：患者ID 相同 + 手术时间在出库日期前后合理范围内
      if (supply.patientId === surgery.patientId) {
        // 验证手术时间与出库日期的合理性
        const surgeryDate = new Date(surgery.surgeryTime);
        const outDate = new Date(supply.outDate);
        const timeDiff = Math.abs(surgeryDate.getTime() - outDate.getTime());
        const daysDiff = timeDiff / (1000 * 60 * 60 * 24);

        // 允许 7 天内的差异（考虑入库、分配时间）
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

  // 找出未匹配的手术记录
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
 * @param {Object} supply - 耗材记录
 * @param {Array} surgeries - 手术记录数组
 * @returns {Object|null} 匹配的手术记录或 null
 */
function fuzzyMatch(supply, surgeries) {
  // 策略 1: 患者ID + 科室匹配
  const sameDepartmentSurgeries = surgeries.filter(s =>
    s.patientId === supply.patientId
  );

  if (sameDepartmentSurgeries.length > 0) {
    // 选择最近的手术
    const surgeryDates = sameDepartmentSurgeries.map(s => new Date(s.surgeryTime).getTime());
    const outDate = new Date(supply.outDate).getTime();
    const closestIndex = surgeryDates.reduce((minIndex, date, index, arr) =>
      Math.abs(date - outDate) < Math.abs(arr[minIndex] - outDate) ? index : minIndex, 0
    );
    return sameDepartmentSurgeries[closestIndex];
  }

  return null;
}

/**
 * 生成耗材生命周期对象
 * @param {Object} supply - 耗材记录
 * @param {Object} surgery - 手术记录
 * @returns {Object} 生命周期对象
 */
function generateLifecycle(supply, surgery) {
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
      { stage: '入库', time: supply.outDate, description: '耗材生产出厂，进入医院仓库' },
      { stage: '分配', time: supply.outDate, description: `耗材被分配到 ${supply.department} 科室` },
      { stage: '手术', time: surgery.surgeryTime, description: `在 ${surgery.surgeryName} 手术中使用` },
      { stage: '随访', time: surgery.surgeryTime, description: `手术结果: ${surgery.outcome}` }
    ]
  };
}

/**
 * 获取市场营销部门使用统计
 * @param {Array} matchedRecords - 匹配的记录数组
 * @returns {Object} 科室统计对象
 */
function getDepartmentStats(matchedRecords) {
  const stats = {};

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

/**
 * 获取热门耗材排名
 * @param {Array} matchedRecords - 匹配的记录数组
 * @param {number} limit - 返回数量限制
 * @returns {Array} 热门耗材列表
 */
function getPopularSupplies(matchedRecords, limit = 10) {
  const supplyStats = {};

  matchedRecords.forEach(record => {
    const key = `${record.name}_${record.suppliesId}`;
    if (!supplyStats[key]) {
      supplyStats[key] = {
        suppliesId: record.suppliesId,
        name: record.name,
        count: 0,
        totalQuantity: 0,
        departments: new Set()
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

module.exports = {
  matchSuppliesWithSurgery,
  fuzzyMatch,
  generateLifecycle,
  getDepartmentStats,
  getPopularSupplies
};
