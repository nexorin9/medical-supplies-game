const xlsx = require('xlsx');
const fs = require('fs');
const csv = require('csv-parser');

/**
 * 解析耗材库存 Excel 文件
 * @param {string} filePath - Excel 文件路径
 * @returns {Array} 耗材记录数组
 */
function parseInventory(filePath) {
  try {
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(worksheet);

    // 验证数据格式
    const requiredFields = ['耗材ID', '耗材名称', '科室', '出库日期', '手术类型', '患者ID'];
    const validData = data.filter(record =>
      requiredFields.every(field => field in record && record[field] !== '')
    );

    return validData.map(record => ({
      suppliesId: String(record.耗材ID || ''),
      name: String(record.耗材名称 || ''),
      department: String(record.科室 || ''),
      outDate: String(record.出库日期 || ''),
      surgeryType: String(record.手术类型 || ''),
      patientId: String(record.患者ID || ''),
      supplyType: String(record.耗材类型 || '高值耗材'),
      quantity: Number(record.数量) || 1,
      price: Number(record.单价) || 0
    }));
  } catch (error) {
    console.error('解析 Excel 文件失败:', error.message);
    return [];
  }
}

/**
 * 解析耗材库存 CSV 文件
 * @param {string} filePath - CSV 文件路径
 * @returns {Array} 耗材记录数组
 */
function parseInventoryCSV(filePath) {
  try {
    const records = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => {
        // 验证必填字段
        const requiredFields = ['耗材ID', '耗材名称', '科室', '出库日期', '手术类型', '患者ID'];
        const isValid = requiredFields.every(field => field in data && data[field] && data[field].trim() !== '');

        if (isValid) {
          records.push({
            suppliesId: String(data.耗材ID || '').trim(),
            name: String(data.耗材名称 || '').trim(),
            department: String(data.科室 || '').trim(),
            outDate: String(data.出库日期 || '').trim(),
            surgeryType: String(data.手术类型 || '').trim(),
            patientId: String(data.患者ID || '').trim(),
            supplyType: String(data.耗材类型 || '高值耗材').trim(),
            quantity: Number(data.数量) || 1,
            price: Number(data.单价) || 0
          });
        }
      })
      .on('end', () => {
        console.log(`CSV 文件解析完成，共 ${records.length} 条记录`);
      })
      .on('error', (error) => {
        console.error('CSV 文件读取错误:', error.message);
      });

    return records;
  } catch (error) {
    console.error('解析 CSV 文件失败:', error.message);
    return [];
  }
}

/**
 * 解析手术记录 Excel 文件
 * @param {string} filePath - Excel 文件路径
 * @returns {Array} 手术记录数组
 */
function parseSurgeryRecords(filePath) {
  try {
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(worksheet);

    // 验证数据格式
    const requiredFields = ['手术ID', '患者ID', '手术名称', '主刀医生', '手术时间', '手术结果'];
    const validData = data.filter(record =>
      requiredFields.every(field => field in record && record[field] !== '')
    );

    return validData.map(record => ({
      surgeryId: String(record.手术ID || ''),
      patientId: String(record.患者ID || ''),
      surgeryName: String(record.手术名称 || ''),
      surgeon: String(record.主刀医生 || ''),
      surgeryTime: String(record.手术时间 || ''),
      outcome: String(record.手术结果 || '成功'),
      operatingRoom: String(record.手术室 || '')
    }));
  } catch (error) {
    console.error('解析手术记录 Excel 文件失败:', error.message);
    return [];
  }
}

/**
 * 解析手术记录 CSV 文件
 * @param {string} filePath - CSV 文件路径
 * @returns {Array} 手术记录数组
 */
function parseSurgeryRecordsCSV(filePath) {
  try {
    const records = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => {
        const requiredFields = ['手术ID', '患者ID', '手术名称', '主刀医生', '手术时间', '手术结果'];
        const isValid = requiredFields.every(field => field in data && data[field] && data[field].trim() !== '');

        if (isValid) {
          records.push({
            surgeryId: String(data.手术ID || '').trim(),
            patientId: String(data.患者ID || '').trim(),
            surgeryName: String(data.手术名称 || '').trim(),
            surgeon: String(data.主刀医生 || '').trim(),
            surgeryTime: String(data.手术时间 || '').trim(),
            outcome: String(data.手术结果 || '成功').trim(),
            operatingRoom: String(data.手术室 || '').trim()
          });
        }
      })
      .on('end', () => {
        console.log(`CSV 文件解析完成，共 ${records.length} 条记录`);
      })
      .on('error', (error) => {
        console.error('CSV 文件读取错误:', error.message);
      });

    return records;
  } catch (error) {
    console.error('解析手术记录 CSV 文件失败:', error.message);
    return [];
  }
}

/**
 * 验证耗材记录是否完整
 * @param {Object} record - 耗材记录
 * @returns {boolean} 是否有效
 */
function validateSuppliesRecord(record) {
  const requiredFields = ['suppliesId', 'name', 'department', 'outDate', 'surgeryType', 'patientId'];
  return requiredFields.every(field => record[field] && record[field].trim() !== '');
}

/**
 * 验证手术记录是否完整
 * @param {Object} record - 手术记录
 * @returns {boolean} 是否有效
 */
function validateSurgeryRecord(record) {
  const requiredFields = ['surgeryId', 'patientId', 'surgeryName', 'surgeon', 'surgeryTime', 'outcome'];
  return requiredFields.every(field => record[field] && record[field].trim() !== '');
}

module.exports = {
  parseInventory,
  parseInventoryCSV,
  parseSurgeryRecords,
  parseSurgeryRecordsCSV,
  validateSuppliesRecord,
  validateSurgeryRecord
};
