// ═══════════════════════════════════════════════════════════════
//  MOCK DATA — Datasets de demo del Business OS
//
//  Extraído de App.jsx (v1.3) para reducir el monolito.
//  - initial*Data (Personal): semilla que se hidrata/persiste en
//    el backend la primera vez que una org entra al portal.
//  - El resto (mkt, web, ia mods): SOLO visualización de demo,
//    no persisten en BD (ver docs/BRIEF: secciones mock).
// ═══════════════════════════════════════════════════════════════

const basicSearches = [
  { id: 'b1', text: 'Reporte Mensual de Contabilidad', sectorId: 'conta' },
  { id: 'b2', text: 'Revisión de Contratos Legales', sectorId: 'legal' },
  { id: 'b3', text: 'Desempeño de Campañas y CPA', sectorId: 'mkt' }
];

const mockNotifications = [
  { id: 1, text: "Firma de contrato pendiente para validación", sectorId: "legal", time: "Hace 5 min", unread: true },
  { id: 2, text: "Lead de Alto Ticket cerrado vía WhatsApp ($5.2M)", sectorId: "ia", time: "Hace 12 min", unread: true },
  { id: 3, text: "3 quejas de personal registradas en el portal", sectorId: "gestion", time: "Hace 1 hora", unread: false },
  { id: 4, text: "Reporte financiero mensual consolidado", sectorId: "conta", time: "Hace 2 horas", unread: false },
];

const initialTalentData = [
  {
    name: "Ana Torres", role: "Directora de Operaciones", department: "Operaciones",
    profile: "Ejecutora Estratégica", score: 92, tenure: "4 años 2 meses",
    flightRisk: "low", lastEval: "Abr 2026", nextEval: "Oct 2026",
    skills: [
      { name: "Liderazgo Estratégico", level: 95, required: 90 },
      { name: "Gestión de Proyectos", level: 88, required: 85 },
      { name: "Toma de Decisiones", level: 90, required: 85 },
      { name: "Comunicación Ejecutiva", level: 82, required: 90 },
    ],
    objectives: [
      { text: "Reducir tiempos de entrega operativa en 15%", progress: 72, status: "En progreso" },
      { text: "Implementar framework de mejora continua", progress: 100, status: "Completado" },
    ],
    recommendations: "Candidata para programa de sucesión C-Suite. Cerrar brecha en Comunicación Ejecutiva con coaching 1:1."
  },
  {
    name: "Carlos Ruiz", role: "Analista Financiero", department: "Finanzas",
    profile: "Analítico / Metódico", score: 85, tenure: "2 años 8 meses",
    flightRisk: "medium", lastEval: "Mar 2026", nextEval: "Sep 2026",
    skills: [
      { name: "Análisis de Datos", level: 92, required: 85 },
      { name: "Modelado Financiero", level: 78, required: 90 },
      { name: "Python / SQL", level: 70, required: 80 },
      { name: "Presentación de Resultados", level: 65, required: 75 },
    ],
    objectives: [
      { text: "Automatizar reportes financieros mensuales", progress: 45, status: "En progreso" },
      { text: "Certificación en Modelado Financiero", progress: 40, status: "Atrasado" },
    ],
    recommendations: "Riesgo medio de fuga por estancamiento percibido. Asignar proyecto de alta visibilidad y ruta LXP en Python avanzado."
  },
  {
    name: "Elena Díaz", role: "Especialista RH", department: "Recursos Humanos",
    profile: "Empática / Integradora", score: 78, tenure: "3 años 1 mes",
    flightRisk: "low", lastEval: "Feb 2026", nextEval: "Ago 2026",
    skills: [
      { name: "Resolución de Conflictos", level: 88, required: 80 },
      { name: "Legislación Laboral", level: 75, required: 85 },
      { name: "Clima Organizacional", level: 90, required: 80 },
      { name: "Analítica de RRHH", level: 55, required: 75 },
    ],
    objectives: [
      { text: "Implementar encuestas de pulso trimestrales", progress: 80, status: "En progreso" },
      { text: "Reducir rotación voluntaria al 8%", progress: 60, status: "En progreso" },
    ],
    recommendations: "Fortalecer competencia en Analítica de RRHH para habilitar People Analytics. Curso LXP prioritario asignado."
  },
  {
    name: "Miguel Soto", role: "Tech Lead", department: "Tecnología",
    profile: "Arquitecto Lógico", score: 95, tenure: "5 años 6 meses",
    flightRisk: "high", lastEval: "Abr 2026", nextEval: "Oct 2026",
    skills: [
      { name: "Arquitectura Cloud", level: 98, required: 90 },
      { name: "DevOps / CI-CD", level: 92, required: 85 },
      { name: "Seguridad (OWASP)", level: 85, required: 80 },
      { name: "Gestión de Equipos", level: 70, required: 80 },
    ],
    objectives: [
      { text: "Migrar infraestructura a microservicios", progress: 88, status: "En progreso" },
      { text: "Reducir incidentes críticos a <2/mes", progress: 100, status: "Completado" },
    ],
    recommendations: "ALERTA: Riesgo alto de fuga. Talento clave irreemplazable a corto plazo. Activar retención inmediata: ajuste salarial + plan de carrera hacia VP de Tecnología."
  },
  {
    name: "Sofía Vega", role: "Ejecutiva de Cuentas", department: "Ventas",
    profile: "Comunicadora / Extrovertida", score: 88, tenure: "1 año 10 meses",
    flightRisk: "low", lastEval: "Mar 2026", nextEval: "Sep 2026",
    skills: [
      { name: "Cierre de Ventas", level: 94, required: 85 },
      { name: "Negociación B2B", level: 86, required: 80 },
      { name: "CRM / Pipeline", level: 80, required: 85 },
      { name: "Upselling / Cross-sell", level: 75, required: 80 },
    ],
    objectives: [
      { text: "Alcanzar $6M en ventas cerradas (Q2)", progress: 85, status: "En progreso" },
      { text: "Certificación en ventas consultivas", progress: 100, status: "Completado" },
    ],
    recommendations: "Alto potencial comercial. Fortalecer CRM y técnicas de cross-selling. Candidata a liderar equipo de ventas enterprise."
  },
  {
    name: "Luis Méndez", role: "Marketing Manager", department: "Marketing",
    profile: "Creativo / Data-Driven", score: 81, tenure: "2 años 3 meses",
    flightRisk: "medium", lastEval: "Ene 2026", nextEval: "Jul 2026",
    skills: [
      { name: "Growth Hacking", level: 85, required: 80 },
      { name: "Analítica Digital", level: 78, required: 85 },
      { name: "Gestión de Campañas", level: 82, required: 80 },
      { name: "SEO / Content Strategy", level: 68, required: 80 },
    ],
    objectives: [
      { text: "Reducir CAC en 20% con campañas automatizadas", progress: 55, status: "En progreso" },
      { text: "Lanzar estrategia de contenido LinkedIn B2B", progress: 30, status: "Atrasado" },
    ],
    recommendations: "Riesgo medio: evaluación vencida. Priorizar 1:1 y definir plan de crecimiento. Asignar ruta LXP en SEO y analítica avanzada."
  },
];

