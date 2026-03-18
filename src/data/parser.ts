import * as XLSX from 'xlsx';

// 耗材库存记录接口
export interface InventoryRecord {
  suppliesId: string;
  name: string;
  department: string;
  outDate: string;
  surgeryType: string;
  patientId: string;
  supplyType: string;
  quantity: number;
  price: number;
}

// 手术记录接口
export interface SurgeryRecord {
  surgeryId: string;
  patientId: string;
  surgeryName: string;
  surgeon: string;
  surgeryTime: string;
  outcome: string;
  operatingRoom: string;
}

/**
 * 解析耗材库存 Excel 文件
 * @param filePath - Excel 文件路径
 * @returns 耗材记录数组
 */
export function parseInventory(filePath: string): InventoryRecord[] {
  try {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);

    // 验证数据格式
    const requiredFields = ['耗材ID', '耗材名称', '科室', '出库日期', '手术类型', '患者ID'];
    const validData = data.filter(record =>
      requiredFields.every(field => field in record && record[field] !== '')
    );

    return validData.map(record => ({
      suppliesId: String(record['耗材ID'] || ''),
      name: String(record['耗材名称'] || ''),
      department: String(record['科室'] || ''),
      outDate: String(record['出库日期'] || ''),
      surgeryType: String(record['手术类型'] || ''),
      patientId: String(record['患者ID'] || ''),
      supplyType: String(record['耗材类型'] || '高值耗材'),
      quantity: Number(record['数量']) || 1,
      price: Number(record['单价']) || 0
    }));
  } catch (error) {
    console.error('解析 Excel 文件失败:', (error as Error).message);
    return [];
  }
}

/**
 * 解析手术记录 Excel 文件
 * @param filePath - Excel 文件路径
 * @returns 手术记录数组
 */
export function parseSurgeryRecords(filePath: string): SurgeryRecord[] {
  try {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);

    // 验证数据格式
    const requiredFields = ['手术ID', '患者ID', '手术名称', '主刀医生', '手术时间', '手术结果'];
    const validData = data.filter(record =>
      requiredFields.every(field => field in record && record[field] !== '')
    );

    return validData.map(record => ({
      surgeryId: String(record['手术ID'] || ''),
      patientId: String(record['患者ID'] || ''),
      surgeryName: String(record['手术名称'] || ''),
      surgeon: String(record['主刀医生'] || ''),
      surgeryTime: String(record['手术时间'] || ''),
      outcome: String(record['手术结果'] || '成功'),
      operatingRoom: String(record['手术室'] || '')
    }));
  } catch (error) {
    console.error('解析手术记录 Excel 文件失败:', (error as Error).message);
    return [];
  }
}

/**
 * 验证耗材记录是否完整
 * @param record - 耗材记录
 * @returns 是否有效
 */
export function validateSuppliesRecord(record: Partial<InventoryRecord>): boolean {
  const requiredFields: (keyof InventoryRecord)[] = ['suppliesId', 'name', 'department', 'outDate', 'surgeryType', 'patientId'];
  return requiredFields.every(field => record[field] && String(record[field]).trim() !== '');
}

/**
 * 验证手术记录是否完整
 * @param record - 手术记录
 * @returns 是否有效
 */
export function validateSurgeryRecord(record: Partial<SurgeryRecord>): boolean {
  const requiredFields: (keyof SurgeryRecord)[] = ['surgeryId', 'patientId', 'surgeryName', 'surgeon', 'surgeryTime', 'outcome'];
  return requiredFields.every(field => record[field] && String(record[field]).trim() !== '');
}
