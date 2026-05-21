import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Swal from 'sweetalert2';

const RiesgosContent = () => {
  const navigate = useNavigate();
  
  const [riesgos, setRiesgos] = useState([]);
  const [areas, setAreas] = useState([]);
  const [procesos, setProcesos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [estadisticas, setEstadisticas] = useState(null);
  
  const [filtroArea, setFiltroArea] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('');
  const [filtroNivel, setFiltroNivel] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [showModalArea, setShowModalArea] = useState(false);
  const [showModalProceso, setShowModalProceso] = useState(false);
  const [showModalMatriz, setShowModalMatriz] = useState(false);
  const [riesgoMatriz, setRiesgoMatriz] = useState(null);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [riesgoSeleccionado, setRiesgoSeleccionado] = useState(null);
  const [vistaActual, setVistaActual] = useState('lista');
  
  const [showVistaFormato, setShowVistaFormato] = useState(false);
  const [riesgoFormato, setRiesgoFormato] = useState(null);
  const [modoEdicionFormato, setModoEdicionFormato] = useState(false);
  const [datosFormatoEditables, setDatosFormatoEditables] = useState({});
  
  const [modoEdicionEncabezado, setModoEdicionEncabezado] = useState(false);
  const [datosEncabezado, setDatosEncabezado] = useState({
    codigo_documento: 'PGEP-024-F001',
    version: '02',
    fecha: new Date().toLocaleDateString('es-PE'),
    elaborado_por: 'JEFE DEL DEPARTAMENTO DE PLANEAMIENTO Y REGULACIÓN',
    codigo_matriz: 'MRC - E3.2',
    version_matriz: '04',
    fecha_aprobacion: '22/07/2025'
  });
  
  const [filasAdicionales, setFilasAdicionales] = useState([]);
  
  const [datosPortada, setDatosPortada] = useState({
    empresa: '',
    gerente_general: '',
    elaborado_por: '',
    cargo: '',
    area: '',
    fecha_elaboracion: new Date().toISOString().split('T')[0],
    fecha_actualizacion: new Date().toISOString().split('T')[0]
  });

  const [formArea, setFormArea] = useState({ nombre: '', descripcion: '' });

  const [formProceso, setFormProceso] = useState({
    codigo: '',
    nombre: '',
    descripcion: '',
    area: ''
  });

  const [formData, setFormData] = useState({
    codigo: '',
    nivel: 'PROCESO',
    area: '',
    gerencia_responsable: '',
    proceso: '',
    subproceso: '',
    categoria: '',
    descripcion: '',
    origen: 'INTERNO',
    frecuencia: 'RECURRENTE',
    tipo_riesgo: 'OPERACIONAL',
    probabilidad_inherente: 4,
    impacto_inherente: 4,
    controles: '',
    probabilidad_residual: 1,
    impacto_residual: 1,
    estrategia_respuesta: 'REDUCIR_MITIGAR',
    codigo_plan_accion: '',
    descripcion_plan_accion: '',
    responsable: '',
    responsable_plan_accion: '',
    codigo_kri: '',
    definicion_kri: '',
    frecuencia_kri: '',
    meta_kri: '',
    kri_actual: '',
    inicio_plan_accion: '',
    fin_plan_accion: '',
    estado_plan_accion: 'PENDIENTE',
    area_control: '',
    frecuencia_control: '',
    oportunidad_control: '',
    automatizacion_control: '',
    evidencia_control: '',
    area_responsable_plan: '',
    responsable_cumplimiento_kri: '',
    fecha_prevista: '',
    fecha_verificacion: '',
    verificado_por: '',
    evidencia_verificacion: '',
    observaciones: ''
  });

  const [procesosFiltrados, setProcesosFiltrados] = useState([]);

  useEffect(() => {
    cargarDatos();
  }, [filtroArea, filtroCategoria, filtroNivel]);

  useEffect(() => {
    if (formData.area) {
      const procesosPorArea = procesos.filter(p => p.area === parseInt(formData.area));
      setProcesosFiltrados(procesosPorArea);
    } else {
      setProcesosFiltrados([]);
    }
  }, [formData.area, procesos]);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      
      const [areasRes, procesosRes, categoriasRes, usuariosRes] = await Promise.all([
        api.get('/areas/'),
        api.get('/procesos/'),
        api.get('/categorias/'),
        api.get('/usuarios/')
      ]);
      
      setAreas(areasRes.data);
      setProcesos(procesosRes.data);
      setCategorias(categoriasRes.data);
      setUsuarios(usuariosRes.data);
      
      let url = '/riesgos/?';
      if (filtroArea) url += `area=${filtroArea}&`;
      if (filtroCategoria) url += `categoria=${filtroCategoria}&`;
      if (filtroNivel) url += `nivel=${filtroNivel}&`;
      
      const riesgosRes = await api.get(url);
      setRiesgos(riesgosRes.data);
      
      const estadisticasRes = await api.get('/riesgos/estadisticas/');
      setEstadisticas(estadisticasRes.data);
      
    } catch (error) {
      console.error('Error al cargar datos:', error);
      Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudieron cargar los datos' });
    } finally {
      setLoading(false);
    }
  };

  const abrirModalMatriz = (riesgo) => {
    setRiesgoMatriz(riesgo);
    setShowModalMatriz(true);
  };

  const cerrarModalMatriz = () => {
    setShowModalMatriz(false);
    setRiesgoMatriz(null);
  };

  const abrirVistaFormato = (riesgo) => {
    setRiesgoFormato(riesgo);
    setModoEdicionFormato(false);
    setModoEdicionEncabezado(false);
    
    setDatosFormatoEditables({
      codigo: riesgo.codigo || '',
      nivel: riesgo.nivel || '',
      gerencia_responsable: riesgo.gerencia_responsable || '',
      subproceso: riesgo.subproceso || '',
      codigo_riesgo: riesgo.codigo || '',
      descripcion: riesgo.descripcion || '',
      origen: riesgo.origen || '',
      frecuencia: riesgo.frecuencia || '',
      tipo_riesgo: riesgo.tipo_riesgo || '',
      probabilidad_inherente: riesgo.probabilidad_inherente || 1,
      impacto_inherente: riesgo.impacto_inherente || 1,
      codigo_control: riesgo.codigo_control || '',
      controles: riesgo.controles || '',
      area_control: riesgo.area_control || riesgo.area_nombre || '',
      responsable: riesgo.responsable_nombre || '',
      frecuencia_control: riesgo.frecuencia_control || '',
      oportunidad_control: riesgo.oportunidad_control || '',
      automatizacion_control: riesgo.automatizacion_control || '',
      evidencia_control: riesgo.evidencia_control || '',
      probabilidad_residual: riesgo.probabilidad_residual || 1,
      impacto_residual: riesgo.impacto_residual || 1,
      estrategia_respuesta: riesgo.estrategia_respuesta || '',
      codigo_plan_accion: riesgo.codigo_plan_accion || '',
      descripcion_plan_accion: riesgo.descripcion_plan_accion || '',
      area_responsable_plan: riesgo.area_responsable_plan || '',
      responsable_plan_accion: riesgo.responsable_plan_accion_nombre || '',
      inicio_plan_accion: riesgo.inicio_plan_accion || '',
      estado_plan_accion: riesgo.estado_plan_accion || '',
      fin_plan_accion: riesgo.fin_plan_accion || '',
      fecha_prevista: riesgo.fecha_prevista || '',
      fecha_verificacion: riesgo.fecha_verificacion || '',
      verificado_por: riesgo.verificado_por || '',
      evidencia_verificacion: riesgo.evidencia_verificacion || '',
      observaciones: riesgo.observaciones || '',
      codigo_kri: riesgo.codigo_kri || '',
      definicion_kri: riesgo.definicion_kri || '',
      frecuencia_kri: riesgo.frecuencia_kri || '',
      meta_kri: riesgo.meta_kri || '',
      kri_actual: riesgo.kri_actual || '',
      responsable_cumplimiento_kri: riesgo.responsable_cumplimiento_kri || ''
    });
    
    setFilasAdicionales([]);
    setShowVistaFormato(true);
  };

  const cerrarVistaFormato = () => {
    setShowVistaFormato(false);
    setRiesgoFormato(null);
    setModoEdicionFormato(false);
    setModoEdicionEncabezado(false);
    setFilasAdicionales([]);
  };

  const handleFormatoChange = (campo, valor) => {
    setDatosFormatoEditables({ ...datosFormatoEditables, [campo]: valor });
  };

  const handleEncabezadoChange = (campo, valor) => {
    setDatosEncabezado({ ...datosEncabezado, [campo]: valor });
  };

  const agregarFilaAdicional = () => {
    const nuevaFila = {
      id: `nueva_${Date.now()}`,
      codigo: '',
      nivel: 'PROCESO',
      gerencia_responsable: '',
      subproceso: '',
      descripcion: '',
      origen: 'INTERNO',
      frecuencia: 'RECURRENTE',
      tipo_riesgo: 'OPERACIONAL',
      probabilidad_inherente: 4,
      impacto_inherente: 4,
      codigo_control: '',
      controles: '',
      area_control: '',
      responsable: '',
      frecuencia_control: '',
      oportunidad_control: '',
      automatizacion_control: '',
      evidencia_control: '',
      probabilidad_residual: 1,
      impacto_residual: 1,
      estrategia_respuesta: '',
      codigo_plan_accion: '',
      descripcion_plan_accion: '',
      area_responsable_plan: '',
      responsable_plan_accion: '',
      inicio_plan_accion: '',
      estado_plan_accion: '',
      fin_plan_accion: '',
      fecha_prevista: '',
      fecha_verificacion: '',
      verificado_por: '',
      evidencia_verificacion: '',
      observaciones: '',
      codigo_kri: '',
      definicion_kri: '',
      frecuencia_kri: '',
      meta_kri: '',
      kri_actual: '',
      responsable_cumplimiento_kri: ''
    };
    setFilasAdicionales([...filasAdicionales, nuevaFila]);
  };

  const eliminarFilaAdicional = (id) => {
    setFilasAdicionales(filasAdicionales.filter(f => f.id !== id));
  };

  const actualizarFilaAdicional = (id, campo, valor) => {
    setFilasAdicionales(filasAdicionales.map(fila => 
      fila.id === id ? { ...fila, [campo]: valor } : fila
    ));
  };

  const guardarFormatoEditado = async () => {
    try {
      const dataToSend = {
        codigo: datosFormatoEditables.codigo,
        nivel: datosFormatoEditables.nivel,
        area: riesgoFormato.area,
        gerencia_responsable: datosFormatoEditables.gerencia_responsable,
        proceso: riesgoFormato.proceso,
        categoria: riesgoFormato.categoria,
        descripcion: datosFormatoEditables.descripcion,
        origen: datosFormatoEditables.origen,
        frecuencia: datosFormatoEditables.frecuencia,
        tipo_riesgo: datosFormatoEditables.tipo_riesgo,
        probabilidad_inherente: parseFloat(datosFormatoEditables.probabilidad_inherente),
        impacto_inherente: parseFloat(datosFormatoEditables.impacto_inherente),
        controles: datosFormatoEditables.controles,
        probabilidad_residual: parseFloat(datosFormatoEditables.probabilidad_residual),
        impacto_residual: parseFloat(datosFormatoEditables.impacto_residual),
        estrategia_respuesta: datosFormatoEditables.estrategia_respuesta,
        codigo_plan_accion: datosFormatoEditables.codigo_plan_accion,
        descripcion_plan_accion: datosFormatoEditables.descripcion_plan_accion,
        codigo_kri: datosFormatoEditables.codigo_kri,
        definicion_kri: datosFormatoEditables.definicion_kri,
        frecuencia_kri: datosFormatoEditables.frecuencia_kri,
        meta_kri: datosFormatoEditables.meta_kri,
        kri_actual: datosFormatoEditables.kri_actual,
        inicio_plan_accion: datosFormatoEditables.inicio_plan_accion,
        fin_plan_accion: datosFormatoEditables.fin_plan_accion,
        estado_plan_accion: datosFormatoEditables.estado_plan_accion,
        subproceso: datosFormatoEditables.subproceso,
        area_control: datosFormatoEditables.area_control,
        frecuencia_control: datosFormatoEditables.frecuencia_control,
        oportunidad_control: datosFormatoEditables.oportunidad_control,
        automatizacion_control: datosFormatoEditables.automatizacion_control,
        evidencia_control: datosFormatoEditables.evidencia_control,
        area_responsable_plan: datosFormatoEditables.area_responsable_plan,
        responsable_cumplimiento_kri: datosFormatoEditables.responsable_cumplimiento_kri,
        fecha_prevista: datosFormatoEditables.fecha_prevista,
        fecha_verificacion: datosFormatoEditables.fecha_verificacion,
        verificado_por: datosFormatoEditables.verificado_por,
        evidencia_verificacion: datosFormatoEditables.evidencia_verificacion,
        observaciones: datosFormatoEditables.observaciones
      };

      if (riesgoFormato.responsable) dataToSend.responsable = riesgoFormato.responsable;
      if (riesgoFormato.responsable_plan_accion) dataToSend.responsable_plan_accion = riesgoFormato.responsable_plan_accion;

      await api.put(`/riesgos/${riesgoFormato.id}/`, dataToSend);
      
      for (const fila of filasAdicionales) {
        if (fila.codigo && fila.descripcion) {
          const nuevaFilaData = {
            codigo: fila.codigo,
            nivel: fila.nivel,
            area: riesgoFormato.area,
            gerencia_responsable: fila.gerencia_responsable,
            proceso: riesgoFormato.proceso,
            categoria: riesgoFormato.categoria,
            descripcion: fila.descripcion,
            origen: fila.origen,
            frecuencia: fila.frecuencia,
            tipo_riesgo: fila.tipo_riesgo,
            probabilidad_inherente: parseFloat(fila.probabilidad_inherente),
            impacto_inherente: parseFloat(fila.impacto_inherente),
            probabilidad_residual: parseFloat(fila.probabilidad_residual),
            impacto_residual: parseFloat(fila.impacto_residual),
            controles: fila.controles,
            estrategia_respuesta: fila.estrategia_respuesta,
            codigo_plan_accion: fila.codigo_plan_accion,
            descripcion_plan_accion: fila.descripcion_plan_accion,
            codigo_kri: fila.codigo_kri,
            definicion_kri: fila.definicion_kri,
            frecuencia_kri: fila.frecuencia_kri,
            meta_kri: fila.meta_kri,
            kri_actual: fila.kri_actual,
            inicio_plan_accion: fila.inicio_plan_accion,
            fin_plan_accion: fila.fin_plan_accion,
            estado_plan_accion: fila.estado_plan_accion,
            subproceso: fila.subproceso,
            area_control: fila.area_control,
            frecuencia_control: fila.frecuencia_control,
            oportunidad_control: fila.oportunidad_control,
            automatizacion_control: fila.automatizacion_control,
            evidencia_control: fila.evidencia_control,
            area_responsable_plan: fila.area_responsable_plan,
            responsable_cumplimiento_kri: fila.responsable_cumplimiento_kri,
            fecha_prevista: fila.fecha_prevista,
            fecha_verificacion: fila.fecha_verificacion,
            verificado_por: fila.verificado_por,
            evidencia_verificacion: fila.evidencia_verificacion,
            observaciones: fila.observaciones
          };
          await api.post('/riesgos/', nuevaFilaData);
        }
      }
      
      Swal.fire({ icon: 'success', title: 'Formato actualizado', text: 'Los cambios se guardaron correctamente', timer: 2000, showConfirmButton: false });
      setModoEdicionFormato(false);
      setModoEdicionEncabezado(false);
      cargarDatos();
      const riesgoActualizado = { ...riesgoFormato, ...datosFormatoEditables };
      setRiesgoFormato(riesgoActualizado);
      setFilasAdicionales([]);
    } catch (error) {
      console.error('Error al guardar:', error);
      Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo guardar el formato' });
    }
  };

  const abrirModalArea = () => {
    setFormArea({ nombre: '', descripcion: '' });
    setShowModalArea(true);
  };

  const cerrarModalArea = () => {
    setShowModalArea(false);
    setFormArea({ nombre: '', descripcion: '' });
  };

  const handleAreaSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/areas/', formArea);
      Swal.fire({ icon: 'success', title: '¡Área creada!', text: 'El área se creó correctamente', timer: 2000, showConfirmButton: false });
      const areasRes = await api.get('/areas/');
      setAreas(areasRes.data);
      setFormData({ ...formData, area: response.data.id });
      cerrarModalArea();
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Error', text: error.response?.data?.nombre?.[0] || 'Error al crear el área' });
    }
  };

  const abrirModalProceso = () => {
    if (!formData.area) {
      Swal.fire({ icon: 'warning', title: 'Atención', text: 'Primero debes seleccionar un área' });
      return;
    }
    setFormProceso({ codigo: '', nombre: '', descripcion: '', area: formData.area });
    setShowModalProceso(true);
  };

  const cerrarModalProceso = () => {
    setShowModalProceso(false);
    setFormProceso({ codigo: '', nombre: '', descripcion: '', area: '' });
  };

  const handleProcesoSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/procesos/', formProceso);
      Swal.fire({ icon: 'success', title: '¡Proceso creado!', text: 'El proceso se creó correctamente', timer: 2000, showConfirmButton: false });
      const procesosRes = await api.get('/procesos/');
      setProcesos(procesosRes.data);
      const procesosPorArea = procesosRes.data.filter(p => p.area === parseInt(formData.area));
      setProcesosFiltrados(procesosPorArea);
      setFormData({ ...formData, proceso: response.data.id });
      cerrarModalProceso();
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Error', text: error.response?.data?.codigo?.[0] || error.response?.data?.nombre?.[0] || 'Error al crear el proceso' });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'area') {
      setFormData({ ...formData, [name]: value, proceso: '' });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handlePortadaChange = (e) => {
    const { name, value } = e.target;
    setDatosPortada({ ...datosPortada, [name]: value });
  };

  const abrirModalCrear = () => {
    setModoEdicion(false);
    setFormData({
      codigo: '',
      nivel: 'PROCESO',
      area: '',
      gerencia_responsable: '',
      proceso: '',
      subproceso: '',
      categoria: '',
      descripcion: '',
      origen: 'INTERNO',
      frecuencia: 'RECURRENTE',
      tipo_riesgo: 'OPERACIONAL',
      probabilidad_inherente: 4,
      impacto_inherente: 4,
      controles: '',
      probabilidad_residual: 1,
      impacto_residual: 1,
      estrategia_respuesta: 'REDUCIR_MITIGAR',
      codigo_plan_accion: '',
      descripcion_plan_accion: '',
      responsable: '',
      responsable_plan_accion: '',
      codigo_kri: '',
      definicion_kri: '',
      frecuencia_kri: '',
      meta_kri: '',
      kri_actual: '',
      inicio_plan_accion: '',
      fin_plan_accion: '',
      estado_plan_accion: 'PENDIENTE',
      area_control: '',
      frecuencia_control: '',
      oportunidad_control: '',
      automatizacion_control: '',
      evidencia_control: '',
      area_responsable_plan: '',
      responsable_cumplimiento_kri: '',
      fecha_prevista: '',
      fecha_verificacion: '',
      verificado_por: '',
      evidencia_verificacion: '',
      observaciones: ''
    });
    setProcesosFiltrados([]);
    setShowModal(true);
  };

  const abrirModalEditar = (riesgo) => {
    setModoEdicion(true);
    setRiesgoSeleccionado(riesgo);
    setFormData({
      codigo: riesgo.codigo,
      nivel: riesgo.nivel,
      area: riesgo.area,
      gerencia_responsable: riesgo.gerencia_responsable,
      proceso: riesgo.proceso,
      subproceso: riesgo.subproceso || '',
      categoria: riesgo.categoria,
      descripcion: riesgo.descripcion,
      origen: riesgo.origen,
      frecuencia: riesgo.frecuencia,
      tipo_riesgo: riesgo.tipo_riesgo,
      probabilidad_inherente: riesgo.probabilidad_inherente,
      impacto_inherente: riesgo.impacto_inherente,
      controles: riesgo.controles || '',
      probabilidad_residual: riesgo.probabilidad_residual,
      impacto_residual: riesgo.impacto_residual,
      estrategia_respuesta: riesgo.estrategia_respuesta || 'REDUCIR_MITIGAR',
      codigo_plan_accion: riesgo.codigo_plan_accion || '',
      descripcion_plan_accion: riesgo.descripcion_plan_accion || '',
      responsable: riesgo.responsable || '',
      responsable_plan_accion: riesgo.responsable_plan_accion || '',
      codigo_kri: riesgo.codigo_kri || '',
      definicion_kri: riesgo.definicion_kri || '',
      frecuencia_kri: riesgo.frecuencia_kri || '',
      meta_kri: riesgo.meta_kri || '',
      kri_actual: riesgo.kri_actual || '',
      inicio_plan_accion: riesgo.inicio_plan_accion || '',
      fin_plan_accion: riesgo.fin_plan_accion || '',
      estado_plan_accion: riesgo.estado_plan_accion || 'PENDIENTE',
      area_control: riesgo.area_control || '',
      frecuencia_control: riesgo.frecuencia_control || '',
      oportunidad_control: riesgo.oportunidad_control || '',
      automatizacion_control: riesgo.automatizacion_control || '',
      evidencia_control: riesgo.evidencia_control || '',
      area_responsable_plan: riesgo.area_responsable_plan || '',
      responsable_cumplimiento_kri: riesgo.responsable_cumplimiento_kri || '',
      fecha_prevista: riesgo.fecha_prevista || '',
      fecha_verificacion: riesgo.fecha_verificacion || '',
      verificado_por: riesgo.verificado_por || '',
      evidencia_verificacion: riesgo.evidencia_verificacion || '',
      observaciones: riesgo.observaciones || ''
    });
    const procesosPorArea = procesos.filter(p => p.area === riesgo.area);
    setProcesosFiltrados(procesosPorArea);
    setShowModal(true);
  };

  const cerrarModal = () => {
    setShowModal(false);
    setModoEdicion(false);
    setRiesgoSeleccionado(null);
    setProcesosFiltrados([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const dataToSend = {
        codigo: formData.codigo,
        nivel: formData.nivel,
        area: parseInt(formData.area),
        gerencia_responsable: formData.gerencia_responsable,
        proceso: parseInt(formData.proceso),
        categoria: parseInt(formData.categoria),
        descripcion: formData.descripcion,
        origen: formData.origen,
        frecuencia: formData.frecuencia,
        tipo_riesgo: formData.tipo_riesgo,
        probabilidad_inherente: parseFloat(formData.probabilidad_inherente),
        impacto_inherente: parseFloat(formData.impacto_inherente),
        probabilidad_residual: parseFloat(formData.probabilidad_residual),
        impacto_residual: parseFloat(formData.impacto_residual),
      };
      if (formData.subproceso) dataToSend.subproceso = formData.subproceso;
      if (formData.controles) dataToSend.controles = formData.controles;
      if (formData.estrategia_respuesta) dataToSend.estrategia_respuesta = formData.estrategia_respuesta;
      if (formData.codigo_plan_accion) dataToSend.codigo_plan_accion = formData.codigo_plan_accion;
      if (formData.descripcion_plan_accion) dataToSend.descripcion_plan_accion = formData.descripcion_plan_accion;
      if (formData.responsable) dataToSend.responsable = parseInt(formData.responsable);
      if (formData.responsable_plan_accion) dataToSend.responsable_plan_accion = parseInt(formData.responsable_plan_accion);
      if (formData.codigo_kri) dataToSend.codigo_kri = formData.codigo_kri;
      if (formData.definicion_kri) dataToSend.definicion_kri = formData.definicion_kri;
      if (formData.frecuencia_kri) dataToSend.frecuencia_kri = formData.frecuencia_kri;
      if (formData.meta_kri) dataToSend.meta_kri = formData.meta_kri;
      if (formData.kri_actual) dataToSend.kri_actual = formData.kri_actual;
      if (formData.inicio_plan_accion) dataToSend.inicio_plan_accion = formData.inicio_plan_accion;
      if (formData.fin_plan_accion) dataToSend.fin_plan_accion = formData.fin_plan_accion;
      if (formData.estado_plan_accion) dataToSend.estado_plan_accion = formData.estado_plan_accion;
      if (formData.area_control) dataToSend.area_control = formData.area_control;
      if (formData.frecuencia_control) dataToSend.frecuencia_control = formData.frecuencia_control;
      if (formData.oportunidad_control) dataToSend.oportunidad_control = formData.oportunidad_control;
      if (formData.automatizacion_control) dataToSend.automatizacion_control = formData.automatizacion_control;
      if (formData.evidencia_control) dataToSend.evidencia_control = formData.evidencia_control;
      if (formData.area_responsable_plan) dataToSend.area_responsable_plan = formData.area_responsable_plan;
      if (formData.responsable_cumplimiento_kri) dataToSend.responsable_cumplimiento_kri = formData.responsable_cumplimiento_kri;
      if (formData.fecha_prevista) dataToSend.fecha_prevista = formData.fecha_prevista;
      if (formData.fecha_verificacion) dataToSend.fecha_verificacion = formData.fecha_verificacion;
      if (formData.verificado_por) dataToSend.verificado_por = formData.verificado_por;
      if (formData.evidencia_verificacion) dataToSend.evidencia_verificacion = formData.evidencia_verificacion;
      if (formData.observaciones) dataToSend.observaciones = formData.observaciones;

      if (modoEdicion) {
        await api.put(`/riesgos/${riesgoSeleccionado.id}/`, dataToSend);
        Swal.fire({ icon: 'success', title: 'Riesgo actualizado', timer: 2000, showConfirmButton: false });
      } else {
        await api.post('/riesgos/', dataToSend);
        Swal.fire({ icon: 'success', title: 'Riesgo creado', timer: 2000, showConfirmButton: false });
      }
      cerrarModal();
      cargarDatos();
    } catch (error) {
      let mensajeError = 'Error al guardar el riesgo';
      if (error.response?.data) {
        const errores = error.response.data;
        const mensajesError = [];
        for (const campo in errores) {
          if (Array.isArray(errores[campo])) {
            mensajesError.push(`${campo}: ${errores[campo].join(', ')}`);
          } else {
            mensajesError.push(`${campo}: ${errores[campo]}`);
          }
        }
        mensajeError = mensajesError.join('\n');
      }
      Swal.fire({ icon: 'error', title: 'Error', text: mensajeError, width: 600 });
    }
  };

  const eliminarRiesgo = async (id) => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: 'Esta acción desactivará el riesgo',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });
    if (result.isConfirmed) {
      try {
        await api.delete(`/riesgos/${id}/`);
        Swal.fire({ icon: 'success', title: 'Riesgo eliminado', timer: 1500, showConfirmButton: false });
        cargarDatos();
      } catch (error) {
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo eliminar el riesgo' });
      }
    }
  };

  const getBadgeColor = (nivel) => {
    const colores = { 'BAJO': 'success', 'MODERADO': 'warning', 'ALTO': 'orange', 'EXTREMO': 'danger' };
    return colores[nivel] || 'secondary';
  };

  const getColorNivel = (probabilidad, impacto) => {
    const severidad = probabilidad * impacto;
    if (severidad <= 32) return '#28a745';
    if (severidad <= 48) return '#ffc107';
    if (severidad <= 64) return '#fd7e14';
    return '#dc3545';
  };

  const getColorCeldaSeveridad = (severidad) => {
    if (severidad <= 4) return '#90EE90';
    if (severidad <= 9) return '#FFFF00';
    if (severidad <= 12) return '#FFA500';
    return '#FF0000';
  };

  const renderMatrizCalorIndividual = (riesgo) => {
    const probabilidades = [
      { valor: 10, etiqueta: 'Muy Alto' },
      { valor: 8, etiqueta: 'Alto' },
      { valor: 6, etiqueta: 'Medio' },
      { valor: 4, etiqueta: 'Bajo' }
    ];
    const impactos = [4, 6, 8, 10];
    const probRiesgo = Math.round(parseFloat(riesgo.probabilidad_inherente));
    const impRiesgo = Math.round(parseFloat(riesgo.impacto_inherente));

    return (
      <div>
        <div className="alert alert-info mb-3">
          <h5 className="mb-2"><strong>Riesgo:</strong> {riesgo.codigo}</h5>
          <p className="mb-1"><strong>Descripción:</strong> {riesgo.descripcion}</p>
          <p className="mb-1"><strong>Probabilidad:</strong> {probRiesgo} | <strong>Impacto:</strong> {impRiesgo}</p>
          <p className="mb-0"><strong>Severidad:</strong> {riesgo.severidad_inherente} - <strong>Nivel:</strong> 
            <span className={`badge badge-${getBadgeColor(riesgo.nivel_riesgo_inherente)} ml-2`}>{riesgo.nivel_riesgo_inherente}</span>
          </p>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="table table-bordered text-center" style={{ fontSize: '12px' }}>
            <thead>
              <tr><th rowSpan="2" className="align-middle bg-light" style={{ width: '100px' }}>PROBABILIDAD</th>
                <th colSpan="4" className="bg-secondary text-white">IMPACTO</th></tr>
              <tr>{impactos.map(imp => (<th key={imp} className="bg-secondary text-white" style={{ width: '100px' }}>{imp === 4 ? 'Bajo' : imp === 6 ? 'Medio' : imp === 8 ? 'Alto' : 'Muy Alto'}<br/>({imp})</th>))}</tr>
            </thead>
            <tbody>
              {probabilidades.map(({ valor: prob, etiqueta }) => (
                <tr key={prob}>
                  <td className="bg-light"><strong>{etiqueta}<br/>({prob})</strong></td>
                  {impactos.map(impacto => {
                    const severidad = prob * impacto;
                    const esRiesgoActual = prob === probRiesgo && impacto === impRiesgo;
                    return (<td key={impacto} style={{ backgroundColor: getColorNivel(prob, impacto), color: severidad > 48 ? 'white' : 'black', fontWeight: 'bold', fontSize: '20px', border: esRiesgoActual ? '5px solid #000' : '1px solid #ddd', position: 'relative', height: '80px', boxShadow: esRiesgoActual ? '0 0 15px rgba(0,0,0,0.5)' : 'none' }}>
                      <div style={{ fontSize: '24px', marginBottom: '5px' }}>{severidad}</div>
                      {esRiesgoActual && (<div style={{ position: 'absolute', top: '5px', right: '5px', backgroundColor: '#000', color: '#fff', padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>★ AQUÍ</div>)}
                    </td>);
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3"><h6>Leyenda:</h6>
          <div className="row">
            {[{ color: '#28a745', text: 'BAJO', rango: '16-32' }, { color: '#ffc107', text: 'MODERADO', rango: '36-48' }, { color: '#fd7e14', text: 'ALTO', rango: '60-64' }, { color: '#dc3545', text: 'EXTREMO', rango: '80-100' }].map((item, idx) => (<div key={idx} className="col-md-3 mb-2"><div className="p-2 text-center" style={{ backgroundColor: item.color, color: idx >= 2 ? 'white' : 'black', borderRadius: '5px', fontWeight: 'bold' }}><strong>{item.text}</strong><br/>{item.rango}</div></div>))}
          </div>
        </div>
      </div>
    );
  };

  // RENDERIZAR FILA DE DATOS INDIVIDUAL
  const renderFilaDatos = (datos, esEditable, onChange, esFilaAdicional = false, filaId = null) => {
    const proceso = procesos.find(p => p.id === riesgoFormato?.proceso);
    const sevInherente = parseFloat(datos.probabilidad_inherente || 1) * parseFloat(datos.impacto_inherente || 1);
    const sevResidual = parseFloat(datos.probabilidad_residual || 1) * parseFloat(datos.impacto_residual || 1);
    
    return (
      <tr key={filaId || 'principal'}>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="text" className="form-control form-control-sm" value={datos.codigo || ''} onChange={(e) => onChange('codigo', e.target.value)} style={{ fontSize: '10px' }} /> : datos.codigo}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <select className="form-control form-control-sm" value={datos.nivel || ''} onChange={(e) => onChange('nivel', e.target.value)} style={{ fontSize: '10px' }}><option value="PROCESO">Proceso</option><option value="ESTRATEGICO">Estratégico</option><option value="OPERACIONAL">Operacional</option></select> : datos.nivel}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="text" className="form-control form-control-sm" value={datos.gerencia_responsable || ''} onChange={(e) => onChange('gerencia_responsable', e.target.value)} style={{ fontSize: '10px' }} /> : datos.gerencia_responsable}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{proceso?.nombre || 'N/A'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="text" className="form-control form-control-sm" value={datos.subproceso || ''} onChange={(e) => onChange('subproceso', e.target.value)} style={{ fontSize: '10px' }} /> : datos.subproceso || 'N/A'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{datos.codigo}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <textarea className="form-control form-control-sm" value={datos.descripcion || ''} onChange={(e) => onChange('descripcion', e.target.value)} rows="2" style={{ fontSize: '10px' }} /> : datos.descripcion}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <select className="form-control form-control-sm" value={datos.origen || ''} onChange={(e) => onChange('origen', e.target.value)} style={{ fontSize: '10px' }}><option value="INTERNO">Interno</option><option value="EXTERNO">Externo</option></select> : datos.origen}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <select className="form-control form-control-sm" value={datos.frecuencia || ''} onChange={(e) => onChange('frecuencia', e.target.value)} style={{ fontSize: '10px' }}><option value="RECURRENTE">Recurrente</option><option value="NO_RECURRENTE">No Recurrente</option></select> : datos.frecuencia}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <select className="form-control form-control-sm" value={datos.tipo_riesgo || ''} onChange={(e) => onChange('tipo_riesgo', e.target.value)} style={{ fontSize: '10px' }}><option value="OPERACIONAL">Operacional</option><option value="FINANCIERO">Financiero</option><option value="ESTRATEGICO">Estratégico</option><option value="CUMPLIMIENTO">Cumplimiento</option><option value="REPUTACIONAL">Reputacional</option><option value="TECNOLOGICO">Tecnológico</option></select> : datos.tipo_riesgo}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="number" className="form-control form-control-sm" value={datos.probabilidad_inherente || 1} onChange={(e) => onChange('probabilidad_inherente', e.target.value)} min="1" max="4" style={{ fontSize: '10px' }} /> : datos.probabilidad_inherente}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="number" className="form-control form-control-sm" value={datos.impacto_inherente || 1} onChange={(e) => onChange('impacto_inherente', e.target.value)} min="1" max="4" style={{ fontSize: '10px' }} /> : datos.impacto_inherente}</td>
        <td style={{ border: '1px solid #000', padding: '5px', backgroundColor: getColorCeldaSeveridad(sevInherente), fontWeight: 'bold', textAlign: 'center' }}>{sevInherente.toFixed(2)}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="text" className="form-control form-control-sm" value={datos.codigo_control || ''} onChange={(e) => onChange('codigo_control', e.target.value)} style={{ fontSize: '10px' }} /> : datos.codigo_control || 'N/A'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <textarea className="form-control form-control-sm" value={datos.controles || ''} onChange={(e) => onChange('controles', e.target.value)} rows="2" style={{ fontSize: '10px' }} /> : datos.controles || 'Sin controles'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="text" className="form-control form-control-sm" value={datos.area_control || ''} onChange={(e) => onChange('area_control', e.target.value)} style={{ fontSize: '10px' }} /> : datos.area_control || (esFilaAdicional ? '' : riesgoFormato?.area_nombre)}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="text" className="form-control form-control-sm" value={datos.responsable || ''} onChange={(e) => onChange('responsable', e.target.value)} style={{ fontSize: '10px' }} /> : datos.responsable || (esFilaAdicional ? '' : riesgoFormato?.responsable_nombre) || 'N/A'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="text" className="form-control form-control-sm" value={datos.frecuencia_control || ''} onChange={(e) => onChange('frecuencia_control', e.target.value)} style={{ fontSize: '10px' }} /> : datos.frecuencia_control || '-'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <select className="form-control form-control-sm" value={datos.oportunidad_control || ''} onChange={(e) => onChange('oportunidad_control', e.target.value)} style={{ fontSize: '10px' }}><option value="">Seleccione...</option><option value="Preventivo">Preventivo</option><option value="Detectivo">Detectivo</option><option value="Correctivo">Correctivo</option></select> : datos.oportunidad_control || '-'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <select className="form-control form-control-sm" value={datos.automatizacion_control || ''} onChange={(e) => onChange('automatizacion_control', e.target.value)} style={{ fontSize: '10px' }}><option value="">Seleccione...</option><option value="Manual">Manual</option><option value="Semiautomático">Semiautomático</option><option value="Automático">Automático</option></select> : datos.automatizacion_control || '-'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <textarea className="form-control form-control-sm" value={datos.evidencia_control || ''} onChange={(e) => onChange('evidencia_control', e.target.value)} rows="2" style={{ fontSize: '10px' }} /> : datos.evidencia_control || '-'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="number" className="form-control form-control-sm" value={datos.probabilidad_residual || 1} onChange={(e) => onChange('probabilidad_residual', e.target.value)} min="1" max="4" style={{ fontSize: '10px' }} /> : datos.probabilidad_residual}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="number" className="form-control form-control-sm" value={datos.impacto_residual || 1} onChange={(e) => onChange('impacto_residual', e.target.value)} min="1" max="4" style={{ fontSize: '10px' }} /> : datos.impacto_residual}</td>
        <td style={{ border: '1px solid #000', padding: '5px', backgroundColor: getColorCeldaSeveridad(sevResidual), fontWeight: 'bold', textAlign: 'center' }}>{sevResidual.toFixed(2)}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <select className="form-control form-control-sm" value={datos.estrategia_respuesta || ''} onChange={(e) => onChange('estrategia_respuesta', e.target.value)} style={{ fontSize: '10px' }}><option value="">Seleccione...</option><option value="REDUCIR_MITIGAR">Reducir o mitigar</option><option value="RETENER">Retener</option><option value="TRANSFERIR">Transferir</option><option value="EVITAR">Evitar</option></select> : datos.estrategia_respuesta || 'N/A'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="text" className="form-control form-control-sm" value={datos.codigo_plan_accion || ''} onChange={(e) => onChange('codigo_plan_accion', e.target.value)} style={{ fontSize: '10px' }} /> : datos.codigo_plan_accion || 'N/A'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <textarea className="form-control form-control-sm" value={datos.descripcion_plan_accion || ''} onChange={(e) => onChange('descripcion_plan_accion', e.target.value)} rows="2" style={{ fontSize: '10px' }} /> : datos.descripcion_plan_accion || 'N/A'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="text" className="form-control form-control-sm" value={datos.area_responsable_plan || ''} onChange={(e) => onChange('area_responsable_plan', e.target.value)} style={{ fontSize: '10px' }} /> : datos.area_responsable_plan || '-'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="text" className="form-control form-control-sm" value={datos.responsable_plan_accion || ''} onChange={(e) => onChange('responsable_plan_accion', e.target.value)} style={{ fontSize: '10px' }} /> : datos.responsable_plan_accion || (esFilaAdicional ? '' : riesgoFormato?.responsable_plan_accion_nombre) || 'N/A'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="date" className="form-control form-control-sm" value={datos.inicio_plan_accion || ''} onChange={(e) => onChange('inicio_plan_accion', e.target.value)} style={{ fontSize: '10px' }} /> : (datos.inicio_plan_accion ? new Date(datos.inicio_plan_accion).toLocaleDateString() : 'N/A')}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <select className="form-control form-control-sm" value={datos.estado_plan_accion || ''} onChange={(e) => onChange('estado_plan_accion', e.target.value)} style={{ fontSize: '10px' }}><option value="">Seleccione...</option><option value="PENDIENTE">Pendiente</option><option value="EN_PROCESO">En proceso</option><option value="COMPLETADO">Completado</option><option value="CONTINUO">Continuo</option></select> : datos.estado_plan_accion || 'N/A'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="date" className="form-control form-control-sm" value={datos.fin_plan_accion || ''} onChange={(e) => onChange('fin_plan_accion', e.target.value)} style={{ fontSize: '10px' }} /> : (datos.fin_plan_accion ? new Date(datos.fin_plan_accion).toLocaleDateString() : 'N/A')}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="date" className="form-control form-control-sm" value={datos.fecha_prevista || ''} onChange={(e) => onChange('fecha_prevista', e.target.value)} style={{ fontSize: '10px' }} /> : (datos.fecha_prevista ? new Date(datos.fecha_prevista).toLocaleDateString() : 'N/A')}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="date" className="form-control form-control-sm" value={datos.fecha_verificacion || ''} onChange={(e) => onChange('fecha_verificacion', e.target.value)} style={{ fontSize: '10px' }} /> : (datos.fecha_verificacion ? new Date(datos.fecha_verificacion).toLocaleDateString() : 'N/A')}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="text" className="form-control form-control-sm" value={datos.verificado_por || ''} onChange={(e) => onChange('verificado_por', e.target.value)} style={{ fontSize: '10px' }} /> : datos.verificado_por || '-'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <textarea className="form-control form-control-sm" value={datos.evidencia_verificacion || ''} onChange={(e) => onChange('evidencia_verificacion', e.target.value)} rows="2" style={{ fontSize: '10px' }} /> : datos.evidencia_verificacion || '-'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <textarea className="form-control form-control-sm" value={datos.observaciones || ''} onChange={(e) => onChange('observaciones', e.target.value)} rows="2" style={{ fontSize: '10px' }} /> : datos.observaciones || '-'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="text" className="form-control form-control-sm" value={datos.codigo_kri || ''} onChange={(e) => onChange('codigo_kri', e.target.value)} style={{ fontSize: '10px' }} /> : datos.codigo_kri || 'N/A'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <textarea className="form-control form-control-sm" value={datos.definicion_kri || ''} onChange={(e) => onChange('definicion_kri', e.target.value)} rows="2" style={{ fontSize: '10px' }} /> : datos.definicion_kri || 'N/A'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="text" className="form-control form-control-sm" value={datos.frecuencia_kri || ''} onChange={(e) => onChange('frecuencia_kri', e.target.value)} style={{ fontSize: '10px' }} /> : datos.frecuencia_kri || 'N/A'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="text" className="form-control form-control-sm" value={datos.meta_kri || ''} onChange={(e) => onChange('meta_kri', e.target.value)} style={{ fontSize: '10px' }} /> : datos.meta_kri || 'N/A'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="text" className="form-control form-control-sm" value={datos.kri_actual || ''} onChange={(e) => onChange('kri_actual', e.target.value)} style={{ fontSize: '10px' }} /> : datos.kri_actual || 'N/A'}</td>
        <td style={{ border: '1px solid #000', padding: '5px' }}>{esEditable ? <input type="text" className="form-control form-control-sm" value={datos.responsable_cumplimiento_kri || ''} onChange={(e) => onChange('responsable_cumplimiento_kri', e.target.value)} style={{ fontSize: '10px' }} /> : datos.responsable_cumplimiento_kri || 'N/A'}</td>
        {esFilaAdicional && (<td style={{ border: '1px solid #000', padding: '5px' }}><button className="btn btn-sm btn-danger" onClick={() => eliminarFilaAdicional(filaId)}><i className="fas fa-trash"></i></button></td>)}
      </tr>
    );
  };

  const renderFormatoCompleto = () => {
    const datos = modoEdicionFormato ? datosFormatoEditables : riesgoFormato;
    
    return (
      <div style={{ width: '100%', backgroundColor: '#fff', padding: '20px' }}>
        {/* ENCABEZADO EDITABLE */}
        <div style={{ border: '2px solid #000', marginBottom: '20px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              <tr>
                <td rowSpan="3" style={{ width: '150px', textAlign: 'center', borderRight: '2px solid #000', padding: '10px' }}>
                  <img src="/elor.png" alt="Logo" style={{ maxWidth: '120px', height: 'auto' }} onError={(e) => { e.target.style.display = 'none'; }} />
                  <div style={{ fontSize: '10px', fontWeight: 'bold', marginTop: '5px' }}>Electro Oriente</div>
                </td>
                <td style={{ borderBottom: '1px solid #000', borderRight: '2px solid #000', padding: '5px', width: '200px' }}>
                  <strong>CÓDIGO:</strong> {modoEdicionEncabezado ? <input type="text" className="form-control form-control-sm d-inline-block ml-2" value={datosEncabezado.codigo_documento} onChange={(e) => handleEncabezadoChange('codigo_documento', e.target.value)} style={{ width: '120px', fontSize: '10px' }} /> : datosEncabezado.codigo_documento}
                </td>
                <td rowSpan="3" style={{ padding: '10px', verticalAlign: 'top' }}>
                  <div><strong>ELABORADO POR:</strong></div>
                  {modoEdicionEncabezado ? <textarea className="form-control form-control-sm mt-2" value={datosEncabezado.elaborado_por} onChange={(e) => handleEncabezadoChange('elaborado_por', e.target.value)} rows="2" style={{ fontSize: '10px' }} /> : <div style={{ marginTop: '5px' }}>{datosEncabezado.elaborado_por}</div>}
                </td>
              </tr>
              <tr>
                <td style={{ borderBottom: '1px solid #000', borderRight: '2px solid #000', padding: '5px' }}>
                  <strong>VERSIÓN:</strong> {modoEdicionEncabezado ? <input type="text" className="form-control form-control-sm d-inline-block ml-2" value={datosEncabezado.version} onChange={(e) => handleEncabezadoChange('version', e.target.value)} style={{ width: '60px', fontSize: '10px' }} /> : datosEncabezado.version}
                </td>
              </tr>
              <tr>
                <td style={{ borderRight: '2px solid #000', padding: '5px' }}>
                  <strong>FECHA:</strong> {modoEdicionEncabezado ? <input type="text" className="form-control form-control-sm d-inline-block ml-2" value={datosEncabezado.fecha} onChange={(e) => handleEncabezadoChange('fecha', e.target.value)} style={{ width: '100px', fontSize: '10px' }} /> : datosEncabezado.fecha}
                </td>
              </tr>
            </tbody>
          </table>
          <table style={{ width: '100%', borderCollapse: 'collapse', borderTop: '2px solid #000' }}>
            <tbody>
              <tr>
                <td style={{ padding: '5px', borderRight: '2px solid #000', width: '200px' }}>
                  <strong>Código de Matriz:</strong> {modoEdicionEncabezado ? <input type="text" className="form-control form-control-sm d-inline-block ml-2" value={datosEncabezado.codigo_matriz} onChange={(e) => handleEncabezadoChange('codigo_matriz', e.target.value)} style={{ width: '100px', fontSize: '10px' }} /> : datosEncabezado.codigo_matriz}
                </td>
                <td style={{ padding: '5px', borderRight: '2px solid #000', width: '150px' }}>
                  <strong>Versión de Matriz:</strong> {modoEdicionEncabezado ? <input type="text" className="form-control form-control-sm d-inline-block ml-2" value={datosEncabezado.version_matriz} onChange={(e) => handleEncabezadoChange('version_matriz', e.target.value)} style={{ width: '50px', fontSize: '10px' }} /> : datosEncabezado.version_matriz}
                </td>
                <td style={{ padding: '5px' }}>
                  <strong>Fecha de Aprobación:</strong> {modoEdicionEncabezado ? <input type="text" className="form-control form-control-sm d-inline-block ml-2" value={datosEncabezado.fecha_aprobacion} onChange={(e) => handleEncabezadoChange('fecha_aprobacion', e.target.value)} style={{ width: '100px', fontSize: '10px' }} /> : datosEncabezado.fecha_aprobacion}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* BOTONES DE ACCIÓN */}
        <div className="mb-3" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {!modoEdicionFormato && !modoEdicionEncabezado ? (
            <>
              <button className="btn btn-primary" onClick={() => setModoEdicionFormato(true)}><i className="fas fa-edit mr-2"></i>Editar Datos</button>
              <button className="btn btn-info" onClick={() => setModoEdicionEncabezado(true)}><i className="fas fa-edit mr-2"></i>Editar Encabezado</button>
            </>
          ) : (
            <>
              <button className="btn btn-success" onClick={guardarFormatoEditado}><i className="fas fa-save mr-2"></i>Guardar Cambios</button>
              <button className="btn btn-secondary" onClick={() => { setModoEdicionFormato(false); setModoEdicionEncabezado(false); }}><i className="fas fa-times mr-2"></i>Cancelar</button>
              {modoEdicionFormato && (<button className="btn btn-success" onClick={agregarFilaAdicional}><i className="fas fa-plus mr-2"></i>Agregar Fila</button>)}
            </>
          )}
        </div>

        {/* TABLA PRINCIPAL HORIZONTAL */}
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: 'max-content', minWidth: '100%', borderCollapse: 'collapse', fontSize: '10px', border: '2px solid #000' }}>
            <thead>
              <tr style={{ backgroundColor: '#c00000', color: '#fff' }}>
                <th colSpan="8" style={{ border: '1px solid #000', padding: '8px', textAlign: 'center', fontSize: '11px', fontWeight: 'bold' }}>DATOS GENERALES DEL RIESGO</th>
                <th colSpan="5" style={{ border: '1px solid #000', padding: '8px', textAlign: 'center', fontSize: '11px', fontWeight: 'bold' }}>EVALUACIÓN DE RIESGO INHERENTE</th>
                <th colSpan="6" style={{ border: '1px solid #000', padding: '8px', textAlign: 'center', fontSize: '11px', fontWeight: 'bold' }}>CONTROL</th>
                <th colSpan="4" style={{ border: '1px solid #000', padding: '8px', textAlign: 'center', fontSize: '11px', fontWeight: 'bold' }}>EVALUACIÓN DE RIESGO RESIDUAL</th>
                <th colSpan="9" style={{ border: '1px solid #000', padding: '8px', textAlign: 'center', fontSize: '11px', fontWeight: 'bold' }}>PLAN DE ACCIÓN</th>
                <th colSpan="5" style={{ border: '1px solid #000', padding: '8px', textAlign: 'center', fontSize: '11px', fontWeight: 'bold' }}>VERIFICACIÓN DE LA EFICACIA</th>
                <th colSpan="6" style={{ border: '1px solid #000', padding: '8px', textAlign: 'center', fontSize: '11px', fontWeight: 'bold' }}>INDICADORES (KRI)</th>
              </tr>
              <tr style={{ backgroundColor: '#c00000', color: '#fff', fontSize: '9px', fontWeight: 'bold' }}>
                <th style={{ border: '1px solid #000', padding: '4px' }}>COD</th><th style={{ border: '1px solid #000', padding: '4px' }}>Nivel</th><th style={{ border: '1px solid #000', padding: '4px' }}>Gerencia Responsable</th><th style={{ border: '1px solid #000', padding: '4px' }}>Nombre del Proceso</th><th style={{ border: '1px solid #000', padding: '4px' }}>Subproceso</th><th style={{ border: '1px solid #000', padding: '4px' }}>Código del Riesgo</th><th style={{ border: '1px solid #000', padding: '4px' }}>Descripción del riesgo</th><th style={{ border: '1px solid #000', padding: '4px' }}>Origen</th>
                <th style={{ border: '1px solid #000', padding: '4px' }}>Frecuencia</th><th style={{ border: '1px solid #000', padding: '4px' }}>Tipo</th><th style={{ border: '1px solid #000', padding: '4px' }}>Prob (1-4)</th><th style={{ border: '1px solid #000', padding: '4px' }}>Imp (1-4)</th><th style={{ border: '1px solid #000', padding: '4px' }}>Severidad</th>
                <th style={{ border: '1px solid #000', padding: '4px' }}>Código</th><th style={{ border: '1px solid #000', padding: '4px' }}>Descripción</th><th style={{ border: '1px solid #000', padding: '4px' }}>Área responsable</th><th style={{ border: '1px solid #000', padding: '4px' }}>Responsable</th><th style={{ border: '1px solid #000', padding: '4px' }}>Frecuencia</th><th style={{ border: '1px solid #000', padding: '4px' }}>Oportunidad</th>
                <th style={{ border: '1px solid #000', padding: '4px' }}>Automatización</th><th style={{ border: '1px solid #000', padding: '4px' }}>Evidencia</th><th style={{ border: '1px solid #000', padding: '4px' }}>Prob (1-4)</th><th style={{ border: '1px solid #000', padding: '4px' }}>Imp (1-4)</th>
                <th style={{ border: '1px solid #000', padding: '4px' }}>Severidad</th><th style={{ border: '1px solid #000', padding: '4px' }}>Estrategia</th><th style={{ border: '1px solid #000', padding: '4px' }}>Código Plan</th><th style={{ border: '1px solid #000', padding: '4px' }}>Descripción Plan</th><th style={{ border: '1px solid #000', padding: '4px' }}>Área responsable</th><th style={{ border: '1px solid #000', padding: '4px' }}>Responsable</th><th style={{ border: '1px solid #000', padding: '4px' }}>Inicio</th><th style={{ border: '1px solid #000', padding: '4px' }}>Estado</th><th style={{ border: '1px solid #000', padding: '4px' }}>Fin</th>
                <th style={{ border: '1px solid #000', padding: '4px' }}>Fecha Prevista</th><th style={{ border: '1px solid #000', padding: '4px' }}>Fecha Verificación</th><th style={{ border: '1px solid #000', padding: '4px' }}>Verificado Por</th><th style={{ border: '1px solid #000', padding: '4px' }}>Evidencia</th><th style={{ border: '1px solid #000', padding: '4px' }}>Observaciones</th>
                <th style={{ border: '1px solid #000', padding: '4px' }}>Código KRI</th><th style={{ border: '1px solid #000', padding: '4px' }}>Definición</th><th style={{ border: '1px solid #000', padding: '4px' }}>Frecuencia</th><th style={{ border: '1px solid #000', padding: '4px' }}>Meta</th><th style={{ border: '1px solid #000', padding: '4px' }}>Actual</th><th style={{ border: '1px solid #000', padding: '4px' }}>Responsable</th>
              </tr>
            </thead>
            <tbody>
              {renderFilaDatos(datos, modoEdicionFormato, handleFormatoChange, false, null)}
              {filasAdicionales.map(fila => renderFilaDatos(fila, true, (campo, valor) => actualizarFilaAdicional(fila.id, campo, valor), true, fila.id))}
            </tbody>
          </table>
        </div>

        {/* PIE DE PÁGINA */}
        <div style={{ marginTop: '20px', border: '2px solid #000', padding: '10px' }}>
          <div style={{ marginBottom: '15px' }}><strong>APROBADO POR:</strong><div style={{ marginTop: '5px' }}>GERENTE GENERAL</div></div>
          <div style={{ fontSize: '10px', lineHeight: '1.6' }}>
            <div><strong>Elaborado por:</strong> Gerencia de Planeamiento, Gestión y Regulación</div>
            <div><strong>Revisado por:</strong> Responsable de la Gestión Integral de Riesgos - GIR</div>
            <div><strong>Aprobado por:</strong> Comité Técnico de Riesgos - CTR</div>
          </div>
        </div>
      </div>
    );
  };

  const renderPortada = () => (
    <div className="row">
      <div className="col-12">
        <div className="card">
          <div className="card-body text-center py-5">
            <div className="mb-4"><img src="/elor.png" alt="Logo Empresa" style={{ maxWidth: '400px', height: 'auto', border: '3px solid #ffeb3b', padding: '20px', backgroundColor: '#ffeb3b' }} onError={(e) => { e.target.style.display = 'none'; }} /></div>
            <h2 className="mt-4 mb-5" style={{ fontSize: '2rem', fontWeight: 'bold' }}>MODELO DE MATRIZ DE RIESGOS Y CONTROLES OPERACIONALES</h2>
            <div className="card mx-auto" style={{ maxWidth: '800px' }}>
              <div className="card-header bg-secondary text-white"><h5 className="mb-0">DATOS GENERALES:</h5></div>
              <div className="card-body text-left">
                <div className="form-group row"><label className="col-sm-3 col-form-label bg-secondary text-white px-2"><strong>Empresa:</strong></label><div className="col-sm-9"><input type="text" className="form-control" name="empresa" value={datosPortada.empresa} onChange={handlePortadaChange} /></div></div>
                <div className="form-group row"><label className="col-sm-3 col-form-label bg-secondary text-white px-2"><strong>Gerente General:</strong></label><div className="col-sm-9"><input type="text" className="form-control" name="gerente_general" value={datosPortada.gerente_general} onChange={handlePortadaChange} /></div></div>
                <h6 className="mt-4 mb-3 bg-light p-2">DATOS DE LA PERSONA QUE COMPLETARÁ LA MATRIZ DE RIESGOS Y CONTROLES OPERACIONALES</h6>
                <div className="form-group row"><label className="col-sm-3 col-form-label bg-secondary text-white px-2"><strong>Nombre:</strong></label><div className="col-sm-9"><input type="text" className="form-control" name="elaborado_por" value={datosPortada.elaborado_por} onChange={handlePortadaChange} /></div></div>
                <div className="form-group row"><label className="col-sm-3 col-form-label bg-secondary text-white px-2"><strong>Cargo o puesto:</strong></label><div className="col-sm-9"><input type="text" className="form-control" name="cargo" value={datosPortada.cargo} onChange={handlePortadaChange} /></div></div>
                <div className="form-group row"><label className="col-sm-3 col-form-label bg-secondary text-white px-2"><strong>Fecha de elaboración:</strong></label><div className="col-sm-4"><input type="date" className="form-control" name="fecha_elaboracion" value={datosPortada.fecha_elaboracion} onChange={handlePortadaChange} /></div><label className="col-sm-2 col-form-label bg-secondary text-white px-2 text-center"><strong>Fecha de Actualización:</strong></label><div className="col-sm-3"><input type="date" className="form-control" name="fecha_actualizacion" value={datosPortada.fecha_actualizacion} onChange={handlePortadaChange} /></div></div>
              </div>
            </div>
            <div className="mt-5"><button className="btn btn-danger btn-lg px-5" onClick={() => setVistaActual('lista')}>MATRIZ DE RIESGOS Y CONTROLES</button></div>
            <p className="mt-4 text-muted">El llenado de esta matriz es de responsabilidad de la Empresa, por lo que se solicita completar la misma de manera exhaustiva y crítica.</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderMatrizCalor = () => {
    const matriz = [{ prob: 10, label: 'Muy Alto (10)' }, { prob: 8, label: 'Alto (8)' }, { prob: 6, label: 'Medio (6)' }, { prob: 4, label: 'Bajo (4)' }];
    const impactos = [4, 6, 8, 10];
    const getColorCelda = (prob, impacto) => { const severidad = prob * impacto; if (severidad <= 32) return '#28a745'; if (severidad <= 48) return '#ffc107'; if (severidad <= 64) return '#fd7e14'; return '#dc3545'; };
    return (
      <div className="row"><div className="col-12"><div className="card"><div className="card-header"><h3 className="card-title">Matriz de Exposición al Riesgo</h3><div className="card-tools"><button className="btn btn-primary btn-sm" onClick={() => setVistaActual('lista')}><i className="fas fa-list mr-2"></i>Ver Lista</button></div></div><div className="card-body"><div className="table-responsive"><table className="table table-bordered text-center" style={{ fontSize: '14px' }}><thead><tr><th rowSpan="2" className="align-middle bg-light"><div style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>PROBABILIDAD</div></th><th rowSpan="2" className="align-middle bg-light">Nivel de exposición<br/>al riesgo</th><th colSpan="4" className="bg-secondary text-white">IMPACTO</th></tr><tr>{impactos.map(imp => (<th key={imp} className="bg-secondary text-white">{imp === 4 ? 'Bajo (4)' : imp === 6 ? 'Medio (6)' : imp === 8 ? 'Alto (8)' : 'Muy Alto (10)'}</th>))}</tr></thead><tbody>{matriz.map(({ prob, label }) => (<tr key={prob}><td className="bg-light"><strong>{label}</strong></td><td className="bg-light"><strong>{label}</strong></td>{impactos.map(impacto => { const severidad = prob * impacto; return (<td key={impacto} style={{ backgroundColor: getColorCelda(prob, impacto), color: severidad > 48 ? 'white' : 'black', fontWeight: 'bold', fontSize: '18px' }}>{severidad}</td>); })}</tr>))}</tbody></table></div><div className="mt-4"><h5>Leyenda:</h5><div className="row"><div className="col-md-3"><div className="p-2" style={{ backgroundColor: '#28a745', color: 'white' }}><strong>Bajo:</strong> 16-32</div></div><div className="col-md-3"><div className="p-2" style={{ backgroundColor: '#ffc107' }}><strong>Moderado:</strong> 36-48</div></div><div className="col-md-3"><div className="p-2" style={{ backgroundColor: '#fd7e14', color: 'white' }}><strong>Alto:</strong> 60-64</div></div><div className="col-md-3"><div className="p-2" style={{ backgroundColor: '#dc3545', color: 'white' }}><strong>Extremo:</strong> 80-100</div></div></div></div></div></div></div></div>
    );
  };

  if (loading) return (<div className="content-header"><div className="container-fluid text-center py-5"><i className="fas fa-3x fa-sync-alt fa-spin"></i><p className="mt-3">Cargando datos...</p></div></div>);

  if (showVistaFormato && riesgoFormato) {
    return (<><div className="content-header"><div className="container-fluid"><div className="row mb-2"><div className="col-sm-6"><h1 className="m-0">{(modoEdicionFormato || modoEdicionEncabezado) ? 'Editando' : 'Visualizando'} Formato Completo - Riesgo {riesgoFormato.codigo}</h1></div><div className="col-sm-6"><button className="btn btn-secondary float-right" onClick={cerrarVistaFormato}><i className="fas fa-arrow-left mr-2"></i>Volver a la Lista</button></div></div></div></div><section className="content"><div className="container-fluid">{renderFormatoCompleto()}</div></section></>);
  }

  if (vistaActual === 'portada') return (<><div className="content-header"><div className="container-fluid"><div className="row mb-2"><div className="col-sm-6"><h1 className="m-0">Portada - Matriz de Riesgos</h1></div><div className="col-sm-6"><ol className="breadcrumb float-sm-right"><li className="breadcrumb-item"><Link to="/dashboard">Inicio</Link></li><li className="breadcrumb-item active">Portada</li></ol></div></div></div></div><section className="content"><div className="container-fluid">{renderPortada()}</div></section></>);

  if (vistaActual === 'matriz') return (<><div className="content-header"><div className="container-fluid"><div className="row mb-2"><div className="col-sm-6"><h1 className="m-0">Matriz de Calor</h1></div><div className="col-sm-6"><ol className="breadcrumb float-sm-right"><li className="breadcrumb-item"><Link to="/dashboard">Inicio</Link></li><li className="breadcrumb-item active">Matriz de Calor</li></ol></div></div></div></div><section className="content"><div className="container-fluid">{renderMatrizCalor()}</div></section></>);

  // VISTA PRINCIPAL
  return (
    <>
      <div className="content-header"><div className="container-fluid"><div className="row mb-2"><div className="col-sm-6"><h1 className="m-0">Gestión de Riesgos</h1></div><div className="col-sm-6"><ol className="breadcrumb float-sm-right"><li className="breadcrumb-item"><Link to="/dashboard">Inicio</Link></li><li className="breadcrumb-item active">Riesgos</li></ol></div></div></div></div>
      <section className="content"><div className="container-fluid">
        {estadisticas && (<div className="row"><div className="col-lg-3 col-6"><div className="small-box bg-info"><div className="inner"><h3>{estadisticas.total_riesgos}</h3><p>Total Riesgos</p></div><div className="icon"><i className="fas fa-exclamation-triangle"></i></div></div></div><div className="col-lg-3 col-6"><div className="small-box bg-danger"><div className="inner"><h3>{estadisticas.riesgos_extremos + estadisticas.riesgos_altos}</h3><p>Críticos</p></div><div className="icon"><i className="fas fa-fire"></i></div></div></div><div className="col-lg-3 col-6"><div className="small-box bg-warning"><div className="inner"><h3>{estadisticas.riesgos_moderados}</h3><p>Moderados</p></div><div className="icon"><i className="fas fa-exclamation"></i></div></div></div><div className="col-lg-3 col-6"><div className="small-box bg-success"><div className="inner"><h3>{estadisticas.riesgos_bajos}</h3><p>Bajos</p></div><div className="icon"><i className="fas fa-check-circle"></i></div></div></div></div>)}
        <div className="row mb-3"><div className="col-12"><div className="btn-group"><button className="btn btn-outline-primary" onClick={() => setVistaActual('portada')}><i className="fas fa-file-alt mr-2"></i>Portada</button><button className="btn btn-outline-info" onClick={() => setVistaActual('matriz')}><i className="fas fa-th mr-2"></i>Matriz de Calor</button><button className="btn btn-outline-success" onClick={abrirModalCrear}><i className="fas fa-plus mr-2"></i>Nuevo Riesgo</button></div></div></div>
        <div className="row"><div className="col-12"><div className="card"><div className="card-header"><h3 className="card-title">Lista de Riesgos</h3></div><div className="card-body"><div className="row mb-3"><div className="col-md-4"><select className="form-control" value={filtroArea} onChange={(e) => setFiltroArea(e.target.value)}><option value="">Todas las áreas</option>{areas.map(area => (<option key={area.id} value={area.id}>{area.nombre}</option>))}</select></div><div className="col-md-4"><select className="form-control" value={filtroCategoria} onChange={(e) => setFiltroCategoria(e.target.value)}><option value="">Todas las categorías</option>{categorias.map(cat => (<option key={cat.id} value={cat.id}>{cat.nombre}</option>))}</select></div><div className="col-md-4"><select className="form-control" value={filtroNivel} onChange={(e) => setFiltroNivel(e.target.value)}><option value="">Todos los niveles</option><option value="BAJO">Bajo</option><option value="MODERADO">Moderado</option><option value="ALTO">Alto</option><option value="EXTREMO">Extremo</option></select></div></div>
        <div className="table-responsive"><table className="table table-bordered table-hover"><thead className="thead-light"><tr><th>Código</th><th>Área</th><th>Descripción</th><th>Categoría</th><th>Nivel Inherente</th><th>Nivel Residual</th><th>Acciones</th></tr></thead><tbody>{riesgos.length === 0 ? (<tr><td colSpan="7" className="text-center py-5"><i className="fas fa-inbox fa-3x text-muted mb-3 d-block"></i><p className="text-muted">No hay riesgos registrados</p><button className="btn btn-primary" onClick={abrirModalCrear}><i className="fas fa-plus mr-2"></i>Crear Primer Riesgo</button></td></tr>) : (riesgos.map(riesgo => (<tr key={riesgo.id}><td><strong>{riesgo.codigo}</strong></td><td>{riesgo.area_nombre}</td><td>{riesgo.descripcion.substring(0, 100)}...</td><td><span className="badge" style={{ backgroundColor: categorias.find(c => c.id === riesgo.categoria)?.color || '#6c757d' }}>{riesgo.categoria_nombre}</span></td><td><span className={`badge badge-${getBadgeColor(riesgo.nivel_riesgo_inherente)}`}>{riesgo.nivel_riesgo_inherente}<br/>({riesgo.severidad_inherente})</span></td><td><span className={`badge badge-${getBadgeColor(riesgo.nivel_riesgo_residual)}`}>{riesgo.nivel_riesgo_residual}<br/>({riesgo.severidad_residual})</span></td><td><div className="btn-group-vertical" style={{ width: '100%' }}><button className="btn btn-sm btn-primary mb-1" onClick={() => abrirVistaFormato(riesgo)} title="Ver Formato Completo"><i className="fas fa-file-alt mr-1"></i>Formato</button><button className="btn btn-sm btn-warning mb-1" onClick={() => abrirModalMatriz(riesgo)} title="Ver en Matriz de Calor"><i className="fas fa-fire mr-1"></i>Matriz</button><button className="btn btn-sm btn-info mb-1" onClick={() => abrirModalEditar(riesgo)} title="Editar"><i className="fas fa-edit mr-1"></i>Editar</button><button className="btn btn-sm btn-danger" onClick={() => eliminarRiesgo(riesgo.id)} title="Eliminar"><i className="fas fa-trash mr-1"></i>Eliminar</button></div></td></tr>)))}</tbody></table></div></div></div></div></div>
      </div></section>

      {/* MODALES */}
      {showModalMatriz && riesgoMatriz && (<div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={cerrarModalMatriz}><div className="modal-dialog modal-xl" onClick={(e) => e.stopPropagation()}><div className="modal-content"><div className="modal-header bg-warning"><h4 className="modal-title"><i className="fas fa-fire mr-2"></i>Matriz de Calor - Riesgo {riesgoMatriz.codigo}</h4><button type="button" className="close" onClick={cerrarModalMatriz}><span>&times;</span></button></div><div className="modal-body">{renderMatrizCalorIndividual(riesgoMatriz)}</div><div className="modal-footer"><button type="button" className="btn btn-secondary" onClick={cerrarModalMatriz}>Cerrar</button></div></div></div></div>)}

      {showModal && (<div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={cerrarModal}><div className="modal-dialog modal-xl" onClick={(e) => e.stopPropagation()}><div className="modal-content"><div className="modal-header bg-primary"><h4 className="modal-title"><i className={`fas fa-${modoEdicion ? 'edit' : 'plus'}`}></i> {modoEdicion ? 'Editar Riesgo' : 'Crear Nuevo Riesgo'}</h4><button type="button" className="close text-white" onClick={cerrarModal}><span>&times;</span></button></div><form onSubmit={handleSubmit}><div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}><h5 className="border-bottom pb-2 mb-3">Identificación del Riesgo</h5><div className="row"><div className="col-md-4"><div className="form-group"><label>Código *</label><input type="text" className="form-control" name="codigo" value={formData.codigo} onChange={handleInputChange} required disabled={modoEdicion} /></div></div><div className="col-md-4"><div className="form-group"><label>Nivel *</label><select className="form-control" name="nivel" value={formData.nivel} onChange={handleInputChange} required><option value="PROCESO">Proceso</option><option value="ESTRATEGICO">Estratégico</option><option value="OPERACIONAL">Operacional</option></select></div></div><div className="col-md-4"><div className="form-group"><label>Área * <button type="button" className="btn btn-xs btn-success ml-2" onClick={abrirModalArea}><i className="fas fa-plus"></i></button></label><select className="form-control" name="area" value={formData.area} onChange={handleInputChange} required><option value="">Seleccione...</option>{areas.map(area => (<option key={area.id} value={area.id}>{area.nombre}</option>))}</select></div></div><div className="col-md-6"><div className="form-group"><label>Gerencia Responsable *</label><input type="text" className="form-control" name="gerencia_responsable" value={formData.gerencia_responsable} onChange={handleInputChange} required /></div></div><div className="col-md-6"><div className="form-group"><label>Proceso * <button type="button" className="btn btn-xs btn-success ml-2" onClick={abrirModalProceso} disabled={!formData.area}><i className="fas fa-plus"></i></button></label><select className="form-control" name="proceso" value={formData.proceso} onChange={handleInputChange} required disabled={!formData.area}><option value="">{formData.area ? 'Seleccione...' : 'Primero seleccione un área'}</option>{procesosFiltrados.map(proceso => (<option key={proceso.id} value={proceso.id}>{proceso.codigo} - {proceso.nombre}</option>))}</select></div></div><div className="col-md-6"><div className="form-group"><label>Subproceso</label><input type="text" className="form-control" name="subproceso" value={formData.subproceso} onChange={handleInputChange} /></div></div><div className="col-md-6"><div className="form-group"><label>Categoría *</label><select className="form-control" name="categoria" value={formData.categoria} onChange={handleInputChange} required><option value="">Seleccione...</option>{categorias.map(cat => (<option key={cat.id} value={cat.id}>{cat.nombre}</option>))}</select></div></div><div className="col-12"><div className="form-group"><label>Descripción del Riesgo *</label><textarea className="form-control" name="descripcion" rows="3" value={formData.descripcion} onChange={handleInputChange} required></textarea></div></div><div className="col-md-4"><div className="form-group"><label>Origen *</label><select className="form-control" name="origen" value={formData.origen} onChange={handleInputChange} required><option value="INTERNO">Interno</option><option value="EXTERNO">Externo</option></select></div></div><div className="col-md-4"><div className="form-group"><label>Frecuencia *</label><select className="form-control" name="frecuencia" value={formData.frecuencia} onChange={handleInputChange} required><option value="RECURRENTE">Recurrente</option><option value="NO_RECURRENTE">No Recurrente</option></select></div></div><div className="col-md-4"><div className="form-group"><label>Tipo de Riesgo *</label><select className="form-control" name="tipo_riesgo" value={formData.tipo_riesgo} onChange={handleInputChange} required><option value="OPERACIONAL">Operacional</option><option value="FINANCIERO">Financiero</option><option value="ESTRATEGICO">Estratégico</option><option value="CUMPLIMIENTO">Cumplimiento</option><option value="REPUTACIONAL">Reputacional</option><option value="TECNOLOGICO">Tecnológico</option></select></div></div></div><h5 className="border-bottom pb-2 mb-3 mt-4">Evaluación del Riesgo Inherente</h5><div className="row"><div className="col-md-6"><div className="form-group"><label>Probabilidad (1-10) *</label><input type="number" className="form-control" name="probabilidad_inherente" min="1" max="10" step="1" value={formData.probabilidad_inherente} onChange={handleInputChange} required /></div></div><div className="col-md-6"><div className="form-group"><label>Impacto (1-10) *</label><input type="number" className="form-control" name="impacto_inherente" min="1" max="10" step="1" value={formData.impacto_inherente} onChange={handleInputChange} required /></div></div><div className="col-12"><div className="alert alert-info"><strong>Severidad Calculada:</strong> {(parseFloat(formData.probabilidad_inherente) * parseFloat(formData.impacto_inherente)).toFixed(2)}</div></div></div><h5 className="border-bottom pb-2 mb-3 mt-4">Controles Existentes</h5><div className="row"><div className="col-12"><div className="form-group"><label>Descripción de Controles</label><textarea className="form-control" name="controles" rows="2" value={formData.controles} onChange={handleInputChange}></textarea></div></div></div><h5 className="border-bottom pb-2 mb-3 mt-4">Evaluación del Riesgo Residual</h5><div className="row"><div className="col-md-6"><div className="form-group"><label>Probabilidad (1-10) *</label><input type="number" className="form-control" name="probabilidad_residual" min="1" max="10" step="1" value={formData.probabilidad_residual} onChange={handleInputChange} required /></div></div><div className="col-md-6"><div className="form-group"><label>Impacto (1-10) *</label><input type="number" className="form-control" name="impacto_residual" min="1" max="10" step="1" value={formData.impacto_residual} onChange={handleInputChange} required /></div></div><div className="col-12"><div className="alert alert-info"><strong>Severidad Calculada:</strong> {(parseFloat(formData.probabilidad_residual) * parseFloat(formData.impacto_residual)).toFixed(2)}</div></div></div><h5 className="border-bottom pb-2 mb-3 mt-4">Plan de Acción (Opcional)</h5><div className="row"><div className="col-md-6"><div className="form-group"><label>Estrategia de Respuesta</label><select className="form-control" name="estrategia_respuesta" value={formData.estrategia_respuesta} onChange={handleInputChange}><option value="REDUCIR_MITIGAR">Reducir o mitigar</option><option value="RETENER">Retener</option><option value="TRANSFERIR">Transferir</option><option value="EVITAR">Evitar</option></select></div></div><div className="col-md-6"><div className="form-group"><label>Responsable</label><select className="form-control" name="responsable" value={formData.responsable} onChange={handleInputChange}><option value="">Seleccione...</option>{usuarios.map(user => (<option key={user.id} value={user.id}>{user.nombre_completo}</option>))}</select></div></div></div></div><div className="modal-footer justify-content-between"><button type="button" className="btn btn-default" onClick={cerrarModal}>Cancelar</button><button type="submit" className="btn btn-primary"><i className="fas fa-save"></i> {modoEdicion ? 'Guardar Cambios' : 'Crear Riesgo'}</button></div></form></div></div></div>)}

      {showModalArea && (<div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={cerrarModalArea}><div className="modal-dialog" onClick={(e) => e.stopPropagation()}><div className="modal-content"><div className="modal-header bg-success"><h4 className="modal-title"><i className="fas fa-plus"></i> Crear Nueva Área</h4><button type="button" className="close text-white" onClick={cerrarModalArea}><span>&times;</span></button></div><form onSubmit={handleAreaSubmit}><div className="modal-body"><div className="form-group"><label>Nombre del Área *</label><input type="text" className="form-control" value={formArea.nombre} onChange={(e) => setFormArea({...formArea, nombre: e.target.value})} required placeholder="Ej: Planificación Eléctrica" /></div><div className="form-group"><label>Descripción</label><textarea className="form-control" rows="3" value={formArea.descripcion} onChange={(e) => setFormArea({...formArea, descripcion: e.target.value})} placeholder="Descripción del área..."></textarea></div></div><div className="modal-footer justify-content-between"><button type="button" className="btn btn-default" onClick={cerrarModalArea}>Cancelar</button><button type="submit" className="btn btn-success"><i className="fas fa-save"></i> Crear Área</button></div></form></div></div></div>)}

      {showModalProceso && (<div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={cerrarModalProceso}><div className="modal-dialog" onClick={(e) => e.stopPropagation()}><div className="modal-content"><div className="modal-header bg-success"><h4 className="modal-title"><i className="fas fa-plus"></i> Crear Nuevo Proceso</h4><button type="button" className="close text-white" onClick={cerrarModalProceso}><span>&times;</span></button></div><form onSubmit={handleProcesoSubmit}><div className="modal-body"><div className="form-group"><label>Código del Proceso *</label><input type="text" className="form-control" value={formProceso.codigo} onChange={(e) => setFormProceso({...formProceso, codigo: e.target.value})} required placeholder="Ej: PGEP-021" /></div><div className="form-group"><label>Nombre del Proceso *</label><input type="text" className="form-control" value={formProceso.nombre} onChange={(e) => setFormProceso({...formProceso, nombre: e.target.value})} required placeholder="Ej: Planificación Eléctrica" /></div><div className="form-group"><label>Descripción</label><textarea className="form-control" rows="3" value={formProceso.descripcion} onChange={(e) => setFormProceso({...formProceso, descripcion: e.target.value})} placeholder="Descripción del proceso..."></textarea></div><div className="alert alert-info"><strong>Área seleccionada:</strong> {areas.find(a => a.id === parseInt(formData.area))?.nombre}</div></div><div className="modal-footer justify-content-between"><button type="button" className="btn btn-default" onClick={cerrarModalProceso}>Cancelar</button><button type="submit" className="btn btn-success"><i className="fas fa-save"></i> Crear Proceso</button></div></form></div></div></div>)}
    </>
  );
};

export default RiesgosContent;