const initialAttendanceData = [
  {
    name: "Ana Torres", role: "Directora de Operaciones", department: "Operaciones",
    modality: "Híbrido", schedule: "08:00 – 17:00",
    week: [
      { day: "Lun", status: "ontime", checkIn: "07:52", checkOut: "17:05", location: "Oficina", verified: true },
      { day: "Mar", status: "ontime", checkIn: "07:58", checkOut: "17:10", location: "Remoto", verified: true },
      { day: "Mié", status: "ontime", checkIn: "08:00", checkOut: "17:02", location: "Oficina", verified: true },
      { day: "Jue", status: "ontime", checkIn: "07:45", checkOut: "17:15", location: "Oficina", verified: true },
      { day: "Vie", status: "ontime", checkIn: "07:55", checkOut: "17:00", location: "Remoto", verified: true },
    ],
    monthly: { worked: 22, absences: 0, lates: 0, overtime: 8.5, punctuality: 100 },
    insight: "Asistencia impecable. Patrón consistente de llegada temprana. Sin anomalías detectadas."
  },
  {
    name: "Carlos Ruiz", role: "Analista Financiero", department: "Finanzas",
    modality: "Remoto", schedule: "09:00 – 18:00",
    week: [
      { day: "Lun", status: "ontime", checkIn: "08:55", checkOut: "18:20", location: "Remoto", verified: true },
      { day: "Mar", status: "absent", checkIn: "—", checkOut: "—", location: "—", verified: false },
      { day: "Mié", status: "ontime", checkIn: "09:02", checkOut: "18:00", location: "Remoto", verified: true },
      { day: "Jue", status: "ontime", checkIn: "08:50", checkOut: "19:30", location: "Remoto", verified: true },
      { day: "Vie", status: "late", checkIn: "09:42", checkOut: "18:45", location: "Remoto", verified: true },
    ],
    monthly: { worked: 19, absences: 2, lates: 3, overtime: 14.2, punctuality: 76 },
    insight: "Patrón de retardos los viernes detectado. 2 ausencias sin justificar. Exceso de horas extra sugiere posible sobrecarga. Reunión 1:1 recomendada."
  },
  {
    name: "Elena Díaz", role: "Especialista RH", department: "Recursos Humanos",
    modality: "Presencial", schedule: "08:30 – 17:30",
    week: [
      { day: "Lun", status: "ontime", checkIn: "08:25", checkOut: "17:35", location: "Oficina", verified: true },
      { day: "Mar", status: "ontime", checkIn: "08:28", checkOut: "17:30", location: "Oficina", verified: true },
      { day: "Mié", status: "late", checkIn: "09:10", checkOut: "17:45", location: "Oficina", verified: true },
      { day: "Jue", status: "ontime", checkIn: "08:20", checkOut: "17:30", location: "Oficina", verified: true },
      { day: "Vie", status: "ontime", checkIn: "08:30", checkOut: "17:30", location: "Oficina", verified: true },
    ],
    monthly: { worked: 21, absences: 1, lates: 2, overtime: 3.0, punctuality: 88 },
    insight: "Rendimiento estable. Retardo del miércoles coincide con horario escolar — considerar ajuste de entrada a 09:00."
  },
  {
    name: "Miguel Soto", role: "Tech Lead", department: "Tecnología",
    modality: "Remoto", schedule: "09:00 – 18:00",
    week: [
      { day: "Lun", status: "absent", checkIn: "—", checkOut: "—", location: "—", verified: false },
      { day: "Mar", status: "ontime", checkIn: "08:45", checkOut: "20:10", location: "Remoto", verified: true },
      { day: "Mié", status: "ontime", checkIn: "08:50", checkOut: "19:45", location: "Remoto", verified: true },
      { day: "Jue", status: "ontime", checkIn: "09:00", checkOut: "20:00", location: "Remoto", verified: true },
      { day: "Vie", status: "ontime", checkIn: "08:55", checkOut: "19:30", location: "Remoto", verified: true },
    ],
    monthly: { worked: 20, absences: 2, lates: 0, overtime: 22.5, punctuality: 95 },
    insight: "Alerta: promedio de salida 19:46 — riesgo de burnout. Ausencia del lunes fue médica (justificada). Revisar carga de sprints actuales."
  },
  {
    name: "Sofía Vega", role: "Ejecutiva de Cuentas", department: "Ventas",
    modality: "Híbrido", schedule: "08:00 – 17:00",
    week: [
      { day: "Lun", status: "ontime", checkIn: "07:50", checkOut: "17:05", location: "Oficina", verified: true },
      { day: "Mar", status: "ontime", checkIn: "07:55", checkOut: "17:00", location: "Oficina", verified: true },
      { day: "Mié", status: "ontime", checkIn: "08:00", checkOut: "17:10", location: "Remoto", verified: true },
      { day: "Jue", status: "ontime", checkIn: "07:58", checkOut: "17:00", location: "Oficina", verified: true },
      { day: "Vie", status: "vacation", checkIn: "—", checkOut: "—", location: "—", verified: false },
    ],
    monthly: { worked: 21, absences: 0, lates: 1, overtime: 2.0, punctuality: 95 },
    insight: "Buen rendimiento general. Viernes de vacación aprobada. Único retardo fue por cliente externo — sin patrón."
  },
  {
    name: "Luis Méndez", role: "Marketing Manager", department: "Marketing",
    modality: "Híbrido", schedule: "09:00 – 18:00",
    week: [
      { day: "Lun", status: "late", checkIn: "09:35", checkOut: "18:30", location: "Oficina", verified: true },
      { day: "Mar", status: "late", checkIn: "09:22", checkOut: "18:15", location: "Remoto", verified: true },
      { day: "Mié", status: "ontime", checkIn: "08:58", checkOut: "18:00", location: "Oficina", verified: true },
      { day: "Jue", status: "ontime", checkIn: "09:00", checkOut: "18:05", location: "Remoto", verified: true },
      { day: "Vie", status: "late", checkIn: "09:28", checkOut: "18:20", location: "Oficina", verified: true },
    ],
    monthly: { worked: 22, absences: 0, lates: 7, overtime: 5.5, punctuality: 68 },
    insight: "Patrón recurrente de retardos lun/mar/vie. Puntualidad crítica (68%). Plan de mejora requerido con seguimiento quincenal."
  },
];

