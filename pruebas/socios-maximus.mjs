// Los cinco integrantes en Gym Maximus, para los scripts del lector RFID
// (socios-rfid, vencer-socios y lector-rfid). No hace nada por sí solo.
//
// Se buscan por id, porque el correo y el nombre pueden cambiar. El correo
// @gymtrack.demo solo se usa si ese id no existe en la base: así también
// funcionan en una base local, donde socios-rfid.mjs los crea con otro id.
// Aquí no van correos personales: el repositorio es público.
import { ObjectId } from 'mongodb';

const GYM_MAXIMUS = '6ae21d040cb72152fe3648ef';

export const SOCIOS = {
  chema:   { nombre: 'Chema',   id: '6ae2f474e892157b60c3d598', emailDemo: 'chema.maximus@gymtrack.demo' },
  valeria: { nombre: 'Valeria', id: '6ae2f475e892157b60c3d59c', emailDemo: 'valeria.maximus@gymtrack.demo' },
  yael:    { nombre: 'Yael',    id: '6ae2f477e892157b60c3d5a0', emailDemo: 'yael.maximus@gymtrack.demo' },
  eduardo: { nombre: 'Eduardo', id: '6ae2f478e892157b60c3d5a4', emailDemo: 'eduardo.maximus@gymtrack.demo' },
  edwin:   { nombre: 'Edwin',   id: '6ae2f479e892157b60c3d5a8', emailDemo: 'edwin.maximus@gymtrack.demo' },
};

// En la colección users. Devuelve la cuenta, o null si no existe. Si existe
// pero ya no es de un miembro de Gym Maximus, se detiene sin seguir.
export async function buscarSocio(users, socio) {
  const porId = await users.findOne({ _id: new ObjectId(socio.id) });
  const cuenta = porId ?? await users.findOne({ email: socio.emailDemo });
  if (!cuenta) return null;
  if (cuenta.role !== 'member' || (porId && cuenta.gymId !== GYM_MAXIMUS)) {
    throw new Error(`La cuenta de ${socio.nombre} ya no es de un miembro de Gym Maximus: no se cambió nada.`);
  }
  return cuenta;
}

// Lo mismo en la lista de miembros que devuelve la API, que ya es de un solo gimnasio.
export function buscarEnMiembros(miembros, socio) {
  return miembros.find(m => m.id === socio.id) ?? miembros.find(m => m.email === socio.emailDemo);
}
