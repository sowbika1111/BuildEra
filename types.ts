
export type ElementType = 
  | 'Living' | 'Bedroom' | 'Kitchen' | 'Bathroom' | 'Garage' 
  | 'Garden' | 'Parking' | 'Pool' 
  | 'Door' | 'Window' | 'Stairs'
  | 'Sofa' | 'Bed' | 'Dining' | 'TV' | 'Fridge' | 'Washer' | 'Stove'
  | 'Chair' | 'Table' | 'AC';

export interface PlanElement {
  id: string;
  name: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  color: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  lastModified: number;
  elements: PlanElement[];
  thumbnail?: string;
}

export interface CostEstimate {
  category: string;
  estimatedCost: number;
  description: string;
}

export interface EstimationResult {
  totalCost: number;
  breakdown: CostEstimate[];
  currency: string;
  aiInsights: string;
  vastuCompliance?: string;
}

export enum AppTab {
  DESIGN = 'design',
  ESTIMATION = 'estimation',
  TEMPLATES = 'templates',
  SETTINGS = 'settings'
}