const initialPreferencesData = [
  {
    name: "Ana Torres", role: "Directora de Operaciones", department: "Operaciones",
    personality: "Ejecutora Estratégica", engagementScore: 91, eNPS: 9,
    satisfaction: [
      { area: "Liderazgo", score: 95 },
      { area: "Compensación", score: 82 },
      { area: "Crecimiento", score: 88 },
      { area: "Cultura", score: 94 },
      { area: "Balance V/T", score: 78 },
    ],
    feedbackPreference: "Feedback directo, basado en datos y en reuniones 1:1.",
    vacationPreference: "Diciembre / Finales de Q4",
    workEnv: "Híbrido (Martes y Jueves en oficina)",
    benefitsPriority: ["Seguro médico premium", "Bono por resultados", "Días adicionales de vacación"],
    lastPulse: "28 Abr 2026",
    insight: "Alto engagement. Punto de atención: Balance vida/trabajo (78%) — considerar política de desconexión digital después de horario."
  },
  {
    name: "Carlos Ruiz", role: "Analista Financiero", department: "Finanzas",
    personality: "Analítico / Metódico", engagementScore: 64, eNPS: 5,
    satisfaction: [
      { area: "Liderazgo", score: 70 },
      { area: "Compensación", score: 55 },
      { area: "Crecimiento", score: 48 },
      { area: "Cultura", score: 72 },
      { area: "Balance V/T", score: 68 },
    ],
    feedbackPreference: "Comentarios detallados por escrito antes de discutir en persona.",
    vacationPreference: "Abril / Semana Santa",
    workEnv: "100% Remoto (Requiere silencio para foco)",
    benefitsPriority: ["Certificaciones pagadas", "Home office stipend", "Horario flexible"],
    lastPulse: "28 Abr 2026",
    insight: "Engagement en declive (↓12% vs Q4). Crecimiento percibido muy bajo (48%). Riesgo de rotación si no se asigna ruta de desarrollo. Acción urgente recomendada."
  },
  {
    name: "Elena Díaz", role: "Especialista RH", department: "Recursos Humanos",
    personality: "Empática / Integradora", engagementScore: 82, eNPS: 8,
    satisfaction: [
      { area: "Liderazgo", score: 85 },
      { area: "Compensación", score: 74 },
      { area: "Crecimiento", score: 80 },
      { area: "Cultura", score: 92 },
      { area: "Balance V/T", score: 88 },
    ],
    feedbackPreference: "Reuniones casuales de check-in semanales, valora el refuerzo positivo.",
    vacationPreference: "Julio / Verano escolar",
    workEnv: "100% Presencial (Prefiere la interacción humana)",
    benefitsPriority: ["Guardería subsidiada", "Viernes corto", "Programa de bienestar"],
    lastPulse: "28 Abr 2026",
    insight: "Buen engagement con cultura organizacional como fortaleza (92%). Compensación es área de mejora — evaluar ajuste salarial en próxima revisión."
  },
  {
    name: "Miguel Soto", role: "Tech Lead", department: "Tecnología",
    personality: "Arquitecto Lógico", engagementScore: 58, eNPS: 4,
    satisfaction: [
      { area: "Liderazgo", score: 62 },
      { area: "Compensación", score: 50 },
      { area: "Crecimiento", score: 55 },
      { area: "Cultura", score: 65 },
      { area: "Balance V/T", score: 40 },
    ],
    feedbackPreference: "Revisiones de código asíncronas, no le gustan las reuniones largas.",
    vacationPreference: "Octubre / Temporada baja",
    workEnv: "Híbrido (Solo va a oficina para juntas de planeación)",
    benefitsPriority: ["Equity/Stock options", "Presupuesto de hardware", "Conferencias internacionales"],
    lastPulse: "28 Abr 2026",
    insight: "Alerta crítica: engagement 58%, balance V/T en 40%. Correlaciona con horas extra excesivas detectadas en Asistencias. Intervención inmediata necesaria."
  },
  {
    name: "Sofía Vega", role: "Ejecutiva de Cuentas", department: "Ventas",
    personality: "Comunicadora / Extrovertida", engagementScore: 87, eNPS: 9,
    satisfaction: [
      { area: "Liderazgo", score: 90 },
      { area: "Compensación", score: 85 },
      { area: "Crecimiento", score: 82 },
      { area: "Cultura", score: 95 },
      { area: "Balance V/T", score: 84 },
    ],
    feedbackPreference: "Feedback inmediato después de llamadas de venta. Valora el coaching activo.",
    vacationPreference: "Febrero / Cumpleaños",
    workEnv: "100% Presencial (Se nutre de la energía del equipo de ventas)",
    benefitsPriority: ["Comisiones competitivas", "Viajes de incentivo", "Seguro dental"],
    lastPulse: "28 Abr 2026",
    insight: "Engagement excelente. Alta afinidad cultural (95%). Candidata a embajadora de cultura y mentora para nuevos ingresos en Ventas."
  },
  {
    name: "Luis Méndez", role: "Marketing Manager", department: "Marketing",
    personality: "Creativo / Visionario", engagementScore: 75, eNPS: 7,
    satisfaction: [
      { area: "Liderazgo", score: 78 },
      { area: "Compensación", score: 70 },
      { area: "Crecimiento", score: 75 },
      { area: "Cultura", score: 80 },
      { area: "Balance V/T", score: 72 },
    ],
    feedbackPreference: "Sesiones de brainstorming en equipo. Prefiere retroalimentación visual con ejemplos.",
    vacationPreference: "Agosto / Cierre de campañas",
    workEnv: "Híbrido (Lunes y Viernes remoto, resto en oficina)",
    benefitsPriority: ["Cursos de diseño/creatividad", "Presupuesto de suscripciones", "Flexibilidad horaria"],
    lastPulse: "28 Abr 2026",
    insight: "Engagement estable. Todas las áreas en rango aceptable. Sugerencia: asignar liderazgo de proyecto creativo para impulsar crecimiento percibido."
  },
];

