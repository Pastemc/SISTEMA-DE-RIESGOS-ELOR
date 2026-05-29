import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Swal from 'sweetalert2';

// ─── SEVERIDAD ────────────────────────────────────────────────────────────────
const SEV_COLOR = (s) => {
  const n = parseFloat(s);
  if (isNaN(n)) return '#e0e0e0';
  return n <= 4 ? '#90EE90' : n <= 9 ? '#FFFF00' : n <= 12 ? '#FFA500' : '#FF0000';
};
const SEV_LABEL = (s) => { const n=parseFloat(s); if(isNaN(n))return''; return n<=4?'BAJO':n<=9?'MODERADO':n<=12?'ALTO':'EXTREMO'; };
const getBadge  = (n) => ({ BAJO:'success', MODERADO:'warning', ALTO:'orange', EXTREMO:'danger' }[n] || 'secondary');

// ─── MAPEO EXACTO DE COLUMNAS DEL EXCEL (por índice 0-based) ─────────────────
// Row 1 (idx 0): secciones  Row 2 (idx 1): cabeceras  Row 4+ (idx 3+): datos
const XL_COL = {
  // datosGenerales: B=1 … N=13
  codigo:               1,   // B
  nivel:                2,   // C
  gerencia_responsable: 3,   // D
  proceso:              4,   // E
  subproceso:           5,   // F
  codigo_riesgo:        6,   // G
  descripcion:          7,   // H
  procesos_impactados:  8,   // I
  foda:                 9,   // J
  grupos_interes:       10,  // K
  origen:               11,  // L
  frecuencia:           12,  // M
  tipo_riesgo:          13,  // N
  // riesgoInherente: O=14, P=15, Q=16 (severidad fórmula)
  probabilidad_inherente: 14, // O
  impacto_inherente:      15, // P
  // col 16=Q severidad (fórmula), col 17=R nivel (skip)
  // control: S=18 … Z=25
  codigo_control:         18, // S
  controles:              19, // T
  area_control:           20, // U
  responsable:            21, // V
  frecuencia_control:     22, // W
  oportunidad_control:    23, // X
  automatizacion_control: 24, // Y
  evidencia_control:      25, // Z
  // riesgoResidual: AA=26, AB=27, AC=28 sev, AD=29 nivel
  probabilidad_residual:  26, // AA
  impacto_residual:       27, // AB
  // col 28=AC severidad (fórmula), col 29=AD nivel (skip), col 30=AE skip
  // planAccion: AE=30, AF=31 … AK=37
  estrategia_respuesta:    30, // AE
  codigo_plan_accion:      31, // AF
  descripcion_plan_accion: 32, // AG
  area_responsable_plan:   33, // AH
  responsable_plan_accion: 34, // AI
  inicio_plan_accion:      35, // AJ
  estado_plan_accion:      36, // AK
  fin_plan_accion:         37, // AL
  // verificacion: AM=38 … AR=43
  fecha_prevista:          38, // AM
  plan_eficaz:             39, // AN
  fecha_verificacion:      40, // AO
  verificado_por:          41, // AP
  evidencia_verificacion:  42, // AQ
  observaciones:           43, // AR
  // indicadores: AS=44 … AX=49
  codigo_kri:                   44, // AS
  definicion_kri:               45, // AT
  frecuencia_kri:               46, // AU
  meta_kri:                     47, // AV
  kri_actual:                   48, // AW
  responsable_cumplimiento_kri: 49, // AX
};

// ─── SECCIONES ────────────────────────────────────────────────────────────────
const SECCIONES = {
  datosGenerales:  { bg:'#c00000', label:'DATOS GENERALES DEL RIESGO' },
  riesgoInherente: { bg:'#c00000', label:'EVALUACIÓN DE RIESGO INHERENTE' },
  control:         { bg:'#c00000', label:'CONTROL' },
  riesgoResidual:  { bg:'#c00000', label:'EVALUACIÓN DE RIESGO RESIDUAL' },
  planAccion:      { bg:'#c00000', label:'PLAN DE ACCIÓN' },
  verificacion:    { bg:'#c00000', label:'VERIFICACIÓN DE LA EFICACIA' },
  indicadores:     { bg:'#c00000', label:'INDICADORES' },
};

const COLS = {
  datosGenerales: [
    { key:'codigo',               label:'COD',                                               w:70  },
    { key:'nivel',                label:'Nivel',                                             w:90  },
    { key:'gerencia_responsable', label:'Gerencia Responsable',                              w:160 },
    { key:'proceso',              label:'Nombre del Proceso\n*Aplica solo a nivel procesos', w:160 },
    { key:'subproceso',           label:'Subproceso\n*Aplica solo a nivel procesos',         w:140 },
    { key:'codigo_riesgo',        label:'Código del Riesgo',                                 w:110 },
    { key:'descripcion',          label:'Descripción del riesgo',                            w:200 },
    { key:'procesos_impactados',  label:'Procesos impactados\n*Aplica solo a nivel entidad', w:160 },
    { key:'foda',                 label:'FODA\n*Aplica solo a nivel entidad',                w:120 },
    { key:'grupos_interes',       label:'Grupos de Interés\n*Aplica solo a nivel entidad',   w:150 },
    { key:'origen',               label:'Origen del Riesgo',                                 w:110 },
    { key:'frecuencia',           label:'Frecuencia del Riesgo',                             w:120 },
    { key:'tipo_riesgo',          label:'Tipo de Riesgo',                                    w:110 },
  ],
  riesgoInherente: [
    { key:'probabilidad_inherente', label:'Probabilidad\n(1-4)', w:110 },
    { key:'impacto_inherente',      label:'Impacto\n(1-4)',      w:100 },
    { key:'severidad_inherente',    label:'Severidad',           w:120, computed:true },
  ],
  control: [
    { key:'codigo_control',         label:'Código del Control',                                    w:120 },
    { key:'controles',              label:'Descripción del control',                               w:200 },
    { key:'area_control',           label:'Área a la que pertenece\nel responsable del control',   w:160 },
    { key:'responsable',            label:'Responsable del control',                               w:150 },
    { key:'frecuencia_control',     label:'Frecuencia del control',                                w:130 },
    { key:'oportunidad_control',    label:'Oportunidad del control',                               w:130 },
    { key:'automatizacion_control', label:'Automatización del control',                            w:140 },
    { key:'evidencia_control',      label:'Evidencia del control',                                 w:160 },
  ],
  riesgoResidual: [
    { key:'probabilidad_residual',  label:'Probabilidad\n(1-4)',      w:110 },
    { key:'impacto_residual',       label:'Impacto\n(1-4)',           w:100 },
    { key:'severidad_residual',     label:'Severidad',                w:120, computed:true },
    { key:'estrategia_respuesta',   label:'Estrategia de Respuesta',  w:150 },
    { key:'codigo_plan_accion_res', label:'Código del Plan de acción',w:140 },
  ],
  planAccion: [
    { key:'estrategia_respuesta2',   label:'Estrategia de Respuesta',                                                      w:140 },
    { key:'codigo_plan_accion',      label:'Código del Plan de acción',                                                     w:140 },
    { key:'descripcion_plan_accion', label:'Descripción del Plan de acción',                                                w:200 },
    { key:'area_responsable_plan',   label:'Área a la que pertenece el\nresponsable de realizar el plan de acción',         w:180 },
    { key:'responsable_plan_accion', label:'Responsable de realizar\nel plan de acción',                                    w:160 },
    { key:'inicio_plan_accion',      label:'Inicio de Plan de Acción',                                                      w:130 },
    { key:'estado_plan_accion',      label:'Estado de Plan de Acción',                                                      w:130 },
    { key:'fin_plan_accion',         label:'Fin del plan de acción',                                                        w:130 },
  ],
  verificacion: [
    { key:'fecha_prevista',          label:'Fecha prevista',                  w:110 },
    { key:'plan_eficaz',             label:'¿El plan de acción\nfue eficaz?', w:120 },
    { key:'fecha_verificacion',      label:'Fecha de verificación',           w:130 },
    { key:'verificado_por',          label:'Verificado por',                  w:130 },
    { key:'evidencia_verificacion',  label:'Evidencia',                       w:140 },
    { key:'observaciones',           label:'Observaciones',                   w:150 },
  ],
  indicadores: [
    { key:'codigo_kri',                   label:'Código KRI',                             w:100 },
    { key:'definicion_kri',               label:'Definición del KRI',                    w:200 },
    { key:'frecuencia_kri',               label:'Frecuencia',                             w:100 },
    { key:'meta_kri',                     label:'Meta del KRI',                           w:110 },
    { key:'kri_actual',                   label:'KRI Actual',                             w:100 },
    { key:'responsable_cumplimiento_kri', label:'Responsable de asegurar\nsu cumplimiento', w:180 },
  ],
};

const TABS = [
  { key:'datosGenerales',  label:'Datos Generales',  icon:'fa-clipboard-list' },
  { key:'riesgoInherente', label:'Riesgo Inherente', icon:'fa-chart-line'     },
  { key:'control',         label:'Control',          icon:'fa-shield-alt'     },
  { key:'riesgoResidual',  label:'Riesgo Residual',  icon:'fa-chart-bar'      },
  { key:'planAccion',      label:'Plan de Acción',   icon:'fa-tasks'          },
  { key:'verificacion',    label:'Verificación',     icon:'fa-check-double'   },
  { key:'indicadores',     label:'Indicadores KRI',  icon:'fa-tachometer-alt' },
];

const emptyForm = () => ({
  codigo:'', nivel:'PROCESO', area:'', gerencia_responsable:'', proceso:'',
  subproceso:'', categoria:'', descripcion:'', procesos_impactados:'', foda:'',
  grupos_interes:'', origen:'INTERNO', frecuencia:'RECURRENTE', tipo_riesgo:'OPERACIONAL',
  probabilidad_inherente:4, impacto_inherente:4,
  codigo_control:'', controles:'', area_control:'', responsable:'',
  frecuencia_control:'', oportunidad_control:'', automatizacion_control:'', evidencia_control:'',
  probabilidad_residual:1, impacto_residual:1, estrategia_respuesta:'', codigo_plan_accion:'',
  descripcion_plan_accion:'', area_responsable_plan:'', responsable_plan_accion:'',
  inicio_plan_accion:'', estado_plan_accion:'PENDIENTE', fin_plan_accion:'',
  fecha_prevista:'', plan_eficaz:'', fecha_verificacion:'', verificado_por:'',
  evidencia_verificacion:'', observaciones:'',
  codigo_kri:'', definicion_kri:'', frecuencia_kri:'', meta_kri:'', kri_actual:'',
  responsable_cumplimiento_kri:'',
});

