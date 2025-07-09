import React, { useRef, useEffect, useCallback, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from 'react-toastify';
import { cloneDeep, Template, checkTemplate, Lang, isBlankPdf } from "@pdfme/common";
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
  const [plantillas, setPlantillas] = useState<PlantillaRow[]>([]);
  const [plantillaSeleccionada, setPlantillaSeleccionada] = useState<string>('');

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

  const buildDesigner = useCallback(async () => {
    if (!designerRef.current) return;
    try {
      let template: Template = getBlankTemplate();
      const templateIdFromQuery = searchParams.get("template");
      searchParams.delete("template");
      setSearchParams(searchParams, { replace: true });
      const templateFromLocal = localStorage.getItem("template");

      if (plantillaSeleccionada) {
        const tpl = await getPlantillaDocumento(empresaId, plantillaSeleccionada);
        if (tpl) template = tpl;
      } else if (templateIdFromQuery) {
        const templateJson = await getTemplateById(templateIdFromQuery);
        checkTemplate(templateJson);
        template = templateJson;
        if (!templateFromLocal) {
          localStorage.setItem("template", JSON.stringify(templateJson));
        }
      } else if (templateFromLocal) {
        const templateJson = JSON.parse(templateFromLocal) as Template;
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

    } catch (error) {
      localStorage.removeItem("template");
      console.error(error);
    }
  }, [searchParams, setSearchParams]);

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
      localStorage.setItem(
        "template",
        JSON.stringify(template || designer.current.getTemplate())
      );
      toast.success("Plantilla guardada");
    if (empresaId && tipoDocumentoId) {
      await savePlantillaDocumento(empresaId, tipoDocumentoId, template || designer.current.getTemplate());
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
  }, [designerRef, buildDesigner]);

  const navItems: NavItem[] = [
    {
      label: 'Empresa',
      content: (
        <select className="w-full border rounded px-2 py-1" value={empresaId}
          onChange={e => { setEmpresaId(e.target.value); setPlantillaSeleccionada(''); }}>
          <option value="">Seleccione empresa</option>
          {empresas.map(emp => <option key={emp.id} value={emp.id}>{emp.razon_social}</option>)}
        </select>
      )
    },
    {
      label: 'Tipo Doc',
      content: (
        <select className="w-full border rounded px-2 py-1" value={tipoDocumentoId}
          onChange={e => { setTipoDocumentoId(e.target.value); setPlantillaSeleccionada(''); }}>
          <option value="">Seleccione tipo</option>
          {tiposDocumento.map(td => <option key={td.id} value={td.id}>{td.descripcion}</option>)}
        </select>
      )
    },
    {
      label: 'Plantilla',
      content: (
        <select className="w-full border rounded px-2 py-1" value={plantillaSeleccionada} onChange={e => setPlantillaSeleccionada(e.target.value)}>
          <option value="">Nueva</option>
          {plantillas.map((p,i)=> <option key={i} value={p.tipo_documento_id}>{p.descripcion || `Plantilla ${i+1}`}</option>)}
        </select>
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
    //   ),
    // },
    {
      label: "Cargar Plantilla",
      content: (
        <input
          disabled={editingStaticSchemas}
          type="file"
          accept="application/json"
          className={`w-full text-sm border rounded ${editingStaticSchemas ? "opacity-50 cursor-not-allowed" : ""
            }`}
          onChange={(e) => handleLoadTemplate(e, designer.current)}
        />
      ),
    },
    // {
    //   label: "Editar Esquema Estatico",
    //   content: (
    //     <button
    //       className={`px-2 py-1 border rounded hover:bg-gray-100 w-full disabled:opacity-50 disabled:cursor-not-allowed`}
    //       onClick={toggleEditingStaticSchemas}
    //     >
    //       {editingStaticSchemas ? "End editing" : "Start editing"}
    //     </button>
    //   ),
    // },
    {
      label: "",
      content: (
        <div className="flex gap-2">
          <button
            id="save-local"
            disabled={editingStaticSchemas}
            className={`px-2 py-1 border rounded hover:bg-gray-100 w-full ${editingStaticSchemas ? "opacity-50 cursor-not-allowed" : ""
              }`}
            onClick={() => onSaveTemplate()}
          >
            Guardar Local
          </button>
          <button
            id="reset-template"
            disabled={editingStaticSchemas}
            className={`px-2 py-1 border rounded hover:bg-gray-100 w-full ${editingStaticSchemas ? "opacity-50 cursor-not-allowed" : ""
              }`}
            onClick={onResetTemplate}
          >
            Reset
          </button>
        </div>
      ),
    },
    {
      label: "",
      content: (
        <div className="flex gap-2">
          <button
            disabled={editingStaticSchemas}
            className={`px-2 py-1 border rounded hover:bg-gray-100 w-full ${editingStaticSchemas ? "opacity-50 cursor-not-allowed" : ""
              }`}
            onClick={onDownloadTemplate}
          >
            Descargar Plantilla
          </button>
          <button
            id="generate-pdf"
            disabled={editingStaticSchemas}
            className={`px-2 py-1 border rounded hover:bg-gray-100 w-full ${editingStaticSchemas ? "opacity-50 cursor-not-allowed" : ""
              }`}
            onClick={async () => {
              const startTimer = performance.now();
              await generatePDF(designer.current);
              const endTimer = performance.now();
              toast.info(`Generated PDF in ${Math.round(endTimer - startTimer)}ms ⚡️`);
            }}
          >
            Generar PDF
          </button>
        </div>
      ),
    }
  ];

  return (
    <>
      <NavBar items={navItems} />
      <div ref={designerRef} className="flex-1 w-full" />
    </>
  );
}

export default DesignerApp;