const initialRequestsData = [
  {
    id: 'TK-001',
    type: "Queja",
    employee: "Ana Torres",
    role: "Directora de Operaciones",
    title: "Fallo en sistema de aire acondicionado",
    date: "04 May 2026",
    status: "En Revisión",
    priority: "Media",
    category: "Infraestructura",
    assignedTo: "Facilities",
    description: "El aire acondicionado de la zona de operaciones lleva 3 días goteando sobre los equipos y no enfría correctamente. Solicito mantenimiento urgente antes de dañar los servidores locales.",
    aiAnalysis: "Riesgo de daño a equipos críticos si no se atiende en menos de 24 horas. Se recomienda escalar a Facilities con prioridad media-alta y dar seguimiento diario hasta resolución.",
    iconColor: "text-red-500",
    bgIcon: "bg-red-500/10",
    borderColor: "border-red-500/20"
  },
  {
    id: 'TK-002',
    type: "Solicitud",
    employee: "Miguel Soto",
    role: "Tech Lead",
    title: "Renovación de Equipo (Laptop)",
    date: "02 May 2026",
    status: "Pendiente",
    priority: "Alta",
    category: "Tecnología",
    assignedTo: "Sin asignar",
    description: "Mi equipo actual se reinicia solo por problemas de batería y sobrecalentamiento. Solicito cambio por la nueva MacBook Pro M4 de acuerdo con la política de renovación tecnológica de 24 meses.",
    aiAnalysis: "Solicitud válida dentro de política de renovación (antigüedad: 26 meses). Importante: Miguel presenta riesgo de fuga alto — atender en menos de 48h para evitar fricción adicional y reforzar retención.",
    iconColor: "text-[#007bff]",
    bgIcon: "bg-[#007bff]/10",
    borderColor: "border-[#007bff]/20"
  },
  {
    id: 'TK-003',
    type: "Queja",
    employee: "Carlos Ruiz",
    role: "Analista Financiero",
    title: "Acceso restringido a plataforma financiera",
    date: "05 May 2026",
    status: "Pendiente",
    priority: "Alta",
    category: "Accesos / TI",
    assignedTo: "Sin asignar",
    description: "Desde el lunes no tengo acceso al módulo de consolidación en Bloomberg Terminal. Tengo que presentar el reporte de cierre mensual el viernes y no puedo avanzar sin este acceso.",
    aiAnalysis: "Bloqueo crítico para el cierre contable mensual. Riesgo de retraso en reportes financieros con impacto directo en toma de decisiones ejecutivas. Escalar a TI de forma inmediata.",
    iconColor: "text-red-500",
    bgIcon: "bg-red-500/10",
    borderColor: "border-red-500/20"
  },
  {
    id: 'TK-004',
    type: "Solicitud",
    employee: "Sofía Vega",
    role: "Ejecutiva de Cuentas",
    title: "Revisión de esquema de comisiones Q2",
    date: "01 May 2026",
    status: "En Revisión",
    priority: "Media",
    category: "Compensaciones",
    assignedTo: "Finanzas",
    description: "Solicito revisión de mi esquema de comisiones para Q2. De acuerdo a los objetivos acordados en enero, al alcanzar $6M en ventas debe activarse el bono de desempeño del 3.5%, el cual no se refleja aún en mi pago de este mes.",
    aiAnalysis: "Solicitud respaldada por OKRs de Q2. Sofía proyecta cierre del 100% de meta en los próximos 12 días. Revisión con Finanzas recomendada en los siguientes 5 días hábiles para evitar desmotivación.",
    iconColor: "text-[#007bff]",
    bgIcon: "bg-[#007bff]/10",
    borderColor: "border-[#007bff]/20"
  },
  {
    id: 'TK-005',
    type: "Queja",
    employee: "Luis Méndez",
    role: "Marketing Manager",
    title: "Comunicación inapropiada de proveedor externo",
    date: "29 Abr 2026",
    status: "En Revisión",
    priority: "Media",
    category: "Clima Laboral",
    assignedTo: "Recursos Humanos",
    description: "Un representante de la agencia creativa externa se comunicó de manera inapropiada y con tono agresivo durante una llamada de revisión de campaña. Solicito que se documente el incidente y se establezcan protocolos formales de comunicación con proveedores.",
    aiAnalysis: "Queja válida. Bajo impacto en clima organizacional actual, pero relevante como precedente. Se recomienda documentar el incidente, notificar al proveedor y establecer lineamientos antes del próximo ciclo de revisión.",
    iconColor: "text-red-500",
    bgIcon: "bg-red-500/10",
    borderColor: "border-red-500/20"
  },
  {
    id: 'TK-006',
    type: "Solicitud",
    employee: "Elena Díaz",
    role: "Especialista RH",
    title: "Permiso de ausencia temporal",
    date: "28 Abr 2026",
    status: "Resuelta",
    priority: "Baja",
    category: "Permisos",
    assignedTo: "Recursos Humanos",
    description: "Solicito el viernes 8 de mayo libre a cuenta de mis días de vacaciones disponibles para poder atender un asunto familiar fuera de la ciudad.",
    aiAnalysis: "Solicitud aprobada y gestionada correctamente. Sin impacto operativo detectado para esa fecha. Elena conserva 8 días de vacaciones restantes en el período actual.",
    iconColor: "text-zinc-400",
    bgIcon: "bg-zinc-800",
    borderColor: "border-zinc-700"
  }
];

const initialTrainingData = [
  {
    name: "Ana Torres", role: "Dir. de Operaciones", department: "Operaciones",
    learningPath: "Ruta de Liderazgo C-Suite",
    courses: [
      { name: "Liderazgo Adaptativo 3.0", progress: 85, status: "En tiempo", hours: 18, type: "Liderazgo" },
      { name: "Comunicación Ejecutiva Avanzada", progress: 30, status: "En tiempo", hours: 6, type: "Soft Skill" },
    ],
    totalHours: 24, certifications: 1, skillGap: "Comunicación Ejecutiva (-8%)",
    insight: "Ruta alineada a brecha detectada en Comunicación Ejecutiva. Al completar, se proyecta cierre de gap al 92%. Candidata a certificación PMP complementaria."
  },
  {
    name: "Carlos Ruiz", role: "Analista Financiero", department: "Finanzas",
    learningPath: "Ruta de Analítica Avanzada",
    courses: [
      { name: "Modelado Financiero en Python", progress: 40, status: "Atrasado", hours: 12, type: "Técnico" },
      { name: "SQL para Business Intelligence", progress: 0, status: "Sin iniciar", hours: 0, type: "Técnico" },
    ],
    totalHours: 12, certifications: 0, skillGap: "Python/SQL (-10%), Modelado Financiero (-12%)",
    insight: "Progreso atrasado 3 semanas. Correlaciona con engagement bajo (64%) detectado en Preferencias. Considerar sesiones de mentoría con Miguel Soto para reactivar motivación."
  },
  {
    name: "Elena Díaz", role: "Especialista RH", department: "Recursos Humanos",
    learningPath: "Ruta de People Analytics",
    courses: [
      { name: "Gestión Ágil de Personal", progress: 100, status: "Completado", hours: 20, type: "Metodología" },
      { name: "Analítica de RRHH con Power BI", progress: 25, status: "En tiempo", hours: 5, type: "Técnico" },
    ],
    totalHours: 25, certifications: 1, skillGap: "Analítica de RRHH (-20%)",
    insight: "Completó primer curso exitosamente. La ruta de People Analytics cerrará la brecha más grande detectada (-20%). Ritmo actual proyecta finalización en 6 semanas."
  },
  {
    name: "Miguel Soto", role: "Tech Lead", department: "Tecnología",
    learningPath: "Ruta de Arquitectura Enterprise",
    courses: [
      { name: "Arquitectura Cloud AWS", progress: 65, status: "En tiempo", hours: 32, type: "Técnico" },
      { name: "Liderazgo Técnico para Managers", progress: 10, status: "Recién iniciado", hours: 3, type: "Liderazgo" },
    ],
    totalHours: 35, certifications: 0, skillGap: "Liderazgo de Equipos (nueva competencia)",
    insight: "Alto performer técnico. La ruta de liderazgo es crítica para prepararlo como Engineering Manager. Alerta: horas extra excesivas pueden impactar tiempo de estudio."
  },
  {
    name: "Sofía Vega", role: "Ejecutiva de Cuentas", department: "Ventas",
    learningPath: "Ruta de Ventas Consultivas",
    courses: [
      { name: "Técnicas de Cierre B2B", progress: 15, status: "Recién iniciado", hours: 4, type: "Ventas" },
      { name: "Negociación Avanzada Harvard", progress: 0, status: "Sin iniciar", hours: 0, type: "Soft Skill" },
    ],
    totalHours: 4, certifications: 0, skillGap: "Negociación Avanzada (meta Q3)",
    insight: "Recién iniciada en ruta. Alto engagement (87%) sugiere buena adherencia proyectada. Incluir simulaciones de negociación para acelerar aprendizaje práctico."
  },
  {
    name: "Luis Méndez", role: "Marketing Manager", department: "Marketing",
    learningPath: "Ruta de Marketing Digital Avanzado",
    courses: [
      { name: "Growth Hacking y Experimentación", progress: 55, status: "En tiempo", hours: 14, type: "Marketing" },
      { name: "Data-Driven Marketing con GA4", progress: 20, status: "En tiempo", hours: 5, type: "Analítica" },
    ],
    totalHours: 19, certifications: 0, skillGap: "Analítica de Marketing (meta Q2)",
    insight: "Progreso estable. La combinación de Growth Hacking + Data-Driven complementa su perfil creativo con capacidades analíticas. Certificación Google proyectada para julio."
  },
];

