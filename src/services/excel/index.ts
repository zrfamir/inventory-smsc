
import { exportService } from "./exportService";
import { importService } from "./importService";

export const excelService = {
  ...exportService,
  ...importService
};

export type { ExcelRowData } from "./types";
