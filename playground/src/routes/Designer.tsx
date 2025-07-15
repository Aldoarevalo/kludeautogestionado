import React, { useRef, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from 'react-toastify';
import { cloneDeep, Template, checkTemplate, Lang, isBlankPdf } from "@pdfme/common";
import { Autocomplete, TextField, MenuItem, Button, Stack, CircularProgress, Box } from '@mui/material';
import LibraryAddIcon from '@mui/icons-material/LibraryAdd';
import { Designer } from "@pdfme/ui";
import {
  getFontsData,
  getTemplateById,
  getBlankTemplate,
  readFile,
  handleLoadTemplate,
  generatePDF,
  downloadJsonFile,
  translations,
} from "../helper";
import { getPlugins } from '../plugins';
import { NavBar, NavItem } from "../components/NavBar";
import ExternalButton from "../components/ExternalButton";
import {
  getEmpresas,
  getTiposDocumento,
  listPlantillas,
  getPlantillaDocumento,
  savePlantillaDocumento,
  Empresa,
  TipoDocumento,
  PlantillaRow,
} from "../api";

function DesignerApp() {
  const [searchParams, setSearchParams] = useSearchParams();
  const designerRef = useRef<HTMLDivElement | null>(null);
  const designer = useRef<Designer | null>(null);

  const [editingStaticSchemas, setEditingStaticSchemas] = useState(false);
  const [originalTemplate, setOriginalTemplate] = useState<Template | null>(null);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [tiposDocumento, setTiposDocumento] = useState<TipoDocumento[]>([]);
  const [empresaId, setEmpresaId] = useState<string>('');
  const [tipoDocumentoId, setTipoDocumentoId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [plantillas, setPlantillas] = useState<PlantillaRow[]>([]);
  const [plantillaSeleccionada, setPlantillaSeleccionada] = useState<string>('');
  const [descripcion, setDescripcion] = useState<string>('');

  // cargar listas al inicio
  useEffect(() => {
    (async () => {
      setEmpresas(await getEmpresas());
      setTiposDocumento(await getTiposDocumento());
    })();
  }, []);

  // actualizar lista de plantillas cuando cambian empresa o tipo
  useEffect(() => {
    if (empresaId && tipoDocumentoId) {
      listPlantillas(empresaId, tipoDocumentoId).then(setPlantillas);
    } else {
      setPlantillas([]);
    }
  }, [empresaId, tipoDocumentoId]);

  // inicializar diseñador una sola vez al montar
  useEffect(() => {
    buildDesigner();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function buildDesigner() {
    setLoading(true);
    if (designer.current) {
      try { (designer.current as any).destroy?.(); } catch (e) { /* ignore */ }
      designer.current = null;
    }
    if (!designerRef.current) return;
    try {
      let template: Template = getBlankTemplate();
      const templateIdFromQuery = searchParams.get("template");
      searchParams.delete("template");
      setSearchParams(searchParams, { replace: true });
      localStorage.removeItem("template");

      if (plantillaSeleccionada) {
        const tpl = await getPlantillaDocumento(plantillaSeleccionada);
        if (tpl) template = tpl;
      } else if (templateIdFromQuery) {
        const templateJson = await getTemplateById(templateIdFromQuery);
        checkTemplate(templateJson);
        template = templateJson;
      }

      designer.current = new Designer({
        domContainer: designerRef.current,
        template,
        options: {
          font: getFontsData(),
          lang: 'es',
          labels: {
            'signature.clear': "🗑️",
          },
          theme: {
            token: { colorPrimary: "#25c2a0" },
          },
          icons: {
            multiVariableText:
              '<svg fill="#000000" width="24px" height="24px" viewBox="0 0 24 24"><path d="M6.643,13.072,17.414,2.3a1.027,1.027,0,0,1,1.452,0L20.7,4.134a1.027,1.027,0,0,1,0,1.452L9.928,16.357,5,18ZM21,20H3a1,1,0,0,0,0,2H21a1,1,0,0,0,0-2Z"/></svg>',
          },
          maxZoom: 250,
        },
        plugins: getPlugins(),
      });
      designer.current.onSaveTemplate(onSaveTemplate);
    setLoading(false);

    } catch (error) {
      console.error(error);
    setLoading(false);
    }
}

  const onChangeBasePDF = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      readFile(e.target.files[0], "dataURL").then(async (basePdf) => {
        if (designer.current) {
          const newTemplate = cloneDeep(designer.current.getTemplate());
          newTemplate.basePdf = basePdf;
          designer.current.updateTemplate(newTemplate);
        }
      });
    }
  };

  const onDownloadTemplate = () => {
    if (designer.current) {
      downloadJsonFile(designer.current.getTemplate(), "template");
      toast.success(
        <div>
          <p>Plantilla descargada</p>
        </div>
      );
    }
  };

  const onSaveTemplate = async (template?: Template) => {
    if (designer.current) {
      
      // toast.success("Plantilla guardada en servidor");
    if (empresaId && tipoDocumentoId) {
      await savePlantillaDocumento(empresaId, tipoDocumentoId, template || designer.current.getTemplate(), descripcion || undefined);
      toast.success('Plantilla guardada');
    }
    }
  };

  const onResetTemplate = () => {
    localStorage.removeItem("template");
    if (designer.current) {
      designer.current.updateTemplate(getBlankTemplate());
    }
  };

  const toggleEditingStaticSchemas = () => {
    if (!designer.current) return;

    if (!editingStaticSchemas) {
      const currentTemplate = cloneDeep(designer.current.getTemplate());
      if (!isBlankPdf(currentTemplate.basePdf)) {
        toast.error(<div>
          <p>La plantilla actual no puede editar el esquema estático.</p>
          
        </div>);
        return;
      }

      setOriginalTemplate(currentTemplate);

      const { width, height } = currentTemplate.basePdf;
      const staticSchema = currentTemplate.basePdf.staticSchema || [];
      designer.current.updateTemplate({
        ...currentTemplate,
        schemas: [staticSchema],
        basePdf: { width, height, padding: [0, 0, 0, 0] },
      });

      setEditingStaticSchemas(true);

    } else {
      const editedTemplate = designer.current.getTemplate();
      if (!originalTemplate) return;
      const merged = cloneDeep(originalTemplate);
      if (!isBlankPdf(merged.basePdf)) {
        toast.error("Formato de basePdf inválido");
        return;
      }

      merged.basePdf.staticSchema = editedTemplate.schemas[0];
      designer.current.updateTemplate(merged);

      setOriginalTemplate(null);
      setEditingStaticSchemas(false);
    }
  };

  useEffect(() => {
    if (designerRef.current) {
      buildDesigner();
    }
    return () => {
      designer.current?.destroy();
    };
  }, [plantillaSeleccionada]);

  const navItems: NavItem[] = [
    {
      label: '',
      content: (
        <Autocomplete<Empresa>
          disablePortal
          options={empresas}
          getOptionLabel={(o: Empresa)=> o.razon_social}
          sx={{ width: 250 }}
          size="small"
          value={empresas.find(e=>e.id===empresaId) || null}
          onChange={(_e, val)=>{
            const newId = val?.id || '';
            if (newId !== empresaId) {
              setEmpresaId(newId);
              setPlantillaSeleccionada('');
            }
          }}
          renderInput={(params: any)=> <TextField {...params} label="Empresa" />}
        />
      )
    },
    {
      label: '',
      content: (
        <TextField select size="small" label="Tipo"
          value={tipoDocumentoId}
          onChange={e=> {
            const v = e.target.value;
            if (v !== tipoDocumentoId) {
              setTipoDocumentoId(v);
              setPlantillaSeleccionada('');
            }
          }}
          sx={{ minWidth: 200 }}>
          <MenuItem value=""><em>Seleccione tipo</em></MenuItem>
          {tiposDocumento.map(td=> <MenuItem key={td.id} value={td.id}>{td.descripcion}</MenuItem>) }
        </TextField>
      )
    },
    {
      label: '',
      content: (
        <Autocomplete<PlantillaRow>
          options={plantillas}
          getOptionLabel={(p)=> p.descripcion || 'Plantilla'}
          size="small"
          sx={{ minWidth: 200 }}
          value={plantillas.find(p=>p.id===plantillaSeleccionada) || null}
          onChange={(_e, val)=>{
            const newId = val?.id || '';
            if (newId !== plantillaSeleccionada) {
              setPlantillaSeleccionada(newId);
              setDescripcion(val?.descripcion || '');
            }
          }}
          renderInput={(params)=> <TextField {...params} label="Plantilla" />}
        />
      )
    },
    // {
    //   label: "Change BasePDF",
    //   content: (
    //     <input
    //       disabled={editingStaticSchemas}
    //       type="file"
    //       accept="application/pdf"
    //       className={`w-full text-sm border rounded ${editingStaticSchemas ? "opacity-50 cursor-not-allowed" : ""
    //         }`}
    //       onChange={onChangeBasePDF}
    //     />
    {
      label: "",
      content: (
        <label>
          <input type="file" hidden accept="application/json" disabled={editingStaticSchemas}
            onChange={(e)=> handleLoadTemplate(e, designer.current)} />
          <Button variant="outlined" component="span" size="small" disabled={editingStaticSchemas}>Cargar PLANTILLA</Button>
        </label>
      ),
    },
    // {
    //   label: '',
    //   content: (
    //     <Button variant="outlined" size="small" startIcon={<LibraryAddIcon />} onClick={() => {
    //       if (designer.current) {
    //         // pdfme Designer v0.7 no expone addPage(); lo hacemos manual
    //         const tmpl = cloneDeep(designer.current.getTemplate());
    //         tmpl.schemas.push([]); // página en blanco (array vacío)
    //         designer.current.updateTemplate(tmpl);
    //         toast.info('Página Pie añadida; diseña aquí los totales y QR');
    //       }
    //     }}>Pie</Button>
    //   )
    // },
    {
      label: '',
      content: (
        <Stack direction="row" spacing={1}>
          <Button variant="contained" color="primary" size="small" onClick={()=> onSaveTemplate()} disabled={!empresaId || !tipoDocumentoId}>Guardar</Button>
          <Button variant="outlined" size="small" id="reset-template"
            disabled={editingStaticSchemas}
            className={`px-2 py-1 border rounded hover:bg-gray-100 w-full ${editingStaticSchemas ? "opacity-50 cursor-not-allowed" : ""
              }`}
            onClick={onResetTemplate}>Reset</Button>
        </Stack>
      ),
    },
    {
      label: "",
      content: (
        <div className="flex gap-2">
          <Button variant="outlined" size="small" disabled={editingStaticSchemas}
            className={`px-2 py-1 border rounded hover:bg-gray-100 w-full ${editingStaticSchemas ? "opacity-50 cursor-not-allowed" : ""
              }`}
            onClick={onDownloadTemplate}>Descargar</Button>
          <Button variant="contained" color="secondary" size="small" id="generate-pdf"
            disabled={editingStaticSchemas}
            className={`px-2 py-1 border rounded hover:bg-gray-100 w-full ${editingStaticSchemas ? "opacity-50 cursor-not-allowed" : ""
              }`}
            onClick={async ()=>{
              const t0=performance.now();
              await generatePDF(designer.current);
              toast.info(`PDF listo en ${Math.round(performance.now()-t0)}ms`);
            }}>Generar PDF</Button>
        </div>
      ),
    }
  ];

  return (
    <>
      <NavBar items={navItems} />
      <Box className="relative flex-1 w-full">
        {loading && (
          <Box className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-60 z-10">
            <CircularProgress />
          </Box>
        )}
        <div ref={designerRef} className="flex-1 w-full" />
      </Box>
      
    </>
  );
}

export default DesignerApp;