// ============================================
// MARKETING DATA
// ============================================
const campaignsData = [
  {
    name: "Q2 Awareness — BizOS Enterprise", platform: "Meta Ads", type: "Awareness",
    status: "Activa", startDate: "01 Abr 2026", endDate: "30 Jun 2026",
    budget: 120000, spent: 68400, pacing: 95,
    impressions: 2840000, reach: 1420000, clicks: 42600,
    ctr: 1.5, cpc: 1.61, cpm: 24.08, cpa: 456,
    conversions: 150, leads: 150, quality: "MQL 62%",
    creative: "Video 30s + Carrusel", audience: "Decision Makers 30-55, MX",
    insight: "CTR arriba del benchmark (1.2%). CPA optimizándose semana a semana — reducción de 12% vs mes anterior. Creativos de video superan carruseles 2.3x en conversión."
  },
  {
    name: "Retargeting — Demo Requests", platform: "Google Ads", type: "Conversión",
    status: "Activa", startDate: "15 Mar 2026", endDate: "15 Jun 2026",
    budget: 85000, spent: 52700, pacing: 102,
    impressions: 960000, reach: 480000, clicks: 28800,
    ctr: 3.0, cpc: 1.83, cpm: 54.90, cpa: 312,
    conversions: 169, leads: 169, quality: "SQL 41%",
    creative: "Search + Display Retarget", audience: "Visitantes web 30d + Lookalike",
    insight: "CPA más eficiente del portafolio. La audiencia de retargeting convierte 3.8x mejor que cold. Incrementar presupuesto 20% recomendado por modelo predictivo."
  },
  {
    name: "LinkedIn Thought Leadership", platform: "LinkedIn Ads", type: "Branding",
    status: "Activa", startDate: "01 May 2026", endDate: "31 Jul 2026",
    budget: 45000, spent: 8100, pacing: 88,
    impressions: 380000, reach: 195000, clicks: 5700,
    ctr: 1.5, cpc: 1.42, cpm: 21.32, cpa: 810,
    conversions: 10, leads: 10, quality: "MQL 80%",
    creative: "Artículos patrocinados + InMail", audience: "C-Level LATAM, Tech & Finance",
    insight: "Calidad de leads excepcional (80% MQL). CPA alto pero LTV proyectado justifica inversión. InMail tiene 38% open rate — 2x vs benchmark industria."
  },
  {
    name: "Webinar Funnel — AI en Finanzas", platform: "Meta + Google", type: "Lead Gen",
    status: "Pausada", startDate: "10 Abr 2026", endDate: "10 May 2026",
    budget: 30000, spent: 30000, pacing: 100,
    impressions: 1200000, reach: 620000, clicks: 18000,
    ctr: 1.5, cpc: 1.67, cpm: 25.00, cpa: 375,
    conversions: 80, leads: 80, quality: "MQL 55%",
    creative: "Landing + Video testimonial", audience: "CFOs & Controllers MX",
    insight: "Campaña completada. 80 registros, 52 asistentes (65% show rate), 12 demos agendadas. Funnel post-webinar activo con nurturing secuencia de 5 emails."
  },
];

const socialData = {
  overview: {
    totalFollowers: 28400, followersGrowth: 12.3, engagementRate: 4.8,
    totalPosts: 64, avgReach: 8500, shareOfVoice: 18,
  },
  platforms: [
    { name: "LinkedIn", followers: 12800, growth: 18.5, engagement: 5.2, posts: 22, topContent: "Caso de éxito Asistente IA", bestTime: "Mar 10:00 AM", color: "text-blue-400", bgColor: "bg-blue-500/10", campaignDuration: "01 Abr – 30 Jun 2026", daysLeft: 55 },
    { name: "Instagram", followers: 8200, growth: 8.1, engagement: 6.1, posts: 28, topContent: "Behind the scenes — equipo", bestTime: "Jue 6:00 PM", color: "text-pink-400", bgColor: "bg-pink-500/10", campaignDuration: "15 Mar – 15 Jun 2026", daysLeft: 40 },
    { name: "X (Twitter)", followers: 4800, growth: 5.2, engagement: 2.8, posts: 10, topContent: "Thread: AI en enterprise", bestTime: "Lun 8:00 AM", color: "text-zinc-300", bgColor: "bg-zinc-700/30", campaignDuration: "01 May – 31 Jul 2026", daysLeft: 86 },
    { name: "YouTube", followers: 2600, growth: 22.0, engagement: 7.4, posts: 4, topContent: "Demo completa BizOS 2026", bestTime: "Sáb 11:00 AM", color: "text-red-400", bgColor: "bg-red-500/10", campaignDuration: "10 Abr – 10 Jul 2026", daysLeft: 65 },
  ],
  insight: "LinkedIn es el canal de mayor crecimiento (+18.5%) y mejor calidad de leads. YouTube muestra engagement excepcional (7.4%) — recomendación: escalar producción de video a 8/mes. Instagram funciona para employer branding."
};

const emailData = {
  overview: {
    totalSent: 14500, openRate: 34.2, clickRate: 5.8, unsubRate: 0.3,
    deliverability: 98.7, listSize: 6200, listGrowth: 8.4,
  },
  campaigns: [
    { name: "Newsletter Mayo — BizOS Insights", sent: 5800, opens: 2204, clicks: 406, ctr: 7.0, conversions: 18, unsubs: 12, status: "Enviado", date: "02 May 2026" },
    { name: "Nurturing: Post-Webinar Seq.", sent: 52, opens: 34, clicks: 12, ctr: 23.1, conversions: 5, unsubs: 0, status: "Automatizado", date: "Activo" },
    { name: "Producto: Nuevas features Q2", sent: 4200, opens: 1596, clicks: 294, ctr: 7.0, conversions: 42, unsubs: 8, status: "Enviado", date: "28 Abr 2026" },
    { name: "Re-engagement: Inactivos 90d", sent: 1800, opens: 324, clicks: 54, ctr: 3.0, conversions: 8, unsubs: 24, status: "Enviado", date: "25 Abr 2026" },
  ],
  automations: [
    { name: "Welcome Series (5 emails)", active: true, enrolled: 340, completed: 280, convRate: 12 },
    { name: "Lead Nurturing MQL→SQL", active: true, enrolled: 150, completed: 45, convRate: 28 },
    { name: "Onboarding Clientes", active: true, enrolled: 88, completed: 72, convRate: 95 },
  ],
  insight: "Open rate 34.2% supera benchmark industria B2B (22%). La secuencia post-webinar tiene el CTR más alto (23.1%) — replicar formato para próximos eventos. Lista crece 8.4% mensual orgánicamente."
};

