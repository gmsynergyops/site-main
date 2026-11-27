export interface CmsDrawerForm {
  sectionKey: string;
  title: string;
  order: number;
  contentEn: Record<string, any>;
  contentHi: Record<string, any>;
}

export interface CmsBlock {
  _id?: string;
  pageSlug?: string;
  sectionKey: string;
  title: string;
  order: number;
  contentEn: Record<string, any>;
  contentHi: Record<string, any>;
  updatedBy?: string;
  updatedAt?: string;
  [key: string]: any;
}

export interface SectionEditorProps {
  selectedPage: string;
  sectionKey: string;
  activeLang: "en" | "hi";
  activeContent: Record<string, any>;
  drawerForm: CmsDrawerForm;
  setField: (field: string, val: any) => void;
  setNested: (parent: string, child: string, val: any) => void;
  handleAddArrayItem: (arrayPath: string, itemEn: any, itemHi?: any) => void;
  handleRemoveArrayItem: (arrayPath: string, index: number) => void;
  handleMoveArrayItem: (arrayPath: string, fromIndex: number, direction: "up" | "down") => void;
  handleUpdateArrayItemField: (arrayPath: string, index: number, field: string, value: any) => void;
}

