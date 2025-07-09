import { Template } from '@pdfme/common';

export interface Empresa {
  id: string;
  razon_social: string;
  ruc: string;
}

export interface TipoDocumento {
  id: string;
  descripcion: string;
  codigo: string;
}

export interface PlantillaRow {
  empresa_id: string;
  tipo_documento_id: string;
  plantilla: Template;
  descripcion?: string;
  codigo?: string;
}

// ---- MOCK DATA ----
const empresas: Empresa[] = [
  { id: '1', razon_social: 'Code100 S.A.', ruc: '123456789' },
  { id: '2', razon_social: 'Codisa S.A.', ruc: '123456789' },
  { id: '3', razon_social: 'Innovasys S.A.', ruc: '123456789' },
];

const tiposDocumento: TipoDocumento[] = [
  { id: '1', descripcion: 'Factura Electronica', codigo: '01' },
  { id: '2', descripcion: 'Nota de Credito', codigo: '02' },
  { id: '3', descripcion: 'Nota de Remision', codigo: '03' },
];

const plantillas: PlantillaRow[] = [];

// ---- Helpers ----
export const getEmpresas = async (): Promise<Empresa[]> => empresas;
export const getTiposDocumento = async (): Promise<TipoDocumento[]> => tiposDocumento;
export const listPlantillas = async (
  empresaId: string,
  tipoDocumentoId: string,
): Promise<PlantillaRow[]> => plantillas.filter(p => p.empresa_id === empresaId && p.tipo_documento_id === tipoDocumentoId);

export const getPlantillaDocumento = async (
  empresaId: string,
  tipoDocumentoId: string,
): Promise<Template | null> => {
  const row = plantillas.find(p => p.empresa_id === empresaId && p.tipo_documento_id === tipoDocumentoId);
  return row ? row.plantilla : null;
};

export const savePlantillaDocumento = async (
  empresaId: string,
  tipoDocumentoId: string,
  plantilla: Template,
  descripcion?: string,
  codigo?: string,
): Promise<void> => {
  const existing = plantillas.find(p => p.empresa_id === empresaId && p.tipo_documento_id === tipoDocumentoId);
  if (existing) {
    existing.plantilla = plantilla;
    existing.descripcion = descripcion;
    existing.codigo = codigo;
  } else {
    plantillas.push({ empresa_id: empresaId, tipo_documento_id: tipoDocumentoId, plantilla, descripcion, codigo });
  }
};