const leadFunnelData = {
  stages: [
    { name: "Visitantes Web", value: 34000, color: "bg-zinc-600" },
    { name: "Leads Capturados", value: 890, color: "bg-blue-600", convRate: "2.6%" },
    { name: "MQLs", value: 380, color: "bg-[#007bff]", convRate: "42.7%" },
    { name: "SQLs", value: 145, color: "bg-purple-500", convRate: "38.2%" },
    { name: "Oportunidades", value: 68, color: "bg-yellow-500", convRate: "46.9%" },
    { name: "Clientes Cerrados", value: 22, color: "bg-green-500", convRate: "32.4%" },
  ],
  velocity: { avgDays: 34, trend: -8 },
  sources: [
    { name: "Google Ads", leads: 312, pct: 35, cpl: 169 },
    { name: "Orgánico/SEO", leads: 223, pct: 25, cpl: 0 },
    { name: "Meta Ads", leads: 178, pct: 20, cpl: 384 },
    { name: "LinkedIn", leads: 89, pct: 10, cpl: 810 },
    { name: "Referidos", leads: 88, pct: 10, cpl: 0 },
  ],
  insight: "Tasa de conversión Lead→Cliente: 2.47%. Google Ads aporta mayor volumen, pero Orgánico/SEO y Referidos tienen CAC $0 — representan 35% del pipeline. Velocidad del funnel mejoró 8% (34d vs 37d mes anterior). Meta de Q2: 30 clientes cerrados."
};

const seoData = {
  kpis: {
    organicTraffic: 18200, trafficGrowth: 14.5,
    domainAuthority: 42, daGrowth: 3,
    keywordsTop10: 128, keywordsGrowth: 22,
    backlinks: 890, backlinksNew: 45,
  },
  topKeywords: [
    { keyword: "software gestión empresarial", position: 3, volume: 2400, change: 2, difficulty: 72, cpc: 2.80, intent: "Transaccional", impressions: 8400, clicks: 580, ctr: 6.9, landingPage: "/producto/bizos-ai", featured: false },
    { keyword: "ERP inteligente México", position: 5, volume: 1800, change: -1, difficulty: 65, cpc: 3.10, intent: "Comercial", impressions: 5200, clicks: 310, ctr: 5.96, landingPage: "/producto/bizos-ai", featured: false },
    { keyword: "automatización contable IA", position: 1, volume: 960, change: 3, difficulty: 48, cpc: 4.50, intent: "Transaccional", impressions: 3800, clicks: 420, ctr: 11.05, landingPage: "/blog/ai-en-finanzas", featured: true },
    { keyword: "dashboard CEO enterprise", position: 8, volume: 720, change: 5, difficulty: 58, cpc: 2.20, intent: "Informacional", impressions: 2100, clicks: 95, ctr: 4.52, landingPage: "/demo", featured: false },
    { keyword: "gestión de personal IA", position: 4, volume: 1200, change: 0, difficulty: 55, cpc: 2.90, intent: "Comercial", impressions: 4600, clicks: 340, ctr: 7.39, landingPage: "/producto/bizos-ai", featured: false },
  ],
  topPages: [
    { page: "/producto/bizos-ai", visits: 4200, convRate: 3.8 },
    { page: "/blog/ai-en-finanzas", visits: 2800, convRate: 1.2 },
    { page: "/demo", visits: 2100, convRate: 12.5 },
    { page: "/casos-de-exito", visits: 1600, convRate: 4.1 },
  ],
  insight: "Posición #1 en 'automatización contable IA' — keyword de alta intención. Domain Authority subió 3 puntos en Q2. El blog genera 34% del tráfico orgánico. Oportunidad: crear cluster de contenido alrededor de 'gestión empresarial IA' para dominar top 3."
};

const contentData = [
  { title: "Blog: ROI de la automatización contable", type: "Blog Post", status: "Publicado", date: "05 May 2026", views: 1240, engagement: 4.2, leads: 8, author: "Luis Méndez", platform: "Web Blog + LinkedIn" },
  { title: "Caso de éxito: Grupo Industrial XYZ", type: "Case Study", status: "Publicado", date: "01 May 2026", views: 890, engagement: 6.8, leads: 15, author: "Sofía Vega", platform: "Web Blog + LinkedIn + Email" },
  { title: "Video: Demo BizOS 2026 completa", type: "Video", status: "Publicado", date: "28 Abr 2026", views: 3400, engagement: 7.4, leads: 42, author: "Equipo MKT", platform: "YouTube + LinkedIn + Instagram" },
  { title: "Whitepaper: IA en gestión empresarial", type: "Whitepaper", status: "En revisión", date: "08 May 2026", views: 0, engagement: 0, leads: 0, author: "Omar Sánchez", platform: "Web Gated + Email Nurturing" },
  { title: "Infografía: Métricas financieras clave", type: "Infografía", status: "En diseño", date: "12 May 2026", views: 0, engagement: 0, leads: 0, author: "Equipo MKT", platform: "Instagram + LinkedIn + X" },
  { title: "Webinar: Tendencias fintech Q3 2026", type: "Webinar", status: "Programado", date: "20 May 2026", views: 0, engagement: 0, leads: 0, author: "Ana Torres", platform: "Zoom + YouTube Live + LinkedIn" },
];

const roiAttributionData = {
  totalInvestment: 280000,
  totalRevenue: 1840000,
  roas: 6.57,
  cac: 3182,
  ltv: 48000,
  ltvCacRatio: 15.1,
  channels: [
    { name: "Google Ads", investment: 85000, revenue: 680000, roas: 8.0, contribution: 37, color: "bg-blue-500" },
    { name: "Meta Ads", investment: 120000, revenue: 540000, roas: 4.5, contribution: 29, color: "bg-purple-500" },
    { name: "LinkedIn Ads", investment: 45000, revenue: 270000, roas: 6.0, contribution: 15, color: "bg-cyan-500" },
    { name: "SEO/Orgánico", investment: 15000, revenue: 230000, roas: 15.3, contribution: 12, color: "bg-green-500" },
    { name: "Email Marketing", investment: 8000, revenue: 72000, roas: 9.0, contribution: 4, color: "bg-yellow-500" },
    { name: "Referidos", investment: 7000, revenue: 48000, roas: 6.9, contribution: 3, color: "bg-pink-500" },
  ],
  insight: "ROAS global 6.57x — por encima de meta (5x). SEO/Orgánico es el canal más eficiente (15.3x ROAS) pero con volumen limitado. Google Ads aporta 37% del revenue. LTV/CAC ratio de 15.1x indica unit economics saludables. Recomendación: reasignar 15% del presupuesto de Meta a LinkedIn por mayor calidad de leads."
};

