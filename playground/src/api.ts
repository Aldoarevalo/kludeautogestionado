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
  id: string;
  empresa_id: string;
  tipo_documento_id: string;
  plantilla: Template;
  descripcion?: string;
  codigo?: string;
}

// ---- API helpers ----

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5600/api';

const authHeaders = (): Record<string, string> => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// ---- Helpers ----
export const getEmpresas = async (): Promise<Empresa[]> => {
  const res = await fetch(`${API_BASE}/empresas`, { headers: authHeaders() });
  if (!res.ok) throw new Error('Error cargando empresas');
  return res.json();
};
export const getEmpresaId = async (empresaId: string): Promise<Empresa[]> => {
  const res = await fetch(`${API_BASE}/empresa/${empresaId}`, { headers: authHeaders() });
  if (!res.ok) throw new Error('Error obteniendo empresa');
  return res.json();
};
export const getTiposDocumento = async (): Promise<TipoDocumento[]> => {
  const res = await fetch(`${API_BASE}/tipos-documento`, { headers: authHeaders() });
  if (!res.ok) throw new Error('Error cargando tipos documento');
  return res.json();
};

export const listPlantillas = async (empresaId: string, tipoDocumentoId: string): Promise<PlantillaRow[]> => {
  const res = await fetch(`${API_BASE}/plantillas?empresa_id=${empresaId}&tipo_documento_id=${tipoDocumentoId}`, { headers: authHeaders() });
  if (!res.ok) throw new Error('Error listando plantillas');
  return res.json();
};

export const getPlantillaDocumento = async (id: string): Promise<Template> => {
  const res = await fetch(`${API_BASE}/plantillas/${id}`, { headers: authHeaders() });
  if (!res.ok) throw new Error('No encontrada');
  return res.json();
};

export const savePlantillaDocumento = async (
  empresaId: string,
  tipoDocumentoId: string,
  plantilla: Template,
  descripcion?: string,
  codigo?: string,
): Promise<void> => {
  const res = await fetch(`${API_BASE}/plantillas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ empresa_id: empresaId, tipo_documento_id: tipoDocumentoId, plantilla, descripcion, codigo })
  });
  if (!res.ok) throw new Error('Error guardando plantilla');
};
