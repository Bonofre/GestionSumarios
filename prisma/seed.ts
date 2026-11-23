import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const hashedPassword = await bcrypt.hash('demo1234', 12)
  console.log('🌱 Iniciando seed Hospital Arica...')

  // Limpiar datos existentes
  await prisma.caseMember.deleteMany()
  await prisma.timelineEvent.deleteMany()
  await prisma.document.deleteMany()
  await prisma.case.deleteMany()
  await prisma.user.deleteMany()

  // ─── DIRECTORES ───────────────────────────────────────────────────────────
  const directores = await Promise.all([
    prisma.user.create({ data: {
      name: 'Dr. Rodrigo Tapia Villarroel',
      email: 'r.tapia@ejemplo.cl',
      role: 'direccion',
      department: 'Dirección',
      rut: '7.234.567-8',
      password: hashedPassword,
    }}),
    prisma.user.create({ data: {
      name: 'Dra. Claudia Herrera Soto',
      email: 'c.herrera@ejemplo.cl',
      role: 'direccion',
      department: 'Subdirección Médica',
      rut: '9.345.678-9',
      password: hashedPassword,
    }}),
    prisma.user.create({ data: {
      name: 'Sr. Marcelo Fuentes Araya',
      email: 'm.fuentes@ejemplo.cl',
      role: 'direccion',
      department: 'Subdirección Administrativa',
      rut: '11.456.789-0',
      password: hashedPassword,
    }}),
  ])

  // ─── UNIDAD JURÍDICA ──────────────────────────────────────────────────────
  const juridica = await Promise.all([
    prisma.user.create({ data: {
      name: 'Abg. Patricia Morales Díaz',
      email: 'p.morales@ejemplo.cl',
      role: 'juridica',
      department: 'Unidad Jurídica',
      rut: '13.567.890-1',
      password: hashedPassword,
    }}),
    prisma.user.create({ data: {
      name: 'Abg. Cristián Vega Núñez',
      email: 'c.vega@ejemplo.cl',
      role: 'juridica',
      department: 'Unidad Jurídica',
      rut: '14.678.901-2',
      password: hashedPassword,
    }}),
    prisma.user.create({ data: {
      name: 'Abg. Valentina Rojas Castro',
      email: 'v.rojas@ejemplo.cl',
      role: 'juridica',
      department: 'Unidad Jurídica',
      rut: '15.789.012-3',
      password: hashedPassword,
    }}),
    prisma.user.create({ data: {
      name: 'Abg. Ignacio Pizarro Leal',
      email: 'i.pizarro@ejemplo.cl',
      role: 'juridica',
      department: 'Unidad Jurídica',
      rut: '16.890.123-4',
      password: hashedPassword,
    }}),
    prisma.user.create({ data: {
      name: 'Abg. Francisca Mendoza Ríos',
      email: 'f.mendoza@ejemplo.cl',
      role: 'juridica',
      department: 'Unidad Jurídica',
      rut: '17.901.234-5',
      password: hashedPassword,
    }}),
  ])

  // ─── ADMINISTRATIVOS DE DIRECCIÓN ─────────────────────────────────────────
  const administrativos = await Promise.all([
    prisma.user.create({ data: {
      name: 'María González Soto',
      email: 'm.gonzalez@ejemplo.cl',
      role: 'administrativo',
      department: 'Dirección',
      rut: '12.345.678-9',
      password: hashedPassword,
    }}),
    prisma.user.create({ data: {
      name: 'Jorge Castillo Peña',
      email: 'j.castillo@ejemplo.cl',
      role: 'administrativo',
      department: 'Dirección',
      rut: '12.012.345-6',
      password: hashedPassword,
    }}),
  ])

  // ─── MÉDICOS (estamento: medico) ──────────────────────────────────────────
  const medicos = await Promise.all([
    prisma.user.create({ data: { name: 'Dr. Alejandro Bravo Muñoz',      email: 'a.bravo@ejemplo.cl',      role: 'funcionario', department: 'Medicina Interna',       rut: '8.111.001-1', password: hashedPassword, estamento: 'medico' }}),
    prisma.user.create({ data: { name: 'Dra. Lorena Silva Contreras',     email: 'l.silva@ejemplo.cl',      role: 'funcionario', department: 'Pediatría',               rut: '8.111.002-2', password: hashedPassword, estamento: 'medico' }}),
    prisma.user.create({ data: { name: 'Dr. Patricio Cárdenas Flores',    email: 'p.cardenas@ejemplo.cl',   role: 'funcionario', department: 'Cirugía',                 rut: '8.111.003-3', password: hashedPassword, estamento: 'medico' }}),
    prisma.user.create({ data: { name: 'Dra. Andrea Núñez Espinoza',      email: 'a.nunez@ejemplo.cl',      role: 'funcionario', department: 'Ginecología',             rut: '8.111.004-4', password: hashedPassword, estamento: 'medico' }}),
    prisma.user.create({ data: { name: 'Dr. Fernando Lara Sepúlveda',     email: 'f.lara@ejemplo.cl',       role: 'funcionario', department: 'Traumatología',           rut: '8.111.005-5', password: hashedPassword, estamento: 'medico' }}),
    prisma.user.create({ data: { name: 'Dra. Carolina Ibáñez Mora',       email: 'c.ibanez@ejemplo.cl',     role: 'funcionario', department: 'Urgencias',               rut: '8.111.006-6', password: hashedPassword, estamento: 'medico' }}),
    prisma.user.create({ data: { name: 'Dr. Sebastián Quiroga Aldea',     email: 's.quiroga@ejemplo.cl',    role: 'funcionario', department: 'Anestesiología',          rut: '8.111.007-7', password: hashedPassword, estamento: 'medico' }}),
    prisma.user.create({ data: { name: 'Dra. Pamela Troncoso Valdivia',   email: 'p.troncoso@ejemplo.cl',   role: 'funcionario', department: 'Dermatología',            rut: '8.111.008-8', password: hashedPassword, estamento: 'medico' }}),
    prisma.user.create({ data: { name: 'Dr. Ricardo Aguilar Peñaloza',    email: 'r.aguilar@ejemplo.cl',    role: 'funcionario', department: 'Psiquiatría',             rut: '8.111.009-9', password: hashedPassword, estamento: 'medico' }}),
    prisma.user.create({ data: { name: 'Dra. Isabel Fuenzalida Ramos',    email: 'i.fuenzalida@ejemplo.cl', role: 'funcionario', department: 'Oftalmología',            rut: '8.111.010-0', password: hashedPassword, estamento: 'medico' }}),
  ])

  // ─── PROFESIONALES ────────────────────────────────────────────────────────
  const profesionales = await Promise.all([
    prisma.user.create({ data: { name: 'EU. Marcela Vargas Pinto',        email: 'm.vargas@ejemplo.cl',     role: 'funcionario', department: 'Enfermería UCI',          rut: '8.222.001-1', password: hashedPassword, estamento: 'profesional' }}),
    prisma.user.create({ data: { name: 'EU. Cristóbal Mena Aranda',       email: 'c.mena@ejemplo.cl',       role: 'funcionario', department: 'Enfermería Médico-Qx',    rut: '8.222.002-2', password: hashedPassword, estamento: 'profesional' }}),
    prisma.user.create({ data: { name: 'Klgo. Daniela Ossa Hidalgo',      email: 'd.ossa@ejemplo.cl',       role: 'funcionario', department: 'Kinesiología',            rut: '8.222.003-3', password: hashedPassword, estamento: 'profesional' }}),
    prisma.user.create({ data: { name: 'Klgo. Tomás Salinas Vera',        email: 't.salinas@ejemplo.cl',    role: 'funcionario', department: 'Kinesiología',            rut: '8.222.004-4', password: hashedPassword, estamento: 'profesional' }}),
    prisma.user.create({ data: { name: 'Nutr. Paula Céspedes Molina',     email: 'p.cespedes@ejemplo.cl',   role: 'funcionario', department: 'Nutrición y Dietética',   rut: '8.222.005-5', password: hashedPassword, estamento: 'profesional' }}),
    prisma.user.create({ data: { name: 'TM. Gonzalo Reyes Poblete',       email: 'g.reyes@ejemplo.cl',      role: 'funcionario', department: 'Laboratorio Clínico',     rut: '8.222.006-6', password: hashedPassword, estamento: 'profesional' }}),
    prisma.user.create({ data: { name: 'TM. Javiera Cáceres Ulloa',       email: 'j.caceres@ejemplo.cl',    role: 'funcionario', department: 'Banco de Sangre',         rut: '8.222.007-7', password: hashedPassword, estamento: 'profesional' }}),
    prisma.user.create({ data: { name: 'AS. Beatriz Hermosilla Tapia',    email: 'b.hermosilla@ejemplo.cl', role: 'funcionario', department: 'Servicio Social',         rut: '8.222.008-8', password: hashedPassword, estamento: 'profesional' }}),
    prisma.user.create({ data: { name: 'Psic. Rodrigo Ahumada Castro',    email: 'r.ahumada@ejemplo.cl',    role: 'funcionario', department: 'Salud Mental',            rut: '8.222.009-9', password: hashedPassword, estamento: 'profesional' }}),
    prisma.user.create({ data: { name: 'Farm. Soledad Briones Leiva',     email: 's.briones@ejemplo.cl',    role: 'funcionario', department: 'Farmacia',                rut: '8.222.010-0', password: hashedPassword, estamento: 'profesional' }}),
  ])

  // ─── TÉCNICO PARAMÉDICO ───────────────────────────────────────────────────
  const tecnicoParamedicos = await Promise.all([
    prisma.user.create({ data: { name: 'TENS. Rosa Campos Vergara',       email: 'r.campos@ejemplo.cl',     role: 'funcionario', department: 'Urgencias',               rut: '8.333.001-1', password: hashedPassword, estamento: 'tecnico_paramedico' }}),
    prisma.user.create({ data: { name: 'TENS. Luis Moreno Alarcón',       email: 'l.moreno@ejemplo.cl',     role: 'funcionario', department: 'Pabellón Quirúrgico',     rut: '8.333.002-2', password: hashedPassword, estamento: 'tecnico_paramedico' }}),
    prisma.user.create({ data: { name: 'TENS. Ana Gutiérrez Baeza',       email: 'a.gutierrez@ejemplo.cl',  role: 'funcionario', department: 'UCI',                     rut: '8.333.003-3', password: hashedPassword, estamento: 'tecnico_paramedico' }}),
    prisma.user.create({ data: { name: 'TENS. Héctor Olivares Ponce',     email: 'h.olivares@ejemplo.cl',   role: 'funcionario', department: 'Medicina Interna',        rut: '8.333.004-4', password: hashedPassword, estamento: 'tecnico_paramedico' }}),
    prisma.user.create({ data: { name: 'TENS. Carla Espinoza Neira',      email: 'c.espinoza@ejemplo.cl',   role: 'funcionario', department: 'Pediatría',               rut: '8.333.005-5', password: hashedPassword, estamento: 'tecnico_paramedico' }}),
    prisma.user.create({ data: { name: 'TENS. Diego Contreras Salas',     email: 'd.contreras@ejemplo.cl',  role: 'funcionario', department: 'Ginecología',             rut: '8.333.006-6', password: hashedPassword, estamento: 'tecnico_paramedico' }}),
    prisma.user.create({ data: { name: 'TENS. Mónica Arévalo Pizarro',    email: 'm.arevalo@ejemplo.cl',    role: 'funcionario', department: 'Traumatología',           rut: '8.333.007-7', password: hashedPassword, estamento: 'tecnico_paramedico' }}),
    prisma.user.create({ data: { name: 'TENS. Pablo Fuentes Jara',        email: 'p.fuentes@ejemplo.cl',    role: 'funcionario', department: 'Laboratorio Clínico',     rut: '8.333.008-8', password: hashedPassword, estamento: 'tecnico_paramedico' }}),
    prisma.user.create({ data: { name: 'TENS. Verónica Moya Sandoval',    email: 'v.moya@ejemplo.cl',       role: 'funcionario', department: 'Central de Esterilización',rut: '8.333.009-9', password: hashedPassword, estamento: 'tecnico_paramedico' }}),
    prisma.user.create({ data: { name: 'TENS. Sergio Gallardo Vidal',     email: 's.gallardo@ejemplo.cl',   role: 'funcionario', department: 'Diálisis',                rut: '8.333.010-0', password: hashedPassword, estamento: 'tecnico_paramedico' }}),
  ])

  // ─── ADMINISTRATIVOS ──────────────────────────────────────────────────────
  const adminsFuncionarios = await Promise.all([
    prisma.user.create({ data: { name: 'Sra. Gloria Tapia Sánchez',       email: 'g.tapia@ejemplo.cl',      role: 'funcionario', department: 'Admisión y Egreso',       rut: '8.444.001-1', password: hashedPassword, estamento: 'administrativo' }}),
    prisma.user.create({ data: { name: 'Sr. Eduardo Soto Medina',          email: 'e.soto@ejemplo.cl',       role: 'funcionario', department: 'Recursos Humanos',        rut: '8.444.002-2', password: hashedPassword, estamento: 'administrativo' }}),
    prisma.user.create({ data: { name: 'Sra. Claudia Riquelme Ortiz',     email: 'c.riquelme@ejemplo.cl',   role: 'funcionario', department: 'Finanzas',                rut: '8.444.003-3', password: hashedPassword, estamento: 'administrativo' }}),
    prisma.user.create({ data: { name: 'Sr. Andrés Muñoz Cisternas',      email: 'a.munoz@ejemplo.cl',      role: 'funcionario', department: 'Abastecimiento',          rut: '8.444.004-4', password: hashedPassword, estamento: 'administrativo' }}),
    prisma.user.create({ data: { name: 'Sra. Natalia Pereira Díaz',       email: 'n.pereira@ejemplo.cl',    role: 'funcionario', department: 'Secretaría Médica',       rut: '8.444.005-5', password: hashedPassword, estamento: 'administrativo' }}),
    prisma.user.create({ data: { name: 'Sr. Guillermo Lagos Cornejo',      email: 'g.lagos@ejemplo.cl',      role: 'funcionario', department: 'Informática',             rut: '8.444.006-6', password: hashedPassword, estamento: 'administrativo' }}),
    prisma.user.create({ data: { name: 'Sra. Alejandra Donoso Vera',      email: 'a.donoso@ejemplo.cl',     role: 'funcionario', department: 'Estadísticas',            rut: '8.444.007-7', password: hashedPassword, estamento: 'administrativo' }}),
    prisma.user.create({ data: { name: 'Sr. Francisco Araya Leiva',       email: 'f.araya@ejemplo.cl',      role: 'funcionario', department: 'Contabilidad',            rut: '8.444.008-8', password: hashedPassword, estamento: 'administrativo' }}),
    prisma.user.create({ data: { name: 'Sra. Marcela Rojas Ferrada',      email: 'm.rojas@ejemplo.cl',      role: 'funcionario', department: 'Capacitación',            rut: '8.444.009-9', password: hashedPassword, estamento: 'administrativo' }}),
    prisma.user.create({ data: { name: 'Sr. Iván Sepúlveda Alvarado',     email: 'i.sepulveda@ejemplo.cl',  role: 'funcionario', department: 'Remuneraciones',          rut: '8.444.010-0', password: hashedPassword, estamento: 'administrativo' }}),
  ])

  // ─── AUXILIARES ───────────────────────────────────────────────────────────
  const auxiliares = await Promise.all([
    prisma.user.create({ data: { name: 'Sr. Manuel Carvajal Pino',        email: 'm.carvajal@ejemplo.cl',   role: 'funcionario', department: 'Servicios Generales',     rut: '8.555.001-1', password: hashedPassword, estamento: 'auxiliar' }}),
    prisma.user.create({ data: { name: 'Sra. Teresa Álvarez Montoya',     email: 't.alvarez@ejemplo.cl',    role: 'funcionario', department: 'Aseo y Esterilización',   rut: '8.555.002-2', password: hashedPassword, estamento: 'auxiliar' }}),
    prisma.user.create({ data: { name: 'Sr. Roberto Ibarra Flores',       email: 'r.ibarra@ejemplo.cl',     role: 'funcionario', department: 'Portería',                rut: '8.555.003-3', password: hashedPassword, estamento: 'auxiliar' }}),
    prisma.user.create({ data: { name: 'Sra. Carmen Vásquez Molina',      email: 'c.vasquez@ejemplo.cl',    role: 'funcionario', department: 'Ropería',                 rut: '8.555.004-4', password: hashedPassword, estamento: 'auxiliar' }}),
    prisma.user.create({ data: { name: 'Sr. Raúl Espejo Carrasco',        email: 'r.espejo@ejemplo.cl',     role: 'funcionario', department: 'Mayordomía',              rut: '8.555.005-5', password: hashedPassword, estamento: 'auxiliar' }}),
    prisma.user.create({ data: { name: 'Sra. Edith Palma Retamal',        email: 'e.palma@ejemplo.cl',      role: 'funcionario', department: 'Alimentación',            rut: '8.555.006-6', password: hashedPassword, estamento: 'auxiliar' }}),
    prisma.user.create({ data: { name: 'Sr. Hugo Toro Urquiza',           email: 'h.toro@ejemplo.cl',       role: 'funcionario', department: 'Mantención',              rut: '8.555.007-7', password: hashedPassword, estamento: 'auxiliar' }}),
    prisma.user.create({ data: { name: 'Sra. Elsa Cornejo Bustamante',    email: 'e.cornejo@ejemplo.cl',    role: 'funcionario', department: 'Aseo y Esterilización',   rut: '8.555.008-8', password: hashedPassword, estamento: 'auxiliar' }}),
    prisma.user.create({ data: { name: 'Sr. Víctor Navarrete Muñoz',      email: 'v.navarrete@ejemplo.cl',  role: 'funcionario', department: 'Portería',                rut: '8.555.009-9', password: hashedPassword, estamento: 'auxiliar' }}),
    prisma.user.create({ data: { name: 'Sra. Josefa Orellana Cisterna',   email: 'j.orellana@ejemplo.cl',   role: 'funcionario', department: 'Servicios Generales',     rut: '8.555.010-0', password: hashedPassword, estamento: 'auxiliar' }}),
  ])

  console.log('✅ Usuarios creados:')
  console.log(`   - Directores: ${directores.length}`)
  console.log(`   - Unidad Jurídica: ${juridica.length}`)
  console.log(`   - Administrativos Dirección: ${administrativos.length}`)
  console.log(`   - Médicos: ${medicos.length}`)
  console.log(`   - Profesionales: ${profesionales.length}`)
  console.log(`   - Técnico Paramédico: ${tecnicoParamedicos.length}`)
  console.log(`   - Administrativos: ${adminsFuncionarios.length}`)
  console.log(`   - Auxiliares: ${auxiliares.length}`)
  console.log(`   TOTAL: ${directores.length + juridica.length + administrativos.length + medicos.length + profesionales.length + tecnicoParamedicos.length + adminsFuncionarios.length + auxiliares.length} usuarios`)
  console.log('🏥 Hospital Arica — seed completado.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