// ============================================
// INFRAESTRUCTURA WEB DATA
// ============================================
const webAssetsData = [
  {
    name: "Business OS — App Principal", type: "Web App", framework: "React 18 + Vite",
    status: "Producción", url: "app.example.com", ssl: true, cdn: "Cloudflare",
    version: "2.4.1", lastDeploy: "05 May 2026, 14:32", deployedBy: "CI/CD Pipeline",
    size: "4.2 MB", loadTime: 1.2, lighthouse: { performance: 94, accessibility: 98, seo: 100, bestPractices: 95 },
    tech: ["React 18", "Tailwind CSS", "Vite 5", "Lucide Icons"],
    uptime30d: 99.98, requests24h: 12400, errors24h: 3, bandwidth: "2.1 GB/día",
    insight: "Performance score 94 — optimizar lazy loading de módulos de Contabilidad para alcanzar 97+. Load time 1.2s está en top 10% de enterprise apps."
  },
  {
    name: "Landing Page — BizOS.mx", type: "Website", framework: "Next.js 14",
    status: "Producción", url: "example.com", ssl: true, cdn: "Vercel Edge",
    version: "3.1.0", lastDeploy: "03 May 2026, 09:15", deployedBy: "CI/CD Pipeline",
    size: "1.8 MB", loadTime: 0.8, lighthouse: { performance: 98, accessibility: 100, seo: 100, bestPractices: 100 },
    tech: ["Next.js 14", "Tailwind CSS", "Framer Motion", "MDX"],
    uptime30d: 100, requests24h: 34200, errors24h: 0, bandwidth: "4.8 GB/día",
    insight: "Lighthouse perfecto en 3/4 categorías. Alto tráfico (34.2k req/día) correlaciona con campañas Q2 activas. Zero errores en últimas 48h."
  },
  {
    name: "API Gateway — BizOS Core", type: "API REST", framework: "Node.js + Express",
    status: "Producción", url: "api.example.com", ssl: true, cdn: "AWS CloudFront",
    version: "5.8.2", lastDeploy: "04 May 2026, 22:00", deployedBy: "CI/CD Pipeline",
    size: "N/A", loadTime: 0.045, lighthouse: { performance: null, accessibility: null, seo: null, bestPractices: null },
    tech: ["Node.js 20", "Express", "PostgreSQL", "Redis", "JWT"],
    uptime30d: 99.99, requests24h: 89000, errors24h: 12, bandwidth: "8.4 GB/día",
    insight: "Latencia promedio 45ms — excelente. 12 errores (0.013%) son timeouts de queries complejas en módulo de Proyecciones. Optimización de índices recomendada."
  },
  {
    name: "Blog & Content Hub", type: "CMS", framework: "WordPress + Headless",
    status: "Producción", url: "blog.example.com", ssl: true, cdn: "Cloudflare",
    version: "6.5", lastDeploy: "01 May 2026, 10:00", deployedBy: "Manual",
    size: "12.4 MB", loadTime: 2.1, lighthouse: { performance: 72, accessibility: 88, seo: 95, bestPractices: 82 },
    tech: ["WordPress 6.5", "PHP 8.2", "MySQL", "WP REST API"],
    uptime30d: 99.90, requests24h: 8600, errors24h: 5, bandwidth: "3.2 GB/día",
    insight: "Performance 72 — por debajo del estándar (meta: 90+). Migración a headless CMS planificada para Q3. Plugins pesados causan 800ms extra de load time."
  },
  {
    name: "Dashboard Analytics (Interno)", type: "Web App", framework: "React + D3.js",
    status: "Staging", url: "analytics.example.com", ssl: true, cdn: "N/A",
    version: "0.9.0-beta", lastDeploy: "06 May 2026, 08:00", deployedBy: "Dev Team",
    size: "6.1 MB", loadTime: 1.8, lighthouse: { performance: 81, accessibility: 92, seo: 85, bestPractices: 90 },
    tech: ["React 18", "D3.js", "TanStack Query", "Zustand"],
    uptime30d: 98.50, requests24h: 450, errors24h: 8, bandwidth: "0.3 GB/día",
    insight: "En fase beta. 8 errores en 24h — mayoría son edge cases en visualizaciones D3. Lanzamiento a producción proyectado: 20 Mayo 2026."
  },
];

const serversData = [
  {
    name: "PROD-APP-01", provider: "AWS", region: "us-east-1 (Virginia)",
    type: "EC2 c6g.xlarge", os: "Ubuntu 22.04 LTS",
    status: "Healthy", cpu: 34, memory: 62, disk: 45, network: "1.2 Gbps",
    uptime: "142 días", cost: 285, costTrend: -5,
    services: ["Business OS", "API Gateway", "Redis Cache"],
    lastIncident: "Ninguno en 90 días", backupStatus: "Último: Hoy 04:00 AM",
    alerts: [],
    insight: "Carga estable. CPU pico de 67% durante cierre contable mensual — dentro de rangos aceptables. Considerar auto-scaling para picos de Q4."
  },
  {
    name: "PROD-DB-01", provider: "AWS RDS", region: "us-east-1 (Virginia)",
    type: "RDS db.r6g.large", os: "PostgreSQL 15.4",
    status: "Healthy", cpu: 28, memory: 71, disk: 58, network: "800 Mbps",
    uptime: "142 días", cost: 420, costTrend: 3,
    services: ["PostgreSQL Principal", "Read Replicas x2"],
    lastIncident: "Slow queries — 12 Abr 2026", backupStatus: "Snapshot diario + PITR 7d",
    alerts: [{ type: "warning", text: "Disco al 58% — proyección 80% en 4 meses" }],
    insight: "Read replicas manejan 60% de queries. Alerta de disco: planificar archivado de logs históricos antes de agosto. Costo $420/mes con reserva anual."
  },
  {
    name: "PROD-CDN-01", provider: "Cloudflare", region: "Global (280+ PoPs)",
    type: "Enterprise Plan", os: "Edge Network",
    status: "Healthy", cpu: null, memory: null, disk: null, network: "45 TB/mes",
    uptime: "365 días", cost: 200, costTrend: 0,
    services: ["CDN", "WAF", "DDoS Protection", "SSL/TLS"],
    lastIncident: "Ninguno", backupStatus: "N/A — Edge",
    alerts: [],
    insight: "Cache hit ratio 94.2% — excelente. WAF bloqueó 2,340 ataques este mes. Zero downtime en 12 meses consecutivos."
  },
  {
    name: "STAGING-01", provider: "AWS", region: "us-east-1 (Virginia)",
    type: "EC2 t3.medium", os: "Ubuntu 22.04 LTS",
    status: "Warning", cpu: 72, memory: 85, disk: 67, network: "500 Mbps",
    uptime: "45 días", cost: 85, costTrend: 12,
    services: ["Staging Apps", "QA Environment", "Analytics Beta"],
    lastIncident: "OOM — 02 May 2026", backupStatus: "Semanal",
    alerts: [{ type: "warning", text: "Memoria al 85% — OOM risk" }, { type: "info", text: "Upgrade a t3.large recomendado" }],
    insight: "Servidor de staging sobrecargado por Analytics Beta. Memoria 85% con riesgo de OOM. Upgrade a t3.large ($45/mes adicional) resolvería el problema."
  },
];