// ─── CELDA EDITABLE ───────────────────────────────────────────────────────────
const EditableCell = ({ value, onChange, width, isComputed, computedBg }) => {
  const ref = useRef(null);
  const [editing, setEditing] = useState(false);
  // Sync value when it changes externally
  useEffect(() => {
    if (ref.current && !editing) {
      ref.current.innerText = value ?? '';
    }
  }, [value, editing]);

  if (isComputed) {
    return (
      <td style={{ border:'1px solid #d0d0d0', padding:'4px 6px', fontSize:11, backgroundColor:computedBg||'#e0e0e0', fontWeight:700, textAlign:'center', minWidth:width, maxWidth:width, whiteSpace:'nowrap', verticalAlign:'middle' }}>
        {value}
      </td>
    );
  }
  return (
    <td ref={ref} contentEditable suppressContentEditableWarning
      onFocus={() => setEditing(true)}
      onBlur={() => { setEditing(false); onChange(ref.current?.innerText ?? ''); }}
      style={{ border:editing?'2px solid #1565c0':'1px solid #d0d0d0', padding:'4px 6px', fontSize:11, backgroundColor:editing?'#fffde7':'inherit', minWidth:width, maxWidth:width, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis', cursor:'cell', outline:'none', verticalAlign:'middle' }}
      title={value}>
      {value ?? ''}
    </td>
  );
};

// ─── MODAL CARGA MASIVA IA (lee XLSX real con SheetJS) ───────────────────────
const CargaMasivaModal = ({ onClose, onImport }) => {
  const [loading,      setLoading]      = useState(false);
  const [preview,      setPreview]      = useState(null);
  const [progreso,     setProgreso]     = useState('');
  const [editableRows, setEditableRows] = useState([]);
  const fileRef = useRef();

  // Columnas en orden plano con su sección — construidas una sola vez
  const ALL_COLS = (() => {
    const cols = [];
    Object.entries(SECCIONES).forEach(([sec, { bg, label }]) => {
      COLS[sec].forEach(col => cols.push({ ...col, sec, secBg: bg, secLabel: label }));
    });
    return cols;
  })();

  // Colores de fondo suave por sección
  const SEC_BG = {
    datosGenerales:  '#fff8f8',
    riesgoInherente: '#f8f8ff',
    control:         '#f8fff8',
    riesgoResidual:  '#fffcf0',
    planAccion:      '#fdf8ff',
    verificacion:    '#f0fffc',
    indicadores:     '#f5f5f5',
  };

  const cellVal = (row, idx) => {
    const v = row[idx];
    if (v === null || v === undefined) return '';
    if (typeof v === 'string' && v.startsWith('=')) return '';
    return String(v).trim();
  };

  const excelDateToStr = (v) => {
    if (!v) return '';
    if (typeof v === 'number') {
      const d = new Date(Math.round((v - 25569) * 86400 * 1000));
      return d.toLocaleDateString('es-PE');
    }
    if (v instanceof Date) return v.toLocaleDateString('es-PE');
    return String(v);
  };

  const procesarXLSX = async (file) => {
    setLoading(true);
    setProgreso('Cargando SheetJS...');
    await new Promise((resolve, reject) => {
      if (window.XLSX) { resolve(); return; }
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
      s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });

    setProgreso(`Leyendo ${file.name}...`);
    const buf = await file.arrayBuffer();
    const wb  = window.XLSX.read(buf, { type:'array', cellDates:true });
    const ws  = wb.Sheets[wb.SheetNames[0]];

    setProgreso('Mapeando columnas con IA...');
    await new Promise(r => setTimeout(r, 100));

    const raw = window.XLSX.utils.sheet_to_json(ws, { header:1, defval:null, raw:true });

    setProgreso(`${raw.length} filas. Procesando...`);
    await new Promise(r => setTimeout(r, 100));

    const rows = [];
    for (let i = 3; i < raw.length; i++) {
      const r = raw[i];
      if (!r || !r[XL_COL.codigo]) continue;
      rows.push({
        _rowIdx: i,
        _id: Date.now() + i,
        _selected: true,
        codigo:               cellVal(r, XL_COL.codigo),
        nivel:                cellVal(r, XL_COL.nivel),
        gerencia_responsable: cellVal(r, XL_COL.gerencia_responsable),
        proceso:              cellVal(r, XL_COL.proceso),
        subproceso:           cellVal(r, XL_COL.subproceso),
        codigo_riesgo:        cellVal(r, XL_COL.codigo_riesgo),
        descripcion:          cellVal(r, XL_COL.descripcion),
        procesos_impactados:  cellVal(r, XL_COL.procesos_impactados),
        foda:                 cellVal(r, XL_COL.foda),
        grupos_interes:       cellVal(r, XL_COL.grupos_interes),
        origen:               cellVal(r, XL_COL.origen),
        frecuencia:           cellVal(r, XL_COL.frecuencia),
        tipo_riesgo:          cellVal(r, XL_COL.tipo_riesgo),
        probabilidad_inherente: cellVal(r, XL_COL.probabilidad_inherente),
        impacto_inherente:      cellVal(r, XL_COL.impacto_inherente),
        codigo_control:         cellVal(r, XL_COL.codigo_control),
        controles:              cellVal(r, XL_COL.controles),
        area_control:           cellVal(r, XL_COL.area_control),
        responsable:            cellVal(r, XL_COL.responsable),
        frecuencia_control:     cellVal(r, XL_COL.frecuencia_control),
        oportunidad_control:    cellVal(r, XL_COL.oportunidad_control),
        automatizacion_control: cellVal(r, XL_COL.automatizacion_control),
        evidencia_control:      cellVal(r, XL_COL.evidencia_control),
        probabilidad_residual:  cellVal(r, XL_COL.probabilidad_residual),
        impacto_residual:       cellVal(r, XL_COL.impacto_residual),
        estrategia_respuesta:   cellVal(r, XL_COL.estrategia_respuesta),
        codigo_plan_accion_res: cellVal(r, XL_COL.codigo_plan_accion),
        estrategia_respuesta2:  cellVal(r, XL_COL.estrategia_respuesta),
        codigo_plan_accion:      cellVal(r, XL_COL.codigo_plan_accion),
        descripcion_plan_accion: cellVal(r, XL_COL.descripcion_plan_accion),
        area_responsable_plan:   cellVal(r, XL_COL.area_responsable_plan),
        responsable_plan_accion: cellVal(r, XL_COL.responsable_plan_accion),
        inicio_plan_accion:      excelDateToStr(r[XL_COL.inicio_plan_accion]),
        estado_plan_accion:      cellVal(r, XL_COL.estado_plan_accion),
        fin_plan_accion:         excelDateToStr(r[XL_COL.fin_plan_accion]),
        fecha_prevista:          excelDateToStr(r[XL_COL.fecha_prevista]),
        plan_eficaz:             cellVal(r, XL_COL.plan_eficaz),
        fecha_verificacion:      excelDateToStr(r[XL_COL.fecha_verificacion]),
        verificado_por:          cellVal(r, XL_COL.verificado_por),
        evidencia_verificacion:  cellVal(r, XL_COL.evidencia_verificacion),
        observaciones:           cellVal(r, XL_COL.observaciones),
        codigo_kri:                   cellVal(r, XL_COL.codigo_kri),
        definicion_kri:               cellVal(r, XL_COL.definicion_kri),
        frecuencia_kri:               cellVal(r, XL_COL.frecuencia_kri),
        meta_kri:                     cellVal(r, XL_COL.meta_kri),
        kri_actual:                   cellVal(r, XL_COL.kri_actual),
        responsable_cumplimiento_kri: cellVal(r, XL_COL.responsable_cumplimiento_kri),
      });
    }

    setProgreso(`✓ ${rows.length} filas procesadas.`);
    setEditableRows(rows);
    setPreview({ nombre: file.name, total: rows.length });
    setLoading(false);
    setProgreso('');
  };

  const handleFile = async (e) => {
    const f = e.target.files?.[0] || e.dataTransfer?.files?.[0];
    if (!f) return;
    try { await procesarXLSX(f); }
    catch (err) { setLoading(false); Swal.fire({ icon:'error', title:'Error al leer', text: err.message }); }
  };

  const toggleRow    = (idx) => setEditableRows(prev => prev.map((r,i) => i===idx ? {...r, _selected:!r._selected} : r));
  const toggleAll    = ()    => { const all = editableRows.every(r=>r._selected); setEditableRows(prev => prev.map(r => ({...r, _selected:!all}))); };
  const updateField  = (idx, key, val) => setEditableRows(prev => prev.map((r,i) => i===idx ? {...r, [key]:val} : r));

  const importar = () => {
    const sel = editableRows.filter(r => r._selected);
    if (!sel.length) { Swal.fire({ icon:'warning', title:'Selecciona al menos una fila' }); return; }
    onImport(sel);
    onClose();
  };

  const selectedCount = editableRows.filter(r => r._selected).length;

  // XLCell: input UNCONTROLLED con key estable por fila+col+valor inicial
  // Usar defaultValue + key garantiza que React cree un nuevo DOM node
  // cuando cambie la fila, eliminando el bug de valor stale.
  const XLCell = ({ value, rowIdx, rowId, colKey, bg, w }) => {
    const inputRef = useRef(null);
    const [isFocused, setIsFocused] = useState(false);
    return (
      <td style={{ padding:0, border: isFocused ? '2px solid #1a73e8' : '1px solid #d3d3d3', minWidth:w, width:w, maxWidth:w, boxSizing:'border-box' }}>
        <input
          key={rowId + '-' + colKey}
          ref={inputRef}
          type="text"
          defaultValue={value ?? ''}
          onFocus={() => setIsFocused(true)}
          onBlur={e => { setIsFocused(false); updateField(rowIdx, colKey, e.target.value); }}
          onKeyDown={e => {
            if (e.key === 'Tab') {
              e.preventDefault();
              const row = e.currentTarget.closest('tr');
              const inputs = Array.from(row.querySelectorAll('input[type="text"]'));
              const ci = inputs.indexOf(e.currentTarget);
              const next = inputs[ci + (e.shiftKey ? -1 : 1)];
              if (next) { next.focus(); next.select(); }
            }
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              const tbody = e.currentTarget.closest('tbody');
              const rows  = Array.from(tbody.querySelectorAll('tr'));
              const curTr = e.currentTarget.closest('tr');
              const ri2   = rows.indexOf(curTr);
              const ci2   = Array.from(curTr.querySelectorAll('input[type="text"]')).indexOf(e.currentTarget);
              const nextTr = rows[ri2+1];
              if (nextTr) { const ins = nextTr.querySelectorAll('input[type="text"]'); if (ins[ci2]) { ins[ci2].focus(); ins[ci2].select(); } }
            }
            if (e.key === 'Escape') e.currentTarget.blur();
          }}
          style={{
            width:'100%', border:'none', outline:'none', padding:'3px 5px', fontSize:10,
            backgroundColor: isFocused ? '#e8f0fe' : (bg || '#fff'),
            cursor:'cell', boxSizing:'border-box', fontFamily:'inherit', color:'#202124',
          }}
        />
      </td>
    );
  };

  return (
    <div style={{ position:'fixed', inset:0, backgroundColor:'rgba(0,0,0,0.75)', zIndex:2100, display:'flex', alignItems:'center', justifyContent:'center', padding:12 }}>
      <div style={{ backgroundColor:'#fff', borderRadius:14, width:'100%', maxWidth:'99vw', maxHeight:'96vh', display:'flex', flexDirection:'column', boxShadow:'0 24px 70px rgba(0,0,0,0.5)', overflow:'hidden' }}>

        {/* Header */}
        <div style={{ backgroundColor:'#1565c0', padding:'12px 18px', color:'#fff', display:'flex', alignItems:'center', justifyContent:'space-between', flexShrink:0 }}>
          <div>
            <div style={{ fontSize:16, fontWeight:800 }}><i className="fas fa-robot mr-2"/>Carga Masiva con IA — Importar desde Excel</div>
            <div style={{ fontSize:11, opacity:0.85, marginTop:2 }}>Detecta automáticamente todas las columnas · Edita como en Excel antes de importar</div>
          </div>
          <button onClick={onClose} style={{ background:'rgba(255,255,255,0.2)', border:'none', color:'#fff', width:30, height:30, borderRadius:'50%', fontSize:16, cursor:'pointer' }}>×</button>
        </div>

        <div style={{ flex:1, overflowY:'auto', padding:16 }}>

          {/* Zona upload */}
          {!preview && (
            <>
              <div
                onClick={() => fileRef.current?.click()}
                onDragOver={e => e.preventDefault()}
                onDrop={e => { e.preventDefault(); handleFile({ dataTransfer: e.dataTransfer }); }}
                style={{ border:'3px dashed #1565c0', borderRadius:12, padding:40, textAlign:'center', cursor:'pointer', backgroundColor:'#f0f4ff', marginBottom:16 }}
              >
                <i className="fas fa-file-excel fa-3x" style={{ color:'#1d6f42', marginBottom:12 }}/>
                <div style={{ fontSize:16, fontWeight:700, color:'#1565c0', marginBottom:6 }}>Arrastra o haz clic para subir tu matriz Excel</div>
                <div style={{ fontSize:12, color:'#888' }}>Soporta .xlsx — Fila 1: títulos de sección · Fila 2: cabeceras · Fila 4+: datos</div>
                <input ref={fileRef} type="file" accept=".xlsx,.xls" onChange={handleFile} style={{ display:'none' }}/>
              </div>
              <div style={{ backgroundColor:'#e3f2fd', borderRadius:10, padding:14, fontSize:12 }}>
                <div style={{ fontWeight:700, marginBottom:6, color:'#1565c0' }}><i className="fas fa-info-circle mr-2"/>¿Cómo funciona la IA?</div>
                <ul style={{ margin:0, paddingLeft:18, lineHeight:2 }}>
                  <li>Lee la estructura exacta del Excel: <strong>Fila 1</strong> = títulos de sección, <strong>Fila 2</strong> = cabeceras, <strong>Fila 4+</strong> = datos reales</li>
                  <li>Las fórmulas (<code>=IF(...)</code>) se ignoran · La severidad se calcula automáticamente</li>
                  <li>Cada celda es editable — usa <strong>Tab / Enter</strong> para navegar como en Excel</li>
                </ul>
              </div>
            </>
          )}

          {/* Loading */}
          {loading && (
            <div style={{ textAlign:'center', padding:40 }}>
              <i className="fas fa-spinner fa-spin fa-2x" style={{ color:'#1565c0' }}/>
              <div style={{ fontSize:13, color:'#555', marginTop:12 }}>{progreso}</div>
            </div>
          )}

          {/* Preview */}
          {preview && !loading && (
            <div>
              {/* Info bar */}
              <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:10, flexWrap:'wrap' }}>
                <i className="fas fa-check-circle" style={{ color:'#4caf50', fontSize:20 }}/>
                <div>
                  <div style={{ fontWeight:700, fontSize:14 }}>{preview.nombre}</div>
                  <div style={{ fontSize:12, color:'#888' }}>{preview.total} filas · {selectedCount} seleccionadas · {ALL_COLS.length} columnas mapeadas</div>
                </div>
                <button onClick={() => { setPreview(null); setEditableRows([]); if (fileRef.current) fileRef.current.value=''; }}
                  className="btn btn-sm btn-outline-secondary ml-auto">
                  <i className="fas fa-sync mr-1"/>Cambiar archivo
                </button>
              </div>

              {/* ── SPREADSHEET EXCEL ── */}
              <div style={{ border:'2px solid #1a73e8', borderRadius:4, overflow:'hidden' }}>
                {/* Barra de fórmula estilo Excel */}
                <div style={{ backgroundColor:'#f1f3f4', padding:'4px 10px', borderBottom:'1px solid #dadce0', fontSize:10, color:'#555', display:'flex', gap:12 }}>
                  <span style={{ color:'#1a73e8', fontWeight:700 }}><i className="fas fa-table mr-1"/>Hoja: MATRIZ_Riesgo</span>
                  <span>· Columnas B→AX ({ALL_COLS.length} campos)</span>
                  <span style={{ marginLeft:'auto', color:'#888' }}>Tab / Enter para navegar · Esc para salir</span>
                </div>

                <div style={{ overflowX:'auto', overflowY:'auto', maxHeight:'58vh' }}>
                  <table style={{ borderCollapse:'collapse', tableLayout:'fixed', width:'max-content', fontSize:10 }}>
                    <thead style={{ position:'sticky', top:0, zIndex:30 }}>

                      {/* ── Fila 1: secciones ── */}
                      <tr style={{ height:22 }}>
                        {/* cols fijas: row-num, checkbox, estado */}
                        <th style={{ backgroundColor:'#3c4043', color:'#e8eaed', border:'1px solid #5f6368', padding:'3px 6px', minWidth:36, width:36, textAlign:'center', fontSize:9, position:'sticky', left:0, zIndex:40 }}></th>
                        <th style={{ backgroundColor:'#3c4043', color:'#e8eaed', border:'1px solid #5f6368', padding:'3px 4px', minWidth:28, width:28, textAlign:'center', position:'sticky', left:36, zIndex:40 }}>
                          <input type="checkbox" checked={editableRows.length>0 && editableRows.every(r=>r._selected)} onChange={toggleAll} style={{ cursor:'pointer', width:13, height:13 }}/>
                        </th>
                        <th style={{ backgroundColor:'#3c4043', color:'#e8eaed', border:'1px solid #5f6368', padding:'3px 4px', minWidth:22, width:22, textAlign:'center', fontSize:9, position:'sticky', left:64, zIndex:40 }}>✓</th>
                        {/* secciones */}
                        {Object.entries(SECCIONES).map(([sec, { bg, label }]) => (
                          <th key={'s1-'+sec} colSpan={COLS[sec].length}
                            style={{ backgroundColor:bg, color:'#fff', border:'1px solid rgba(255,255,255,0.25)', padding:'4px 8px', textAlign:'center', fontSize:10, fontWeight:700, whiteSpace:'nowrap', letterSpacing:0.2 }}>
                            {label}
                          </th>
                        ))}
                      </tr>

                      {/* ── Fila 2: letras Excel (B, C, D...) ── */}
                      <tr style={{ height:18 }}>
                        <th style={{ backgroundColor:'#3c4043', border:'1px solid #5f6368', minWidth:36, width:36, position:'sticky', left:0, zIndex:40 }}></th>
                        <th style={{ backgroundColor:'#3c4043', border:'1px solid #5f6368', minWidth:28, width:28, position:'sticky', left:36, zIndex:40 }}></th>
                        <th style={{ backgroundColor:'#3c4043', border:'1px solid #5f6368', minWidth:22, width:22, position:'sticky', left:64, zIndex:40 }}></th>
                        {ALL_COLS.map((col, ci) => {
                          // columna B=1, C=2 ... en Excel, ci=0 → B
                          const xlIdx = ci + 1; // 1-based offset dentro del rango B+
                          const letter = xlIdx < 26
                            ? String.fromCharCode(66 + ci)          // B..Z
                            : String.fromCharCode(64 + Math.floor((ci)/26)) + String.fromCharCode(66 + (ci % 26) - 1);
                          return (
                            <th key={'s2-'+col.sec+'-'+col.key}
                              style={{ backgroundColor: col.computed ? '#1a237e' : '#3c4043', color: col.computed ? '#e8eaf6' : '#9aa0a6', border:'1px solid #5f6368', padding:'2px 3px', textAlign:'center', fontSize:8, minWidth:Math.min(col.w,140), width:Math.min(col.w,140), fontFamily:'monospace' }}>
                              {letter}
                            </th>
                          );
                        })}
                      </tr>

                      {/* ── Fila 3: nombres de campo ── */}
                      <tr style={{ height:'auto' }}>
                        <th style={{ backgroundColor:'#e8eaed', color:'#3c4043', border:'1px solid #dadce0', padding:'4px 5px', textAlign:'center', fontSize:8, minWidth:36, width:36, position:'sticky', left:0, zIndex:40 }}>#</th>
                        <th style={{ backgroundColor:'#e8eaed', border:'1px solid #dadce0', minWidth:28, width:28, position:'sticky', left:36, zIndex:40 }}></th>
                        <th style={{ backgroundColor:'#e8eaed', border:'1px solid #dadce0', minWidth:22, width:22, position:'sticky', left:64, zIndex:40 }}></th>
                        {ALL_COLS.map(col => (
                          <th key={'s3-'+col.sec+'-'+col.key}
                            style={{ backgroundColor: col.computed ? '#e8eaf6' : '#f8f9fa', color: col.computed ? '#283593' : '#202124', border:'1px solid #dadce0', padding:'4px 5px', textAlign:'center', whiteSpace:'pre-line', verticalAlign:'middle', minWidth:Math.min(col.w,140), width:Math.min(col.w,140), fontSize:9, fontWeight:700, lineHeight:1.3 }}>
                            {col.label}
                          </th>
                        ))}
                      </tr>

                    </thead>
                    <tbody>
                      {editableRows.map((row, ri) => {
                        const sevI = (parseFloat(row.probabilidad_inherente)||0) * (parseFloat(row.impacto_inherente)||0);
                        const sevR = (parseFloat(row.probabilidad_residual)||0)  * (parseFloat(row.impacto_residual)||0);
                        const isSel = !!row._selected;
                        const rowBase = isSel ? (ri%2===0 ? '#ffffff' : '#f8fafc') : '#ffebee';
                        return (
                          <tr key={'r-'+row._id} style={{ backgroundColor: rowBase }}>
                            {/* Número de fila */}
                            <td style={{ backgroundColor: isSel ? '#e8eaed' : '#ffcdd2', color:'#5f6368', border:'1px solid #dadce0', padding:'2px 4px', textAlign:'right', fontSize:9, minWidth:36, width:36, fontWeight:600, userSelect:'none', position:'sticky', left:0, zIndex:10, paddingRight:6 }}>
                              {ri+1}
                            </td>
                            {/* Checkbox */}
                            <td style={{ backgroundColor: isSel ? '#e8eaed' : '#ffcdd2', border:'1px solid #dadce0', padding:'2px', textAlign:'center', minWidth:28, width:28, position:'sticky', left:36, zIndex:10 }}>
                              <input type="checkbox" checked={isSel} onChange={() => toggleRow(ri)} style={{ cursor:'pointer', width:13, height:13 }}/>
                            </td>
                            {/* Estado */}
                            <td style={{ backgroundColor: isSel ? '#e8eaed' : '#ffcdd2', border:'1px solid #dadce0', padding:'2px 3px', textAlign:'center', fontSize:10, minWidth:22, width:22, position:'sticky', left:64, zIndex:10 }}>
                              {isSel ? <span style={{ color:'#188038' }}>✓</span> : <span style={{ color:'#d93025' }}>✗</span>}
                            </td>
                            {/* Celdas de datos */}
                            {ALL_COLS.map(col => {
                              const w = Math.min(col.w, 140);
                              if (col.computed) {
                                const sv = col.key === 'severidad_inherente' ? sevI : sevR;
                                return (
                                  <td key={'c-'+col.sec+'-'+col.key+'-'+ri}
                                    style={{ backgroundColor: sv > 0 ? SEV_COLOR(sv) : '#e0e0e0', fontWeight:700, textAlign:'center', fontSize:10, border:'1px solid #ccc', minWidth:w, width:w, padding:'3px 4px', verticalAlign:'middle' }}>
                                    {sv > 0 ? sv : ''}
                                  </td>
                                );
                              }
                              return (
                                <XLCell
                                  key={'xc-'+col.sec+'-'+col.key+'-'+ri}
                                  value={row[col.key] ?? ''}
                                  rowIdx={ri}
                                  rowId={row._id}
                                  colKey={col.key}
                                  bg={SEC_BG[col.sec] || '#fff'}
                                  w={w}
                                />
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Barra de estado inferior */}
                <div style={{ backgroundColor:'#1a73e8', padding:'4px 12px', display:'flex', gap:16, fontSize:10 }}>
                  <span style={{ color:'#fff' }}><i className="fas fa-check-circle mr-1"/>{selectedCount} seleccionadas</span>
                  <span style={{ color:'#a8c7fa' }}>|</span>
                  <span style={{ color:'#fff' }}><i className="fas fa-times-circle mr-1"/>{editableRows.length - selectedCount} excluidas</span>
                  <span style={{ color:'#a8c7fa' }}>|</span>
                  <span style={{ color:'#c2e0ff' }}>Tab/Enter: navegar · Esc: salir · Desmarca fila para excluir</span>
                  <span style={{ color:'#a8c7fa', marginLeft:'auto' }}>{ALL_COLS.length} columnas · filas en rojo = excluidas</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding:'10px 18px', borderTop:'1px solid #eee', backgroundColor:'#f8f9fa', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink:0 }}>
          <div style={{ fontSize:12, color:'#555' }}>
            {preview && !loading && <><strong>{selectedCount}</strong> de {preview.total} filas seleccionadas</>}
          </div>
          <div style={{ display:'flex', gap:10 }}>
            <button className="btn btn-outline-secondary" onClick={onClose}>Cancelar</button>
            {preview && !loading && selectedCount > 0 && (
              <button className="btn" onClick={importar} style={{ backgroundColor:'#1565c0', color:'#fff', fontWeight:700 }}>
                <i className="fas fa-file-import mr-2"/>Importar {selectedCount} fila(s) a la tabla
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── MODAL GUARDAR EN BACKEND ─────────────────────────────────────────────────
const GuardarModal = ({ rows, areas, procesos, categorias, usuarios, onClose, onGuardado }) => {
  const [progreso,   setProgreso]   = useState([]);
  const [guardando,  setGuardando]  = useState(false);
  const [terminado,  setTerminado]  = useState(false);
  const [errores,    setErrores]    = useState([]);
  const [formExtra,  setFormExtra]  = useState({
    area: '', proceso: '', categoria: '', responsable_id: '', responsable_plan_id: '',
  });

  // Rows sin duplicar por codigo
  const rowsUnicos = rows.filter((r,i,arr) => arr.findIndex(x=>x.codigo===r.codigo)===i);

  const guardarTodo = async () => {
    setGuardando(true);
    setProgreso([]);
    const errs = [];
    const logs = [];

    for (const row of rowsUnicos) {
      try {
        logs.push(`⏳ Guardando ${row.codigo}...`);
        setProgreso([...logs]);

        const payload = {
          codigo:     row.codigo,
          nivel:      row.nivel || 'PROCESO',
          area:       parseInt(formExtra.area),
          gerencia_responsable: row.gerencia_responsable || '-',
          proceso:    parseInt(formExtra.proceso),
          categoria:  parseInt(formExtra.categoria),
          descripcion: row.descripcion || '-',
          origen:     row.origen || 'INTERNO',
          frecuencia: row.frecuencia || 'RECURRENTE',
          tipo_riesgo: row.tipo_riesgo || 'OPERACIONAL',
          probabilidad_inherente: parseFloat(row.probabilidad_inherente) || 1,
          impacto_inherente:      parseFloat(row.impacto_inherente) || 1,
          probabilidad_residual:  parseFloat(row.probabilidad_residual) || 1,
          impacto_residual:       parseFloat(row.impacto_residual) || 1,
        };
        const opcionales = ['subproceso','procesos_impactados','foda','grupos_interes',
          'codigo_control','controles','area_control','frecuencia_control','oportunidad_control',
          'automatizacion_control','evidencia_control','estrategia_respuesta','codigo_plan_accion',
          'descripcion_plan_accion','area_responsable_plan','estado_plan_accion','observaciones',
          'codigo_kri','definicion_kri','frecuencia_kri','meta_kri','kri_actual','responsable_cumplimiento_kri',
          'evidencia_verificacion','verificado_por','plan_eficaz'];
        opcionales.forEach(k => { if (row[k]) payload[k] = row[k]; });
        if (row.inicio_plan_accion && row.inicio_plan_accion !== '-') payload.inicio_plan_accion = row.inicio_plan_accion;
        if (row.fin_plan_accion && row.fin_plan_accion !== '-')     payload.fin_plan_accion = row.fin_plan_accion;
        if (formExtra.responsable_id)      payload.responsable             = parseInt(formExtra.responsable_id);
        if (formExtra.responsable_plan_id) payload.responsable_plan_accion = parseInt(formExtra.responsable_plan_id);

        await api.post('/riesgos/', payload);
        logs[logs.length-1] = `✅ ${row.codigo} guardado`;
        setProgreso([...logs]);
      } catch(err) {
        const msg = err.response?.data ? JSON.stringify(err.response.data).substring(0,120) : err.message;
        logs[logs.length-1] = `❌ ${row.codigo}: ${msg}`;
        setProgreso([...logs]);
        errs.push({ codigo:row.codigo, msg });
      }
    }

    setErrores(errs);
    setGuardando(false);
    setTerminado(true);
    if (errs.length === 0) onGuardado();
  };

  return (
    <div style={{ position:'fixed', inset:0, backgroundColor:'rgba(0,0,0,0.75)', zIndex:2200, display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
      <div style={{ backgroundColor:'#fff', borderRadius:14, width:'100%', maxWidth:700, maxHeight:'90vh', display:'flex', flexDirection:'column', overflow:'hidden' }}>
        <div style={{ backgroundColor:'#2e7d32', padding:'14px 20px', color:'#fff', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ fontSize:17, fontWeight:800 }}><i className="fas fa-save mr-2"/>Guardar en Base de Datos</div>
          <button onClick={onClose} style={{ background:'rgba(255,255,255,0.2)', border:'none', color:'#fff', width:30, height:30, borderRadius:'50%', fontSize:16, cursor:'pointer' }}>×</button>
        </div>
        <div style={{ flex:1, overflowY:'auto', padding:20 }}>
          {!guardando && !terminado && (
            <>
              <div className="alert alert-info" style={{ fontSize:12 }}>
                <i className="fas fa-info-circle mr-2"/>Se guardará <strong>{rowsUnicos.length} riesgo(s)</strong> en el sistema. Completa los campos requeridos del backend:
              </div>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label style={{ fontWeight:600, fontSize:13 }}>Área * (para todos los registros)</label>
                  <select className="form-control" value={formExtra.area} onChange={e=>setFormExtra(f=>({...f,area:e.target.value}))} style={{ borderColor:'#2e7d32' }}>
                    <option value="">Seleccione...</option>
                    {areas.map(a=><option key={a.id} value={a.id}>{a.nombre}</option>)}
                  </select>
                </div>
                <div className="col-md-6 mb-3">
                  <label style={{ fontWeight:600, fontSize:13 }}>Proceso * (para todos)</label>
                  <select className="form-control" value={formExtra.proceso} onChange={e=>setFormExtra(f=>({...f,proceso:e.target.value}))} style={{ borderColor:'#2e7d32' }}>
                    <option value="">Seleccione...</option>
                    {procesos.map(p=><option key={p.id} value={p.id}>{p.codigo} - {p.nombre}</option>)}
                  </select>
                </div>
                <div className="col-md-6 mb-3">
                  <label style={{ fontWeight:600, fontSize:13 }}>Categoría *</label>
                  <select className="form-control" value={formExtra.categoria} onChange={e=>setFormExtra(f=>({...f,categoria:e.target.value}))} style={{ borderColor:'#2e7d32' }}>
                    <option value="">Seleccione...</option>
                    {categorias.map(c=><option key={c.id} value={c.id}>{c.nombre}</option>)}
                  </select>
                </div>
                <div className="col-md-6 mb-3">
                  <label style={{ fontWeight:600, fontSize:13 }}>Responsable del control</label>
                  <select className="form-control" value={formExtra.responsable_id} onChange={e=>setFormExtra(f=>({...f,responsable_id:e.target.value}))} style={{ borderColor:'#2e7d32' }}>
                    <option value="">— opcional —</option>
                    {usuarios.map(u=><option key={u.id} value={u.id}>{u.nombre_completo}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ fontSize:11, color:'#888', marginBottom:12 }}>
                Los demás campos (gerencia, proceso texto, subproceso, descripción, origen, etc.) se toman directamente del Excel.
              </div>
              <div style={{ maxHeight:200, overflowY:'auto', border:'1px solid #eee', borderRadius:8, padding:10, fontSize:11 }}>
                {rowsUnicos.map((r,i) => (
                  <div key={i} style={{ padding:'3px 0', borderBottom:'1px solid #f0f0f0', display:'flex', gap:12 }}>
                    <span style={{ color:'#c00000', fontWeight:700, minWidth:80 }}>{r.codigo}</span>
                    <span style={{ color:'#555' }}>{(r.descripcion||'').substring(0,80)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
          {(guardando || terminado) && (
            <div>
              <div style={{ fontWeight:700, marginBottom:10, fontSize:13 }}>
                {guardando ? <><i className="fas fa-spinner fa-spin mr-2"/>Guardando registros...</> : terminado && errores.length===0 ? <><i className="fas fa-check-circle mr-2" style={{color:'#4caf50'}}/>¡Todo guardado correctamente!</> : <><i className="fas fa-exclamation-triangle mr-2" style={{color:'#f44336'}}/>{errores.length} error(es) detectados</>}
              </div>
              <div style={{ maxHeight:320, overflowY:'auto', border:'1px solid #eee', borderRadius:8, padding:10, fontFamily:'monospace', fontSize:11 }}>
                {progreso.map((l,i) => (
                  <div key={i} style={{ color: l.startsWith('✅')?'#2e7d32':l.startsWith('❌')?'#c62828':'#555', padding:'2px 0' }}>{l}</div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div style={{ padding:'12px 20px', borderTop:'1px solid #eee', backgroundColor:'#fafafa', display:'flex', justifyContent:'flex-end', gap:10 }}>
          <button className="btn btn-outline-secondary" onClick={onClose}>{terminado?'Cerrar':'Cancelar'}</button>
          {!guardando && !terminado && (
            <button className="btn" onClick={guardarTodo}
              disabled={!formExtra.area || !formExtra.proceso || !formExtra.categoria}
              style={{ backgroundColor:'#2e7d32', color:'#fff', fontWeight:700 }}>
              <i className="fas fa-save mr-2"/>Guardar {rowsUnicos.length} riesgo(s)
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── COMPONENTE PRINCIPAL ─────────────────────────────────────────────────────
const RiesgosContent = () => {
  const [riesgos,      setRiesgos]      = useState([]);
  const [areas,        setAreas]        = useState([]);
  const [procesos,     setProcesos]     = useState([]);
  const [categorias,   setCategorias]   = useState([]);
  const [usuarios,     setUsuarios]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [estadisticas, setEstadisticas] = useState(null);

  const [filtroArea,      setFiltroArea]      = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('');
  const [filtroNivel,     setFiltroNivel]     = useState('');

  const [showVistaFormato, setShowVistaFormato] = useState(false);
  const [riesgoFormato,    setRiesgoFormato]    = useState(null);
  const [excelRows,        setExcelRows]        = useState({});
  const [hayChanges,       setHayChanges]       = useState(false);

  const [showCargaMasiva, setShowCargaMasiva] = useState(false);
  const [showGuardar,     setShowGuardar]     = useState(false);
  const [rowsParaGuardar, setRowsParaGuardar] = useState([]);

  // Modal Crear/Editar
  const [showTabModal,       setShowTabModal]       = useState(false);
  const [activeTab,          setActiveTab]          = useState(0);
  const [tabCompleted,       setTabCompleted]       = useState({});
  const [modoEdicion,        setModoEdicion]        = useState(false);
  const [riesgoSeleccionado, setRiesgoSeleccionado] = useState(null);
  const [formData,           setFormData]           = useState(emptyForm());
  const [procesosFiltrados,  setProcesosFiltrados]  = useState([]);

  // Modal Área/Proceso
  const [showModalArea,    setShowModalArea]    = useState(false);
  const [showModalProceso, setShowModalProceso] = useState(false);
  const [formArea,    setFormArea]    = useState({ nombre:'', descripcion:'' });
  const [formProceso, setFormProceso] = useState({ codigo:'', nombre:'', descripcion:'', area:'' });

  // Encabezado editable
  const [encabezado, setEncabezado] = useState({
    empresa:'Electro Oriente S.A.',
    titulo:'MODELO DE MATRIZ DE RIESGOS Y CONTROLES OPERACIONALES',
    codigo_documento:'PGEP-024-F001', version:'02',
    fecha: new Date().toLocaleDateString('es-PE'),
    elaborado_por:'JEFE DEL DEPARTAMENTO DE PLANEAMIENTO Y REGULACIÓN',
    codigo_matriz:'MRC - E3.2', version_matriz:'04', fecha_aprobacion:'22/07/2025',
    aprobado_por:'GERENTE GENERAL',
    elaborado_gerencia:'Gerencia de Planeamiento, Gestión y Regulación',
    revisado_por:'Responsable de la Gestión Integral de Riesgos - GIR',
    aprobado_comite:'Comité Técnico de Riesgos - CTR',
  });

  useEffect(() => { cargarDatos(); }, [filtroArea, filtroCategoria, filtroNivel]);
  useEffect(() => {
    if (formData.area) setProcesosFiltrados(procesos.filter(p => p.area === parseInt(formData.area)));
    else setProcesosFiltrados([]);
  }, [formData.area, procesos]);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [arR, prR, caR, usR] = await Promise.all([api.get('/areas/'), api.get('/procesos/'), api.get('/categorias/'), api.get('/usuarios/')]);
      setAreas(arR.data); setProcesos(prR.data); setCategorias(caR.data); setUsuarios(usR.data);
      let url = '/riesgos/?';
      if (filtroArea)      url += `area=${filtroArea}&`;
      if (filtroCategoria) url += `categoria=${filtroCategoria}&`;
      if (filtroNivel)     url += `nivel=${filtroNivel}&`;
      const rR = await api.get(url);
      setRiesgos(rR.data);
      try { const eR = await api.get('/riesgos/estadisticas/'); setEstadisticas(eR.data); } catch{}
    } catch { Swal.fire({ icon:'error', title:'Error', text:'No se pudieron cargar los datos' }); }
    finally { setLoading(false); }
  };

  const inp = (name, val) => {
    if (name==='area') setFormData(f=>({...f,area:val,proceso:''}));
    else setFormData(f=>({...f,[name]:val}));
  };

  const buildBaseRow = useCallback((r) => {
    const proc = procesos.find(p=>p.id===r.proceso);
    return {
      codigo:r.codigo, nivel:r.nivel, gerencia_responsable:r.gerencia_responsable,
      proceso:proc?.nombre||'-', subproceso:r.subproceso||'-',
      codigo_riesgo:r.codigo, descripcion:r.descripcion,
      procesos_impactados:r.procesos_impactados||'-', foda:r.foda||'-', grupos_interes:r.grupos_interes||'-',
      origen:r.origen, frecuencia:r.frecuencia, tipo_riesgo:r.tipo_riesgo,
      probabilidad_inherente:String(r.probabilidad_inherente), impacto_inherente:String(r.impacto_inherente),
      codigo_control:r.codigo_control||'-', controles:r.controles||'-', area_control:r.area_control||'-',
      responsable:r.responsable_nombre||'-', frecuencia_control:r.frecuencia_control||'-',
      oportunidad_control:r.oportunidad_control||'-', automatizacion_control:r.automatizacion_control||'-',
      evidencia_control:r.evidencia_control||'-',
      probabilidad_residual:String(r.probabilidad_residual), impacto_residual:String(r.impacto_residual),
      estrategia_respuesta:r.estrategia_respuesta||'-', codigo_plan_accion_res:r.codigo_plan_accion||'-',
      estrategia_respuesta2:r.estrategia_respuesta||'-', codigo_plan_accion:r.codigo_plan_accion||'-',
      descripcion_plan_accion:r.descripcion_plan_accion||'-', area_responsable_plan:r.area_responsable_plan||'-',
      responsable_plan_accion:r.responsable_plan_accion_nombre||'-',
      inicio_plan_accion:r.inicio_plan_accion?new Date(r.inicio_plan_accion).toLocaleDateString():'-',
      estado_plan_accion:r.estado_plan_accion||'-',
      fin_plan_accion:r.fin_plan_accion?new Date(r.fin_plan_accion).toLocaleDateString():'-',
      fecha_prevista:r.fecha_prevista?new Date(r.fecha_prevista).toLocaleDateString():'-',
      plan_eficaz:r.plan_eficaz||'-',
      fecha_verificacion:r.fecha_verificacion?new Date(r.fecha_verificacion).toLocaleDateString():'-',
      verificado_por:r.verificado_por||'-', evidencia_verificacion:r.evidencia_verificacion||'-',
      observaciones:r.observaciones||'-',
      codigo_kri:r.codigo_kri||'-', definicion_kri:r.definicion_kri||'-', frecuencia_kri:r.frecuencia_kri||'-',
      meta_kri:r.meta_kri||'-', kri_actual:r.kri_actual||'-',
      responsable_cumplimiento_kri:r.responsable_cumplimiento_kri||'-',
    };
  }, [procesos]);

  const abrirVistaFormato = (r) => {
    setRiesgoFormato(r);
    if (r && r.id) {
      const base = buildBaseRow(r);
      const init = {};
      Object.keys(SECCIONES).forEach(sec => { init[sec] = [{ ...base, _id:0 }]; });
      setExcelRows(init);
    } else {
      const init = {}; Object.keys(SECCIONES).forEach(sec => { init[sec] = []; });
      setExcelRows(init);
    }
    setHayChanges(false);
    setShowVistaFormato(true);
  };

  const agregarFilaExcel = (seccion) => {
    const row = {}; COLS[seccion].forEach(c=>{row[c.key]='';});
    row._id = Date.now();
    setExcelRows(prev=>({...prev,[seccion]:[...(prev[seccion]||[]),row]}));
    setHayChanges(true);
  };

  const eliminarFilaExcel = (seccion, idx) => {
    if (idx===0) return;
    setExcelRows(prev=>({...prev,[seccion]:prev[seccion].filter((_,i)=>i!==idx)}));
    setHayChanges(true);
  };

  const updateCell = (seccion, rowIdx, colKey, val) => {
    setExcelRows(prev=>{
      const rows=[...prev[seccion]]; rows[rowIdx]={...rows[rowIdx],[colKey]:val};
      return {...prev,[seccion]:rows};
    });
    setHayChanges(true);
  };

  // Guardar cambios del formato al backend
  const guardarFormato = async () => {
    if (!riesgoFormato || !riesgoFormato.id) {
      // No riesgo to patch — show GuardarModal instead
      if (rowsParaGuardar.length > 0) { setShowGuardar(true); } 
      else { Swal.fire({ icon:'info', title:'Usa "Guardar en BD"', text:'Importa datos primero con el botón "Importar Excel" y luego usa "Guardar en BD"' }); }
      return;
    }
    try {
      const base = excelRows['datosGenerales']?.[0] || {};
      const inh  = excelRows['riesgoInherente']?.[0] || {};
      const ctrl = excelRows['control']?.[0] || {};
      const res  = excelRows['riesgoResidual']?.[0] || {};
      const plan = excelRows['planAccion']?.[0] || {};
      const ver  = excelRows['verificacion']?.[0] || {};
      const kri  = excelRows['indicadores']?.[0] || {};
      const payload = {
        gerencia_responsable: base.gerencia_responsable || riesgoFormato.gerencia_responsable,
        probabilidad_inherente: parseFloat(inh.probabilidad_inherente||riesgoFormato.probabilidad_inherente)||1,
        impacto_inherente:      parseFloat(inh.impacto_inherente||riesgoFormato.impacto_inherente)||1,
        codigo_control:      ctrl.codigo_control, controles:ctrl.controles, area_control:ctrl.area_control,
        frecuencia_control:  ctrl.frecuencia_control, oportunidad_control:ctrl.oportunidad_control,
        automatizacion_control:ctrl.automatizacion_control, evidencia_control:ctrl.evidencia_control,
        probabilidad_residual: parseFloat(res.probabilidad_residual||riesgoFormato.probabilidad_residual)||1,
        impacto_residual:      parseFloat(res.impacto_residual||riesgoFormato.impacto_residual)||1,
        estrategia_respuesta: res.estrategia_respuesta, codigo_plan_accion:res.codigo_plan_accion_res,
        descripcion_plan_accion:plan.descripcion_plan_accion, area_responsable_plan:plan.area_responsable_plan,
        estado_plan_accion:plan.estado_plan_accion,
        observaciones:ver.observaciones, verificado_por:ver.verificado_por,
        plan_eficaz:ver.plan_eficaz, evidencia_verificacion:ver.evidencia_verificacion,
        codigo_kri:kri.codigo_kri, definicion_kri:kri.definicion_kri, frecuencia_kri:kri.frecuencia_kri,
        meta_kri:kri.meta_kri, kri_actual:kri.kri_actual,
        responsable_cumplimiento_kri:kri.responsable_cumplimiento_kri,
      };
      Object.keys(payload).forEach(k => { if (!payload[k]) delete payload[k]; });
      await api.patch(`/riesgos/${riesgoFormato.id}/`, payload);
      setHayChanges(false);
      Swal.fire({ icon:'success', title:'Guardado', timer:1800, showConfirmButton:false });
      cargarDatos();
    } catch(err) {
      Swal.fire({ icon:'error', title:'Error al guardar', text:err.response?.data ? JSON.stringify(err.response.data).substring(0,200) : err.message });
    }
  };

  // Importar filas del Excel a la tabla del formato
  const handleImportarXLSX = (rows) => {
    // Combinar: la primera fila de cada sección es la base, el resto se agrega
    const newRows = {};
    Object.keys(SECCIONES).forEach(sec => { newRows[sec] = [...(excelRows[sec]||[])]; });
    rows.forEach(row => {
      Object.keys(SECCIONES).forEach(sec => {
        newRows[sec].push({ ...row, _id: Date.now() + Math.random() });
      });
    });
    setExcelRows(newRows);
    setHayChanges(true);
    setRowsParaGuardar(rows);
    Swal.fire({ icon:'success', title:`${rows.length} fila(s) importadas`, text:'Puedes editarlas en la tabla. Cuando estés conforme, haz clic en "Guardar Todo".', timer:3000, showConfirmButton:false });
  };

  // Modal Crear/Editar
  const abrirModalCrear = () => { setModoEdicion(false); setFormData(emptyForm()); setActiveTab(0); setTabCompleted({}); setShowTabModal(true); };
  const abrirModalEditar = (r) => {
    setModoEdicion(true); setRiesgoSeleccionado(r);
    setFormData({ codigo:r.codigo,nivel:r.nivel,area:r.area,gerencia_responsable:r.gerencia_responsable,proceso:r.proceso,subproceso:r.subproceso||'',categoria:r.categoria,descripcion:r.descripcion,procesos_impactados:r.procesos_impactados||'',foda:r.foda||'',grupos_interes:r.grupos_interes||'',origen:r.origen,frecuencia:r.frecuencia,tipo_riesgo:r.tipo_riesgo,probabilidad_inherente:r.probabilidad_inherente,impacto_inherente:r.impacto_inherente,codigo_control:r.codigo_control||'',controles:r.controles||'',area_control:r.area_control||'',responsable:r.responsable||'',frecuencia_control:r.frecuencia_control||'',oportunidad_control:r.oportunidad_control||'',automatizacion_control:r.automatizacion_control||'',evidencia_control:r.evidencia_control||'',probabilidad_residual:r.probabilidad_residual,impacto_residual:r.impacto_residual,estrategia_respuesta:r.estrategia_respuesta||'',codigo_plan_accion:r.codigo_plan_accion||'',descripcion_plan_accion:r.descripcion_plan_accion||'',area_responsable_plan:r.area_responsable_plan||'',responsable_plan_accion:r.responsable_plan_accion||'',inicio_plan_accion:r.inicio_plan_accion||'',estado_plan_accion:r.estado_plan_accion||'PENDIENTE',fin_plan_accion:r.fin_plan_accion||'',fecha_prevista:r.fecha_prevista||'',plan_eficaz:r.plan_eficaz||'',fecha_verificacion:r.fecha_verificacion||'',verificado_por:r.verificado_por||'',evidencia_verificacion:r.evidencia_verificacion||'',observaciones:r.observaciones||'',codigo_kri:r.codigo_kri||'',definicion_kri:r.definicion_kri||'',frecuencia_kri:r.frecuencia_kri||'',meta_kri:r.meta_kri||'',kri_actual:r.kri_actual||'',responsable_cumplimiento_kri:r.responsable_cumplimiento_kri||'' });
    setProcesosFiltrados(procesos.filter(p=>p.area===r.area));
    setActiveTab(0); setTabCompleted({0:true,1:true,2:true,3:true,4:true,5:true,6:true});
    setShowTabModal(true);
  };
  const cerrarTabModal = () => { setShowTabModal(false); setModoEdicion(false); setRiesgoSeleccionado(null); };

  const handleSubmit = async () => {
    try {
      const d = formData;
      const base = { codigo:d.codigo,nivel:d.nivel,area:parseInt(d.area),gerencia_responsable:d.gerencia_responsable,proceso:parseInt(d.proceso),categoria:parseInt(d.categoria),descripcion:d.descripcion,origen:d.origen,frecuencia:d.frecuencia,tipo_riesgo:d.tipo_riesgo,probabilidad_inherente:parseFloat(d.probabilidad_inherente),impacto_inherente:parseFloat(d.impacto_inherente),probabilidad_residual:parseFloat(d.probabilidad_residual),impacto_residual:parseFloat(d.impacto_residual) };
      ['subproceso','procesos_impactados','foda','grupos_interes','codigo_control','controles','area_control','frecuencia_control','oportunidad_control','automatizacion_control','evidencia_control','estrategia_respuesta','codigo_plan_accion','descripcion_plan_accion','area_responsable_plan','inicio_plan_accion','estado_plan_accion','fin_plan_accion','fecha_prevista','plan_eficaz','fecha_verificacion','verificado_por','evidencia_verificacion','observaciones','codigo_kri','definicion_kri','frecuencia_kri','meta_kri','kri_actual','responsable_cumplimiento_kri'].forEach(k=>{if(d[k])base[k]=d[k];});
      if(d.responsable)             base.responsable             = parseInt(d.responsable);
      if(d.responsable_plan_accion) base.responsable_plan_accion = parseInt(d.responsable_plan_accion);
      if(modoEdicion) { await api.put(`/riesgos/${riesgoSeleccionado.id}/`,base); Swal.fire({icon:'success',title:'Actualizado',timer:2000,showConfirmButton:false}); }
      else            { await api.post('/riesgos/',base); Swal.fire({icon:'success',title:'Creado',timer:2000,showConfirmButton:false}); }
      cerrarTabModal(); cargarDatos();
    } catch(err) {
      Swal.fire({icon:'error',title:'Error',text:err.response?.data?Object.entries(err.response.data).map(([k,v])=>`${k}: ${Array.isArray(v)?v.join(', '):v}`).join('\n'):'Error al guardar',width:600});
    }
  };

  const eliminarRiesgo = async (id) => {
    const r = await Swal.fire({title:'¿Eliminar?',text:'Se desactivará el riesgo',icon:'warning',showCancelButton:true,confirmButtonColor:'#d33',cancelButtonColor:'#3085d6',confirmButtonText:'Sí, eliminar',cancelButtonText:'Cancelar'});
    if(r.isConfirmed){try{await api.delete(`/riesgos/${id}/`);Swal.fire({icon:'success',title:'Eliminado',timer:1500,showConfirmButton:false});cargarDatos();}catch{Swal.fire({icon:'error',title:'Error',text:'No se pudo eliminar'});}}
  };

  const abrirModalArea = () => { setFormArea({nombre:'',descripcion:''});setShowModalArea(true); };
  const abrirModalProceso = () => { if(!formData.area){Swal.fire({icon:'warning',title:'Atención',text:'Primero selecciona un área'});return;} setFormProceso({codigo:'',nombre:'',descripcion:'',area:formData.area});setShowModalProceso(true); };
  const handleAreaSubmit = async(e)=>{e.preventDefault();try{const res=await api.post('/areas/',formArea);const ar=await api.get('/areas/');setAreas(ar.data);setFormData(f=>({...f,area:res.data.id}));Swal.fire({icon:'success',title:'Área creada',timer:1500,showConfirmButton:false});setShowModalArea(false);}catch(err){Swal.fire({icon:'error',title:'Error',text:err.response?.data?.nombre?.[0]||'Error'});}};
  const handleProcesoSubmit = async(e)=>{e.preventDefault();try{const res=await api.post('/procesos/',formProceso);const pr=await api.get('/procesos/');setProcesos(pr.data);setProcesosFiltrados(pr.data.filter(p=>p.area===parseInt(formData.area)));setFormData(f=>({...f,proceso:res.data.id}));Swal.fire({icon:'success',title:'Proceso creado',timer:1500,showConfirmButton:false});setShowModalProceso(false);}catch(err){Swal.fire({icon:'error',title:'Error',text:err.response?.data?.codigo?.[0]||err.response?.data?.nombre?.[0]||'Error'});}}; 

  // ─── TABLA EXCEL ──────────────────────────────────────────────────────────
  const renderTablaExcel = () => {
    if (!riesgoFormato) return null;
    const maxRows = Math.max(1, ...Object.values(excelRows).map(r=>r.length));
    const rowBg = (i) => i%2===0?'#ffffff':'#f7f7f7';
    return (
      <div style={{ border:'2px solid #ccc', borderRadius:6, marginBottom:20, overflow:'hidden' }}>
        {/* Barra de herramientas */}
        <div style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 12px', backgroundColor:'#f5f5f5', borderBottom:'1px solid #ddd', flexWrap:'wrap' }}>
          <span style={{ fontWeight:700, fontSize:13 }}><i className="fas fa-table mr-2"/>Tabla Editable — {riesgoFormato.codigo}</span>
          <div style={{ marginLeft:'auto', display:'flex', gap:8, flexWrap:'wrap' }}>
            <button onClick={()=>setShowCargaMasiva(true)} className="btn btn-sm" style={{ backgroundColor:'#1565c0', color:'#fff', fontSize:11 }}>
              <i className="fas fa-file-excel mr-1"/>Importar Excel
            </button>
            {rowsParaGuardar.length > 0 && (
              <button onClick={()=>setShowGuardar(true)} className="btn btn-sm" style={{ backgroundColor:'#1d6f42', color:'#fff', fontSize:11 }}>
                <i className="fas fa-database mr-1"/>Guardar en BD ({rowsParaGuardar.length})
              </button>
            )}
            {hayChanges && (
              <button onClick={guardarFormato} className="btn btn-sm btn-success">
                <i className="fas fa-save mr-1"/>Guardar Cambios
              </button>
            )}
          </div>
        </div>
        {/* Tabla */}
        <div style={{ overflowX:'auto' }}>
          <table style={{ borderCollapse:'collapse', tableLayout:'fixed', width:'max-content' }}>
            <thead>
              <tr>
                {Object.entries(SECCIONES).map(([sec,{bg,label}]) => (
                  <th key={sec} colSpan={COLS[sec].length+1} style={{ backgroundColor:bg, color:'#fff', fontSize:11, fontWeight:700, border:'1px solid rgba(255,255,255,0.25)', padding:'7px 10px', textAlign:'center', whiteSpace:'nowrap' }}>
                    {label}
                    <button onClick={()=>agregarFilaExcel(sec)} style={{ marginLeft:10, backgroundColor:'rgba(255,255,255,0.2)', border:'1.5px solid rgba(255,255,255,0.7)', color:'#fff', borderRadius:12, padding:'1px 9px', fontSize:10, fontWeight:700, cursor:'pointer' }}>+ Fila</button>
                  </th>
                ))}
              </tr>
              <tr>
                {Object.entries(SECCIONES).map(([sec]) => (
                  <>
                    {COLS[sec].map(col=>(
                      <th key={`h-${sec}-${col.key}`} style={{ backgroundColor:'#eeeeee', color:'#222', fontSize:10, fontWeight:700, border:'1px solid #ddd', padding:'5px 6px', textAlign:'center', whiteSpace:'pre-line', verticalAlign:'middle', minWidth:col.w, width:col.w }}>{col.label}</th>
                    ))}
                    <th key={`h-${sec}-accs`} style={{ backgroundColor:'#eeeeee', border:'1px solid #ddd', minWidth:34, width:34 }}/>
                  </>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({length:maxRows}).map((_,rowIdx)=>(
                <tr key={rowIdx}>

                  {Object.entries(SECCIONES).map(([sec])=>{
                    const row = excelRows[sec]?.[rowIdx]||null;
                    return (
                      <>
                        {COLS[sec].map(col=>{
                          if(!row) return <td key={`${sec}-${col.key}-${rowIdx}`} style={{ border:'1px solid #e8e8e8', minWidth:col.w, backgroundColor:rowBg(rowIdx) }}/>;
                          if(col.computed){
                            const sv = col.key==='severidad_inherente'
                              ? (parseFloat(row.probabilidad_inherente)||0)*(parseFloat(row.impacto_inherente)||0)
                              : (parseFloat(row.probabilidad_residual)||0)*(parseFloat(row.impacto_residual)||0);
                            return <EditableCell key={`${sec}-${col.key}-${rowIdx}`} value={sv||''} onChange={()=>{}} width={col.w} isComputed computedBg={SEV_COLOR(sv)}/>;
                          }
                          return <EditableCell key={`${sec}-${col.key}-${rowIdx}`} value={row[col.key]??''} onChange={val=>updateCell(sec,rowIdx,col.key,val)} width={col.w}/>;
                        })}
                        <td key={`${sec}-accs-${rowIdx}`} style={{ border:'1px solid #e8e8e8', textAlign:'center', padding:'2px 3px', width:34, backgroundColor:rowBg(rowIdx) }}>
                          {row && rowIdx>0 && (
                            <button onClick={()=>eliminarFilaExcel(sec,rowIdx)} style={{ background:'#dc3545', border:'none', color:'#fff', borderRadius:3, padding:'2px 5px', cursor:'pointer', fontSize:10 }} title="Eliminar"><i className="fas fa-trash"/></button>
                          )}
                        </td>
                      </>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // ─── RENDER TAB CONTENT ───────────────────────────────────────────────────
  const renderTabContent = () => {
    const key = TABS[activeTab]?.key;
    const sevI = parseFloat(formData.probabilidad_inherente||1)*parseFloat(formData.impacto_inherente||1);
    const sevR = parseFloat(formData.probabilidad_residual||1)*parseFloat(formData.impacto_residual||1);
    const F=(label,field,type='text',opts=null,required=false,disabled=false,col='col-md-6')=>(
      <div className={`${col} mb-3`} key={field}>
        <label style={{fontWeight:600,fontSize:13,color:'#333',marginBottom:4,display:'block'}}>{label}{required&&<span style={{color:'#c00000'}}> *</span>}</label>
        {type==='select'?(<select className="form-control" value={formData[field]||''} onChange={e=>inp(field,e.target.value)} required={required} disabled={disabled} style={{borderColor:'#c00000',borderRadius:6}}>{opts.map(o=><option key={o.v} value={o.v}>{o.l}</option>)}</select>)
        :type==='textarea'?(<textarea className="form-control" rows="3" value={formData[field]||''} onChange={e=>inp(field,e.target.value)} required={required} style={{borderColor:'#c00000',borderRadius:6}}/>)
        :(<input type={type} className="form-control" value={formData[field]||''} onChange={e=>inp(field,e.target.value)} required={required} disabled={disabled} style={{borderColor:'#c00000',borderRadius:6}}/>)}
      </div>
    );
    const SevCard=({s})=>(<div style={{padding:'14px 20px',borderRadius:10,backgroundColor:SEV_COLOR(s),border:'1px solid #ccc',display:'flex',alignItems:'center',gap:16}}><span style={{fontSize:36,fontWeight:900}}>{s.toFixed(2)}</span><span style={{fontSize:16,fontWeight:700}}>{SEV_LABEL(s)}</span></div>);
    if(key==='datosGenerales')return(<div className="row">{F('Código *','codigo','text',null,true,modoEdicion)}{F('Nivel *','nivel','select',[{v:'PROCESO',l:'Proceso'},{v:'ESTRATEGICO',l:'Estratégico'},{v:'OPERACIONAL',l:'Operacional'}],true)}{F('Gerencia Responsable *','gerencia_responsable','text',null,true)}<div className="col-md-6 mb-3"><label style={{fontWeight:600,fontSize:13,marginBottom:4,display:'block'}}>Área (sistema) * <button type="button" className="btn btn-xs btn-success ml-2" onClick={abrirModalArea}><i className="fas fa-plus"/></button></label><select className="form-control" value={formData.area||''} onChange={e=>inp('area',e.target.value)} required style={{borderColor:'#c00000',borderRadius:6}}><option value="">Seleccione...</option>{areas.map(a=><option key={a.id} value={a.id}>{a.nombre}</option>)}</select></div><div className="col-md-6 mb-3"><label style={{fontWeight:600,fontSize:13,marginBottom:4,display:'block'}}>Proceso * <button type="button" className="btn btn-xs btn-success ml-2" onClick={abrirModalProceso} disabled={!formData.area}><i className="fas fa-plus"/></button></label><select className="form-control" value={formData.proceso||''} onChange={e=>inp('proceso',e.target.value)} required disabled={!formData.area} style={{borderColor:'#c00000',borderRadius:6}}><option value="">{formData.area?'Seleccione...':'Primero selecciona un área'}</option>{procesosFiltrados.map(p=><option key={p.id} value={p.id}>{p.codigo} - {p.nombre}</option>)}</select></div>{F('Subproceso','subproceso')}{F('Categoría *','categoria','select',[{v:'',l:'Seleccione...'}, ...categorias.map(c=>({v:c.id,l:c.nombre}))],true)}{F('Descripción del Riesgo *','descripcion','textarea',null,true,false,'col-12')}{F('Origen del Riesgo *','origen','select',[{v:'INTERNO',l:'Interno'},{v:'EXTERNO',l:'Externo'}],true)}{F('Frecuencia del Riesgo *','frecuencia','select',[{v:'RECURRENTE',l:'Recurrente'},{v:'NO_RECURRENTE',l:'No Recurrente'}],true)}{F('Tipo de Riesgo *','tipo_riesgo','select',[{v:'OPERACIONAL',l:'Operacional'},{v:'FINANCIERO',l:'Financiero'},{v:'ESTRATEGICO',l:'Estratégico'},{v:'CUMPLIMIENTO',l:'Cumplimiento'},{v:'REPUTACIONAL',l:'Reputacional'},{v:'TECNOLOGICO',l:'Tecnológico'}],true)}{formData.nivel==='ESTRATEGICO'&&<><div className="col-12 mb-2"><hr/><small style={{color:'#c00000',fontWeight:700}}>⚠ Solo a nivel entidad</small></div>{F('Procesos Impactados','procesos_impactados','textarea',null,false,false,'col-12')}{F('FODA','foda')}{F('Grupos de Interés','grupos_interes')}</>}</div>);
    if(key==='riesgoInherente')return(<div className="row"><div className="col-12 mb-3"><div style={{background:'#c00000',borderRadius:8,padding:'12px 18px',color:'#fff',fontSize:13}}><i className="fas fa-info-circle mr-2"/>Evalúa el riesgo <strong>antes</strong> de aplicar controles.</div></div><div className="col-md-6 mb-3"><label style={{fontWeight:600,fontSize:13}}>Probabilidad (1-4) *</label><input type="number" className="form-control form-control-lg" min="1" max="4" value={formData.probabilidad_inherente} onChange={e=>inp('probabilidad_inherente',e.target.value)} style={{borderColor:'#c00000',fontSize:28,textAlign:'center',fontWeight:700}}/><div style={{display:'flex',justifyContent:'space-between',fontSize:10,color:'#888',marginTop:4}}><span>1=Raro</span><span>2=Poco probable</span><span>3=Probable</span><span>4=Casi certero</span></div></div><div className="col-md-6 mb-3"><label style={{fontWeight:600,fontSize:13}}>Impacto (1-4) *</label><input type="number" className="form-control form-control-lg" min="1" max="4" value={formData.impacto_inherente} onChange={e=>inp('impacto_inherente',e.target.value)} style={{borderColor:'#c00000',fontSize:28,textAlign:'center',fontWeight:700}}/><div style={{display:'flex',justifyContent:'space-between',fontSize:10,color:'#888',marginTop:4}}><span>1=Insignificante</span><span>2=Menor</span><span>3=Moderado</span><span>4=Catastrófico</span></div></div><div className="col-12"><label style={{fontWeight:600,fontSize:13,marginBottom:8,display:'block'}}>Severidad</label><SevCard s={sevI}/></div><div className="col-12 mt-3"><table className="table table-bordered table-sm" style={{fontSize:11,textAlign:'center'}}><thead style={{backgroundColor:'#f2f2f2'}}><tr><th>P \ I</th><th>1</th><th>2</th><th>3</th><th>4</th></tr></thead><tbody>{[4,3,2,1].map(p=><tr key={p}><td><strong>{p}</strong></td>{[1,2,3,4].map(i=><td key={i} style={{backgroundColor:SEV_COLOR(p*i),fontWeight:700}}>{p*i}</td>)}</tr>)}</tbody></table></div></div>);
    if(key==='control')return(<div className="row">{F('Código del Control','codigo_control')}{F('Área a la que pertenece el responsable del control','area_control')}{F('Responsable del control','responsable','select',[{v:'',l:'Seleccione...'}, ...usuarios.map(u=>({v:u.id,l:u.nombre_completo}))])}{F('Frecuencia del control','frecuencia_control')}{F('Oportunidad del control','oportunidad_control','select',[{v:'',l:'—'},{v:'Preventivo',l:'Preventivo'},{v:'Detectivo',l:'Detectivo'},{v:'Correctivo',l:'Correctivo'}])}{F('Automatización del control','automatizacion_control','select',[{v:'',l:'—'},{v:'Manual',l:'Manual'},{v:'Semiautomático',l:'Semiautomático'},{v:'Automático',l:'Automático'}])}{F('Descripción del control','controles','textarea',null,false,false,'col-12')}{F('Evidencia del control','evidencia_control','textarea',null,false,false,'col-12')}</div>);
    if(key==='riesgoResidual')return(<div className="row"><div className="col-12 mb-3"><div style={{background:'#c00000',borderRadius:8,padding:'12px 18px',color:'#fff',fontSize:13}}><i className="fas fa-info-circle mr-2"/>Evalúa el riesgo <strong>después</strong> de aplicar controles.</div></div><div className="col-md-6 mb-3"><label style={{fontWeight:600,fontSize:13}}>Probabilidad Residual (1-4) *</label><input type="number" className="form-control form-control-lg" min="1" max="4" value={formData.probabilidad_residual} onChange={e=>inp('probabilidad_residual',e.target.value)} style={{borderColor:'#c00000',fontSize:28,textAlign:'center',fontWeight:700}}/></div><div className="col-md-6 mb-3"><label style={{fontWeight:600,fontSize:13}}>Impacto Residual (1-4) *</label><input type="number" className="form-control form-control-lg" min="1" max="4" value={formData.impacto_residual} onChange={e=>inp('impacto_residual',e.target.value)} style={{borderColor:'#c00000',fontSize:28,textAlign:'center',fontWeight:700}}/></div><div className="col-12"><label style={{fontWeight:600,fontSize:13,marginBottom:8,display:'block'}}>Severidad Residual</label><SevCard s={sevR}/></div><div className="col-12 mt-3"><div style={{border:'2px dashed #ddd',borderRadius:8,padding:16,backgroundColor:'#fafafa'}}><div style={{fontWeight:700,marginBottom:12,fontSize:13}}>📊 Inherente vs Residual</div><div className="row text-center"><div className="col-md-5"><div style={{fontSize:11,color:'#888',marginBottom:6}}>INHERENTE</div><SevCard s={sevI}/></div><div className="col-md-2 d-flex align-items-center justify-content-center"><i className="fas fa-arrow-right fa-2x" style={{color:'#ccc'}}/></div><div className="col-md-5"><div style={{fontSize:11,color:'#888',marginBottom:6}}>RESIDUAL</div><SevCard s={sevR}/></div></div></div></div></div>);
    if(key==='planAccion')return(<div className="row">{F('Estrategia de Respuesta','estrategia_respuesta','select',[{v:'',l:'—'},{v:'REDUCIR_MITIGAR',l:'Reducir o Mitigar'},{v:'RETENER',l:'Retener'},{v:'TRANSFERIR',l:'Transferir'},{v:'EVITAR',l:'Evitar'}])}{F('Código del Plan de Acción','codigo_plan_accion')}{F('Descripción del Plan de Acción','descripcion_plan_accion','textarea',null,false,false,'col-12')}{F('Área a la que pertenece el responsable','area_responsable_plan')}{F('Responsable de realizar el plan de acción','responsable_plan_accion','select',[{v:'',l:'Seleccione...'}, ...usuarios.map(u=>({v:u.id,l:u.nombre_completo}))])}{F('Inicio de Plan de Acción','inicio_plan_accion','date')}{F('Estado de Plan de Acción','estado_plan_accion','select',[{v:'',l:'—'},{v:'PENDIENTE',l:'Pendiente'},{v:'EN_PROCESO',l:'En Proceso'},{v:'COMPLETADO',l:'Completado'},{v:'CONTINUO',l:'Continuo'}])}{F('Fin del plan de acción','fin_plan_accion','date')}</div>);
    if(key==='verificacion')return(<div className="row">{F('Fecha prevista','fecha_prevista','date')}{F('¿El plan de acción fue eficaz?','plan_eficaz','select',[{v:'',l:'—'},{v:'SI',l:'Sí'},{v:'NO',l:'No'},{v:'EN_PROCESO',l:'En proceso'}])}{F('Fecha de verificación','fecha_verificacion','date')}{F('Verificado por','verificado_por')}{F('Evidencia','evidencia_verificacion','textarea',null,false,false,'col-12')}{F('Observaciones','observaciones','textarea',null,false,false,'col-12')}</div>);
    if(key==='indicadores')return(<div className="row">{F('Código KRI','codigo_kri')}{F('Frecuencia','frecuencia_kri')}{F('Definición del KRI','definicion_kri','textarea',null,false,false,'col-12')}{F('Meta del KRI','meta_kri')}{F('KRI Actual','kri_actual')}{F('Responsable de asegurar su cumplimiento','responsable_cumplimiento_kri')}</div>);
    // Resumen
    const sevI2=parseFloat(formData.probabilidad_inherente||1)*parseFloat(formData.impacto_inherente||1);
    const sevR2=parseFloat(formData.probabilidad_residual||1)*parseFloat(formData.impacto_residual||1);
    const snips={datosGenerales:[`Código: ${formData.codigo||'-'}`,`${(formData.descripcion||'-').substring(0,70)}...`],riesgoInherente:[`P:${formData.probabilidad_inherente} I:${formData.impacto_inherente} → Sev:${sevI2.toFixed(2)} (${SEV_LABEL(sevI2)})`],control:[`${(formData.controles||'-').substring(0,70)}`,`Oportunidad: ${formData.oportunidad_control||'-'}`],riesgoResidual:[`P:${formData.probabilidad_residual} I:${formData.impacto_residual} → Sev:${sevR2.toFixed(2)} (${SEV_LABEL(sevR2)})`],planAccion:[`Estrategia: ${formData.estrategia_respuesta||'-'}`,`Estado: ${formData.estado_plan_accion||'-'}`],verificacion:[`Fecha prevista: ${formData.fecha_prevista||'-'}`,`¿Eficaz?: ${formData.plan_eficaz||'-'}`],indicadores:[`KRI: ${formData.codigo_kri||'-'}`,`Meta: ${formData.meta_kri||'-'}`]};
    return(<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>{TABS.map((tab,idx)=>(<div key={tab.key} onClick={()=>setActiveTab(idx)} style={{border:'2px solid #e0e0e0',borderRadius:10,overflow:'hidden',cursor:'pointer'}}><div style={{backgroundColor:SECCIONES[tab.key].bg,color:'#fff',padding:'8px 14px',display:'flex',alignItems:'center',gap:8,fontSize:12,fontWeight:700}}><i className={`fas ${tab.icon}`}/>{tab.label}<span style={{marginLeft:'auto',backgroundColor:'rgba(255,255,255,0.2)',borderRadius:20,padding:'1px 8px',fontSize:10}}>editar</span></div><div style={{padding:'10px 14px',backgroundColor:'#fafafa'}}>{snips[tab.key].map((s,i)=><div key={i} style={{fontSize:11,color:'#555',lineHeight:1.7}}>{s}</div>)}</div></div>))}</div>);
  };

  // ─── LOADING ──────────────────────────────────────────────────────────────
  if (loading) return (<div className="content-header"><div className="container-fluid text-center py-5"><i className="fas fa-3x fa-sync-alt fa-spin"/><p className="mt-3">Cargando datos...</p></div></div>);

  // ─── VISTA FORMATO ────────────────────────────────────────────────────────
  if (showVistaFormato && riesgoFormato) return (
    <>
      <div className="content-header">
        <div className="container-fluid">
          <div className="row mb-2">
            <div className="col-sm-6"><h1 className="m-0">{riesgoFormato?.id ? `Formato — Riesgo ${riesgoFormato.codigo}` : 'Vista Formato — Importación Masiva'}</h1></div>
            <div className="col-sm-6 d-flex justify-content-end" style={{gap:8,flexWrap:'wrap'}}>
              {hayChanges && <button className="btn btn-success btn-sm" onClick={guardarFormato}><i className="fas fa-save mr-1"/>Guardar Cambios</button>}
              <button className="btn btn-outline-secondary btn-sm" onClick={()=>window.print()}><i className="fas fa-print mr-1"/>Imprimir</button>
              <button className="btn btn-secondary btn-sm" onClick={()=>{setShowVistaFormato(false);setRiesgoFormato(null);setHayChanges(false);}}><i className="fas fa-arrow-left mr-1"/>Volver</button>
            </div>
          </div>
        </div>
      </div>
      <section className="content"><div className="container-fluid">
        {/* Encabezado institucional — totalmente editable */}
        <div style={{ border:'2px solid #000', marginBottom:16 }}>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <tbody>
              <tr>
                <td rowSpan="4" style={{ width:160, textAlign:'center', borderRight:'2px solid #000', padding:10 }}>
                  <img src="/elor.png" alt="Logo" style={{ maxWidth:120, height:'auto' }} onError={e=>{e.target.style.display='none';}}/>
                  <div style={{ fontSize:10, fontWeight:'bold', marginTop:5 }}>
                    <input style={{ border:'none', textAlign:'center', width:'100%', fontSize:10, fontWeight:'bold', background:'transparent' }} value={encabezado.empresa} onChange={e=>setEncabezado(d=>({...d,empresa:e.target.value}))}/>
                  </div>
                </td>
                <td colSpan="2" style={{ borderBottom:'1px solid #000', padding:6, textAlign:'center', fontWeight:800, fontSize:13 }}>
                  <input style={{ border:'none', width:'100%', textAlign:'center', fontWeight:800, fontSize:12, background:'transparent' }} value={encabezado.titulo} onChange={e=>setEncabezado(d=>({...d,titulo:e.target.value}))}/>
                </td>
              </tr>
              <tr>
                <td style={{ borderBottom:'1px solid #000', borderRight:'1px solid #000', padding:5, width:200 }}>
                  <strong>CÓDIGO: </strong>
                  <input style={{ border:'none', width:120, fontSize:10, background:'transparent' }} value={encabezado.codigo_documento} onChange={e=>setEncabezado(d=>({...d,codigo_documento:e.target.value}))}/>
                </td>
                <td style={{ borderBottom:'1px solid #000', padding:5 }}>
                  <strong>ELABORADO POR: </strong>
                  <input style={{ border:'none', width:'60%', fontSize:10, background:'transparent' }} value={encabezado.elaborado_por} onChange={e=>setEncabezado(d=>({...d,elaborado_por:e.target.value}))}/>
                </td>
              </tr>
              <tr>
                <td style={{ borderBottom:'1px solid #000', borderRight:'1px solid #000', padding:5 }}>
                  <strong>VERSIÓN: </strong>
                  <input style={{ border:'none', width:60, fontSize:10, background:'transparent' }} value={encabezado.version} onChange={e=>setEncabezado(d=>({...d,version:e.target.value}))}/>
                </td>
                <td style={{ borderBottom:'1px solid #000', padding:5, fontSize:10, color:'#555' }}>
                  (todos los campos del encabezado son editables — haz clic para modificar)
                </td>
              </tr>
              <tr>
                <td style={{ borderRight:'1px solid #000', padding:5 }}>
                  <strong>FECHA: </strong>
                  <input style={{ border:'none', width:110, fontSize:10, background:'transparent' }} value={encabezado.fecha} onChange={e=>setEncabezado(d=>({...d,fecha:e.target.value}))}/>
                </td>
                <td style={{ padding:5, fontSize:10 }}>
                  <strong>Aprobado por: </strong>
                  <input style={{ border:'none', width:'60%', fontSize:10, background:'transparent' }} value={encabezado.aprobado_por} onChange={e=>setEncabezado(d=>({...d,aprobado_por:e.target.value}))}/>
                </td>
              </tr>
            </tbody>
          </table>
          <table style={{ width:'100%', borderCollapse:'collapse', borderTop:'2px solid #000' }}>
            <tbody><tr>
              <td style={{ padding:5, borderRight:'1px solid #000', width:220 }}>
                <strong>Código Matriz: </strong>
                <input style={{ border:'none', width:100, fontSize:10, background:'transparent' }} value={encabezado.codigo_matriz} onChange={e=>setEncabezado(d=>({...d,codigo_matriz:e.target.value}))}/>
              </td>
              <td style={{ padding:5, borderRight:'1px solid #000', width:140 }}>
                <strong>Versión: </strong>
                <input style={{ border:'none', width:50, fontSize:10, background:'transparent' }} value={encabezado.version_matriz} onChange={e=>setEncabezado(d=>({...d,version_matriz:e.target.value}))}/>
              </td>
              <td style={{ padding:5 }}>
                <strong>Fecha Aprobación: </strong>
                <input style={{ border:'none', width:100, fontSize:10, background:'transparent' }} value={encabezado.fecha_aprobacion} onChange={e=>setEncabezado(d=>({...d,fecha_aprobacion:e.target.value}))}/>
              </td>
            </tr></tbody>
          </table>
        </div>

        {renderTablaExcel()}

        {/* Pie editable */}
        <div style={{ marginTop:20, border:'2px solid #000', padding:12, fontSize:11 }}>
          <div style={{ marginBottom:4 }}><strong>APROBADO POR: </strong><input style={{ border:'none', fontSize:11, background:'transparent', width:'70%' }} value={encabezado.aprobado_por} onChange={e=>setEncabezado(d=>({...d,aprobado_por:e.target.value}))}/></div>
          <div style={{ marginBottom:4 }}><strong>Elaborado por: </strong><input style={{ border:'none', fontSize:11, background:'transparent', width:'70%' }} value={encabezado.elaborado_gerencia} onChange={e=>setEncabezado(d=>({...d,elaborado_gerencia:e.target.value}))}/></div>
          <div style={{ marginBottom:4 }}><strong>Revisado por: </strong><input style={{ border:'none', fontSize:11, background:'transparent', width:'70%' }} value={encabezado.revisado_por} onChange={e=>setEncabezado(d=>({...d,revisado_por:e.target.value}))}/></div>
          <div><strong>Aprobado por: </strong><input style={{ border:'none', fontSize:11, background:'transparent', width:'70%' }} value={encabezado.aprobado_comite} onChange={e=>setEncabezado(d=>({...d,aprobado_comite:e.target.value}))}/></div>
        </div>
      </div></section>

      {showCargaMasiva && <CargaMasivaModal onClose={()=>setShowCargaMasiva(false)} onImport={handleImportarXLSX}/>}
      {showGuardar && <GuardarModal rows={rowsParaGuardar} areas={areas} procesos={procesos} categorias={categorias} usuarios={usuarios} onClose={()=>setShowGuardar(false)} onGuardado={()=>{setShowGuardar(false);cargarDatos();setRowsParaGuardar([]);}}/>}
    </>
  );

  // ─── VISTA PRINCIPAL ──────────────────────────────────────────────────────
  return (
    <>
      <div className="content-header">
        <div className="container-fluid">
          <div className="row mb-2">
            <div className="col-sm-6"><h1 className="m-0">Gestión de Riesgos</h1></div>
            <div className="col-sm-6"><ol className="breadcrumb float-sm-right"><li className="breadcrumb-item"><Link to="/dashboard">Inicio</Link></li><li className="breadcrumb-item active">Riesgos</li></ol></div>
          </div>
        </div>
      </div>
      <section className="content"><div className="container-fluid">
        {estadisticas && (
          <div className="row">
            {[{bg:'bg-info',n:estadisticas.total_riesgos,label:'Total Riesgos',icon:'fa-exclamation-triangle'},{bg:'bg-danger',n:(estadisticas.riesgos_extremos||0)+(estadisticas.riesgos_altos||0),label:'Críticos',icon:'fa-fire'},{bg:'bg-warning',n:estadisticas.riesgos_moderados||0,label:'Moderados',icon:'fa-exclamation'},{bg:'bg-success',n:estadisticas.riesgos_bajos||0,label:'Bajos',icon:'fa-check-circle'}].map(({bg,n,label,icon})=>(
              <div key={label} className="col-lg-3 col-6"><div className={`small-box ${bg}`}><div className="inner"><h3>{n}</h3><p>{label}</p></div><div className="icon"><i className={`fas ${icon}`}/></div></div></div>
            ))}
          </div>
        )}
        <div className="row mb-3"><div className="col-12 d-flex" style={{gap:10,flexWrap:'wrap'}}>
          <button className="btn btn-outline-success" onClick={abrirModalCrear}><i className="fas fa-plus mr-2"/>Nuevo Riesgo</button>
          <button className="btn btn-outline-primary" onClick={()=>{
            // Open carga masiva from main list — create empty excelRows first
            const init = {}; Object.keys(SECCIONES).forEach(sec => { init[sec] = []; }); setExcelRows(init);
            setRiesgoFormato({ id:null, codigo:'IMPORTACIÓN' }); setShowVistaFormato(true); setHayChanges(false); setShowCargaMasiva(true);
          }}><i className="fas fa-robot mr-2"/>Carga Masiva con IA</button>
        </div></div>
        <div className="row"><div className="col-12"><div className="card">
          <div className="card-header"><h3 className="card-title">Lista de Riesgos</h3></div>
          <div className="card-body">
            <div className="row mb-3">
              <div className="col-md-4"><select className="form-control" value={filtroArea} onChange={e=>setFiltroArea(e.target.value)}><option value="">Todas las áreas</option>{areas.map(a=><option key={a.id} value={a.id}>{a.nombre}</option>)}</select></div>
              <div className="col-md-4"><select className="form-control" value={filtroCategoria} onChange={e=>setFiltroCategoria(e.target.value)}><option value="">Todas las categorías</option>{categorias.map(c=><option key={c.id} value={c.id}>{c.nombre}</option>)}</select></div>
              <div className="col-md-4"><select className="form-control" value={filtroNivel} onChange={e=>setFiltroNivel(e.target.value)}><option value="">Todos los niveles</option><option value="BAJO">Bajo</option><option value="MODERADO">Moderado</option><option value="ALTO">Alto</option><option value="EXTREMO">Extremo</option></select></div>
            </div>
            <div className="table-responsive">
              <table className="table table-bordered table-hover">
                <thead className="thead-light"><tr><th>Código</th><th>Área</th><th>Descripción</th><th>Categoría</th><th>Nivel Inherente</th><th>Nivel Residual</th><th>Acciones</th></tr></thead>
                <tbody>
                  {riesgos.length===0?(<tr><td colSpan="7" className="text-center py-5"><i className="fas fa-inbox fa-3x text-muted mb-3 d-block"/><p className="text-muted">No hay riesgos registrados</p><button className="btn btn-primary" onClick={abrirModalCrear}><i className="fas fa-plus mr-2"/>Crear Primer Riesgo</button></td></tr>)
                  :riesgos.map(riesgo=>(<tr key={riesgo.id}><td><strong>{riesgo.codigo}</strong></td><td>{riesgo.area_nombre}</td><td>{(riesgo.descripcion||'').substring(0,100)}...</td><td><span className="badge" style={{backgroundColor:categorias.find(c=>c.id===riesgo.categoria)?.color||'#6c757d'}}>{riesgo.categoria_nombre}</span></td><td><span className={`badge badge-${getBadge(riesgo.nivel_riesgo_inherente)}`}>{riesgo.nivel_riesgo_inherente} ({riesgo.severidad_inherente})</span></td><td><span className={`badge badge-${getBadge(riesgo.nivel_riesgo_residual)}`}>{riesgo.nivel_riesgo_residual} ({riesgo.severidad_residual})</span></td><td><div className="btn-group-vertical" style={{width:'100%'}}><button className="btn btn-sm btn-primary mb-1" onClick={()=>abrirVistaFormato(riesgo)}><i className="fas fa-file-alt mr-1"/>Formato</button><button className="btn btn-sm btn-info mb-1" onClick={()=>abrirModalEditar(riesgo)}><i className="fas fa-edit mr-1"/>Editar</button><button className="btn btn-sm btn-danger" onClick={()=>eliminarRiesgo(riesgo.id)}><i className="fas fa-trash mr-1"/>Eliminar</button></div></td></tr>))}
                </tbody>
              </table>
            </div>
          </div>
        </div></div></div>
      </div></section>

      {/* MODAL TABS */}
      {showTabModal && (
        <div style={{position:'fixed',inset:0,backgroundColor:'rgba(0,0,0,0.6)',zIndex:1050,display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
          <div style={{backgroundColor:'#fff',borderRadius:16,width:'100%',maxWidth:860,maxHeight:'92vh',display:'flex',flexDirection:'column',boxShadow:'0 20px 60px rgba(0,0,0,0.4)',overflow:'hidden'}}>
            <div style={{backgroundColor:activeTab<TABS.length?SECCIONES[TABS[activeTab].key].bg:'#333',padding:'18px 24px',color:'#fff',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
              <div><div style={{fontSize:18,fontWeight:800}}><i className={`fas ${activeTab<TABS.length?TABS[activeTab].icon:'fa-list-alt'} mr-2`}/>{modoEdicion?'Editar Riesgo':'Registrar Nuevo Riesgo'}</div><div style={{fontSize:12,opacity:0.85,marginTop:3}}>{activeTab<TABS.length?TABS[activeTab].label:'Resumen Final'}</div></div>
              <button onClick={cerrarTabModal} style={{background:'rgba(255,255,255,0.2)',border:'none',color:'#fff',width:36,height:36,borderRadius:'50%',fontSize:18,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>×</button>
            </div>
            <div style={{display:'flex',overflowX:'auto',borderBottom:'2px solid #eee',backgroundColor:'#fafafa'}}>
              {TABS.map((tab,idx)=>{const isA=idx===activeTab,isC=tabCompleted[idx];return(<button key={tab.key} onClick={()=>{if(idx===0||isC||tabCompleted[idx-1])setActiveTab(idx);}} style={{flex:'0 0 auto',padding:'10px 14px',border:'none',borderBottom:isA?`3px solid ${SECCIONES[tab.key].bg}`:'3px solid transparent',backgroundColor:isA?'#fff':'transparent',color:isA?SECCIONES[tab.key].bg:isC?'#333':'#aaa',fontWeight:isA?700:500,fontSize:11,cursor:'pointer',display:'flex',flexDirection:'column',alignItems:'center',gap:4,whiteSpace:'nowrap',minWidth:90}}><div style={{position:'relative'}}><i className={`fas ${tab.icon}`} style={{fontSize:15}}/>{isC&&<span style={{position:'absolute',top:-4,right:-6,backgroundColor:'#4caf50',color:'#fff',borderRadius:'50%',width:13,height:13,fontSize:8,display:'flex',alignItems:'center',justifyContent:'center'}}>✓</span>}</div><span style={{fontSize:10}}>{tab.label.split(' ')[0]}</span><span style={{color:'#bbb',fontSize:9}}>{idx+1}/{TABS.length}</span></button>);})}
              <button onClick={()=>setActiveTab(TABS.length)} style={{flex:'0 0 auto',padding:'10px 14px',border:'none',borderBottom:activeTab===TABS.length?'3px solid #333':'3px solid transparent',backgroundColor:activeTab===TABS.length?'#fff':'transparent',color:activeTab===TABS.length?'#333':'#aaa',fontWeight:activeTab===TABS.length?700:500,fontSize:11,cursor:'pointer',display:'flex',flexDirection:'column',alignItems:'center',gap:4,minWidth:80}}><i className="fas fa-list-alt" style={{fontSize:15}}/><span style={{fontSize:10}}>Resumen</span><span style={{color:'#bbb',fontSize:9}}>8/8</span></button>
            </div>
            <div style={{height:4,backgroundColor:'#eee'}}><div style={{height:'100%',backgroundColor:activeTab<TABS.length?SECCIONES[TABS[activeTab].key].bg:'#4caf50',width:`${Math.round(((activeTab+1)/(TABS.length+1))*100)}%`,transition:'width 0.3s ease'}}/></div>
            <div style={{flex:1,overflowY:'auto',padding:24}}>{renderTabContent()}</div>
            <div style={{padding:'14px 24px',borderTop:'1px solid #eee',backgroundColor:'#fafafa',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <div>{activeTab>0&&<button className="btn btn-outline-secondary" onClick={()=>setActiveTab(activeTab-1)}><i className="fas fa-arrow-left mr-2"/>Anterior</button>}</div>
              <div style={{display:'flex',gap:10}}>
                <button className="btn btn-outline-danger" onClick={cerrarTabModal}>Cancelar</button>
                {activeTab<TABS.length?(<button className="btn" onClick={()=>{setTabCompleted(prev=>({...prev,[activeTab]:true}));setActiveTab(prev=>prev<TABS.length-1?prev+1:TABS.length);}} style={{backgroundColor:SECCIONES[TABS[activeTab].key].bg,color:'#fff',fontWeight:700}}>Siguiente <i className="fas fa-arrow-right ml-2"/></button>)
                :(<button className="btn btn-success" onClick={handleSubmit} style={{fontWeight:700,fontSize:14}}><i className="fas fa-save mr-2"/>{modoEdicion?'Guardar Cambios':'Crear Riesgo'}</button>)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ÁREA */}
      {showModalArea&&(<div className="modal fade show" style={{display:'block',backgroundColor:'rgba(0,0,0,0.5)',zIndex:1200}} onClick={()=>setShowModalArea(false)}><div className="modal-dialog" onClick={e=>e.stopPropagation()}><div className="modal-content"><div className="modal-header" style={{backgroundColor:'#c00000',color:'#fff'}}><h4 className="modal-title"><i className="fas fa-plus mr-2"/>Crear Área</h4><button type="button" className="close" style={{color:'#fff'}} onClick={()=>setShowModalArea(false)}><span>&times;</span></button></div><form onSubmit={handleAreaSubmit}><div className="modal-body"><div className="form-group"><label>Nombre *</label><input type="text" className="form-control" value={formArea.nombre} onChange={e=>setFormArea(f=>({...f,nombre:e.target.value}))} required style={{borderColor:'#c00000'}}/></div><div className="form-group"><label>Descripción</label><textarea className="form-control" rows="3" value={formArea.descripcion} onChange={e=>setFormArea(f=>({...f,descripcion:e.target.value}))} style={{borderColor:'#c00000'}}/></div></div><div className="modal-footer"><button type="button" className="btn btn-default" onClick={()=>setShowModalArea(false)}>Cancelar</button><button type="submit" className="btn" style={{backgroundColor:'#c00000',color:'#fff'}}>Crear</button></div></form></div></div></div>)}

      {/* MODAL PROCESO */}
      {showModalProceso&&(<div className="modal fade show" style={{display:'block',backgroundColor:'rgba(0,0,0,0.5)',zIndex:1200}} onClick={()=>setShowModalProceso(false)}><div className="modal-dialog" onClick={e=>e.stopPropagation()}><div className="modal-content"><div className="modal-header" style={{backgroundColor:'#c00000',color:'#fff'}}><h4 className="modal-title"><i className="fas fa-plus mr-2"/>Crear Proceso</h4><button type="button" className="close" style={{color:'#fff'}} onClick={()=>setShowModalProceso(false)}><span>&times;</span></button></div><form onSubmit={handleProcesoSubmit}><div className="modal-body"><div className="form-group"><label>Código *</label><input type="text" className="form-control" value={formProceso.codigo} onChange={e=>setFormProceso(f=>({...f,codigo:e.target.value}))} required style={{borderColor:'#c00000'}}/></div><div className="form-group"><label>Nombre *</label><input type="text" className="form-control" value={formProceso.nombre} onChange={e=>setFormProceso(f=>({...f,nombre:e.target.value}))} required style={{borderColor:'#c00000'}}/></div><div className="form-group"><label>Descripción</label><textarea className="form-control" rows="3" value={formProceso.descripcion} onChange={e=>setFormProceso(f=>({...f,descripcion:e.target.value}))} style={{borderColor:'#c00000'}}/></div><div className="alert alert-info mb-0"><strong>Área:</strong> {areas.find(a=>a.id===parseInt(formData.area))?.nombre}</div></div><div className="modal-footer"><button type="button" className="btn btn-default" onClick={()=>setShowModalProceso(false)}>Cancelar</button><button type="submit" className="btn" style={{backgroundColor:'#c00000',color:'#fff'}}>Crear</button></div></form></div></div></div>)}
    </>
  );
};

export default RiesgosContent;