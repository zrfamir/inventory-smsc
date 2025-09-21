import { type InventoryItem } from '@/types/inventory'

export const sampleInventoryData: Omit<InventoryItem, 'id'>[] = [
  {
    itemId: 'SCR-001',
    name: 'Phillips Head Screws #10',
    partNumber: 'PH10-100',
    category: 'Fasteners',
    brand: 'FastCorp',
    quantity: 250,
    lowStockThreshold: 50,
    location: 'Warehouse A',
    subLocation: 'Aisle 3, Shelf B',
    description: 'Standard phillips head screws, size #10, zinc plated',
    stockAlertEnabled: true
  },
  {
    itemId: 'NUT-002',
    name: 'Hex Nuts M6',
    partNumber: 'HN-M6-50',
    category: 'Fasteners',
    brand: 'BoltMaster',
    quantity: 180,
    lowStockThreshold: 30,
    location: 'Warehouse A',
    subLocation: 'Aisle 3, Shelf C',
    description: 'Metric hex nuts, M6 thread, stainless steel',
    stockAlertEnabled: true
  },
  {
    itemId: 'RES-003',
    name: '1kΩ Resistor Pack',
    partNumber: 'R1K-100',
    category: 'Electronics',
    brand: 'TechParts',
    quantity: 500,
    lowStockThreshold: 100,
    location: 'Warehouse B',
    subLocation: 'Electronics Bay 1',
    description: '1kΩ carbon film resistors, 1/4W, 5% tolerance, pack of 100',
    stockAlertEnabled: true
  },
  {
    itemId: 'CAP-004',
    name: '100µF Capacitor',
    partNumber: 'C100-25V',
    category: 'Electronics',
    brand: 'CapTech',
    quantity: 75,
    lowStockThreshold: 20,
    location: 'Warehouse B',
    subLocation: 'Electronics Bay 2',
    description: '100µF electrolytic capacitor, 25V rating, radial leads',
    stockAlertEnabled: true
  },
  {
    itemId: 'WIRE-005',
    name: '22 AWG Wire Red',
    partNumber: 'W22-RED-100',
    category: 'Electrical',
    brand: 'WirePro',
    quantity: 1200,
    lowStockThreshold: 200,
    location: 'Warehouse B',
    subLocation: 'Wire Storage',
    description: '22 AWG solid core wire, red insulation, 100ft spool',
    stockAlertEnabled: true
  },
  {
    itemId: 'WIRE-006',
    name: '22 AWG Wire Black',
    partNumber: 'W22-BLK-100',
    category: 'Electrical',
    brand: 'WirePro',
    quantity: 950,
    lowStockThreshold: 200,
    location: 'Warehouse B',
    subLocation: 'Wire Storage',
    description: '22 AWG solid core wire, black insulation, 100ft spool',
    stockAlertEnabled: true
  },
  {
    itemId: 'TOOL-007',
    name: 'Digital Multimeter',
    partNumber: 'DM-PRO-2000',
    category: 'Tools',
    brand: 'MeterMax',
    quantity: 8,
    lowStockThreshold: 2,
    location: 'Tool Room',
    subLocation: 'Shelf A1',
    description: 'Professional digital multimeter with auto-ranging, true RMS',
    stockAlertEnabled: true
  },
  {
    itemId: 'TOOL-008',
    name: 'Soldering Iron 40W',
    partNumber: 'SI-40W-ADJ',
    category: 'Tools',
    brand: 'SolderPro',
    quantity: 12,
    lowStockThreshold: 3,
    location: 'Tool Room',
    subLocation: 'Shelf B2',
    description: 'Temperature adjustable soldering iron, 40W, pencil tip included',
    stockAlertEnabled: true
  },
  {
    itemId: 'BEAR-009',  
    name: 'Ball Bearing 608ZZ',
    partNumber: 'BB-608ZZ',
    category: 'Mechanical',
    brand: 'BearingTech',
    quantity: 45,
    lowStockThreshold: 15,
    location: 'Warehouse C',
    subLocation: 'Mechanical Parts',
    description: 'Deep groove ball bearing, 8x22x7mm, sealed',
    stockAlertEnabled: true
  },
  {
    itemId: 'LED-010',
    name: 'Red LED 5mm',
    partNumber: 'LED-5MM-RED',
    category: 'Electronics',
    brand: 'LightTech',
    quantity: 300,
    lowStockThreshold: 50,
    location: 'Warehouse B',
    subLocation: 'Electronics Bay 3',
    description: '5mm red LED, 2V forward voltage, 20mA current',
    stockAlertEnabled: true
  }
]

export const sampleCategories = [
  'Fasteners',
  'Electronics', 
  'Electrical',
  'Tools',
  'Mechanical'
]

export const sampleBrands = [
  'FastCorp',
  'BoltMaster', 
  'TechParts',
  'CapTech',
  'WirePro',
  'MeterMax',
  'SolderPro',
  'BearingTech',
  'LightTech'
]