const deploymentsData = [
  { id: "DEP-042", app: "Business OS", version: "2.4.1", env: "Producción", date: "05 May 2026, 14:32", duration: "3m 24s", status: "Exitoso", author: "CI/CD", commits: 8, tests: "142/142 passed", rollbackAvailable: true },
  { id: "DEP-041", app: "API Gateway", version: "5.8.2", env: "Producción", date: "04 May 2026, 22:00", duration: "2m 10s", status: "Exitoso", author: "CI/CD", commits: 5, tests: "89/89 passed", rollbackAvailable: true },
  { id: "DEP-040", app: "Landing Page", version: "3.1.0", env: "Producción", date: "03 May 2026, 09:15", duration: "1m 45s", status: "Exitoso", author: "CI/CD", commits: 12, tests: "56/56 passed", rollbackAvailable: true },
  { id: "DEP-039", app: "Analytics Beta", version: "0.9.0", env: "Staging", date: "06 May 2026, 08:00", duration: "4m 02s", status: "Exitoso", author: "Dev Team", commits: 22, tests: "38/41 passed", rollbackAvailable: true },
  { id: "DEP-038", app: "Blog CMS", version: "6.5-patch2", env: "Producción", date: "01 May 2026, 10:00", duration: "8m 15s", status: "Exitoso", author: "Manual", commits: 3, tests: "N/A", rollbackAvailable: false },
  { id: "DEP-037", app: "Business OS", version: "2.4.0", env: "Producción", date: "28 Abr 2026, 16:45", duration: "3m 18s", status: "Rollback", author: "CI/CD", commits: 14, tests: "140/142 failed", rollbackAvailable: false },
];

const securityData = {
  score: 92,
  sslCerts: [
    { domain: "*.example.com", issuer: "Let's Encrypt", expires: "15 Jul 2026", daysLeft: 70, status: "Válido", autoRenew: true },
    { domain: "api.example.com", issuer: "DigiCert EV", expires: "20 Nov 2026", daysLeft: 198, status: "Válido", autoRenew: true },
  ],
  firewallRules: 48, blockedAttacks30d: 2340, vulnerabilities: { critical: 0, high: 0, medium: 2, low: 5 },
  lastPenTest: "15 Mar 2026", nextPenTest: "15 Jun 2026",
  compliance: [
    { name: "SOC 2 Type II", status: "En proceso", progress: 68 },
    { name: "ISO 27001", status: "Planificado", progress: 15 },
    { name: "GDPR/LFPDPPP", status: "Cumplido", progress: 100 },
  ],
  recentThreats: [
    { date: "05 May 2026", type: "DDoS Attempt", origin: "Eastern Europe", blocked: true, severity: "Alta" },
    { date: "03 May 2026", type: "SQL Injection", origin: "Asia", blocked: true, severity: "Crítica" },
    { date: "01 May 2026", type: "Brute Force SSH", origin: "South America", blocked: true, severity: "Media" },
  ],
  insight: "Score de seguridad 92/100. Zero vulnerabilidades críticas o altas. WAF Cloudflare bloqueó 2,340 intentos en 30 días. SOC 2 al 68% — meta de certificación para Q4 2026. Acción requerida: parchear 2 vulnerabilidades medias en dependencias de Node.js."
};

const monitoringData = {
  uptime: { global: 99.97, app: 99.98, api: 99.99, blog: 99.90 },
  responseTime: { p50: 120, p95: 340, p99: 890 },
  errorRate: 0.013,
  incidents: [
    { date: "02 May 2026", title: "OOM en Staging-01", severity: "P3", duration: "12 min", resolved: true, rootCause: "Analytics Beta consumiendo 4GB RAM", action: "Restart + memory limit" },
    { date: "12 Abr 2026", title: "Slow queries en PROD-DB-01", severity: "P2", duration: "28 min", resolved: true, rootCause: "Missing index en tabla proyecciones", action: "Índice creado — latencia -65%" },
    { date: "28 Mar 2026", title: "Spike de latencia API", severity: "P2", duration: "15 min", resolved: true, rootCause: "Cache Redis cold start post-deploy", action: "Warm-up script agregado al pipeline" },
  ],
  insight: "Uptime global 99.97% — target 99.95% superado. P95 latency 340ms dentro de SLA (500ms). Solo 3 incidentes en 60 días, todos P2-P3. MTTR promedio: 18.3 min. Recomendación: implementar alertas predictivas basadas en anomaly detection."
};

const iaModificationsData = [
  { id: "IA-018", title: "Auto-optimización de queries SQL", module: "Contabilidad — Proyecciones", status: "Implementado", date: "04 May 2026", impact: "Latencia -65%", type: "Performance", confidence: 97, description: "Asistente IA detectó 3 queries sin índice en tabla de proyecciones. Generó y aplicó índices automáticamente tras aprobación.", beforeAfter: { before: "980ms avg", after: "340ms avg" } },
  { id: "IA-017", title: "Compresión inteligente de imágenes", module: "Landing Page — Assets", status: "Implementado", date: "02 May 2026", impact: "Load time -22%", type: "Performance", confidence: 94, description: "Conversión automática de 48 imágenes PNG a WebP/AVIF con quality scoring por IA. Reducción de 2.1MB en page weight.", beforeAfter: { before: "1.03s LCP", after: "0.80s LCP" } },
  { id: "IA-016", title: "Detección de componentes no utilizados", module: "Business OS — Bundle", status: "Pendiente aprobación", date: "06 May 2026", impact: "Bundle size -18%", type: "Cleanup", confidence: 89, description: "Tree-shaking analysis detectó 12 componentes y 3 librerías importadas pero nunca renderizadas. Remoción segura confirmada por static analysis.", beforeAfter: { before: "4.2 MB", after: "3.4 MB (est.)" } },
  { id: "IA-015", title: "Cache strategy optimization", module: "API Gateway — Redis", status: "Implementado", date: "30 Abr 2026", impact: "Cache hit +12%", type: "Performance", confidence: 92, description: "Análisis de access patterns reveló 8 endpoints con TTL subóptimo. Ajuste dinámico de TTL basado en frecuencia de acceso.", beforeAfter: { before: "82% hit rate", after: "94.2% hit rate" } },
  { id: "IA-014", title: "Accessibility auto-fix", module: "Business OS — UI", status: "Implementado", date: "28 Abr 2026", impact: "A11y score +6pts", type: "Accessibility", confidence: 96, description: "Corrección automática de 23 issues: alt text faltante, contrast ratios, aria-labels, y focus management en modales.", beforeAfter: { before: "92/100", after: "98/100" } },
];

export {
  basicSearches,
  mockNotifications,
  initialTalentData,
  initialAttendanceData,
  initialPreferencesData,
  initialRequestsData,
  initialTrainingData,
  campaignsData,
  socialData,
  emailData,
  leadFunnelData,
  seoData,
  contentData,
  roiAttributionData,
  webAssetsData,
  serversData,
  deploymentsData,
  securityData,
  monitoringData,
  iaModificationsData,
};
