// IMAGEN DE CADA TIPO DE HABITACION
// Se usa en la lista (Habitaciones.jsx) y en DetallesHabitacion.jsx

import habitacion1 from '../../assets/images/habitacion-1.jpg'
import habitacion2 from '../../assets/images/habitacion-2.jpg'
import habitacion3 from '../../assets/images/habitacion-3.jpg'
import habitacion4 from '../../assets/images/habitacion-4.jpg'
import habitacion5 from '../../assets/images/habitacion-5.jpg'
import habitacion6 from '../../assets/images/habitacion-6.jpg'
import habitacionGenerica from '../../assets/images/habitacion.jpg'

const imagenesPorTipo = {
  'Sencilla Deluxe': habitacion1,
  'Doble Deluxe': habitacion2,
  'Junior Suite': habitacion3,
  'Suite Ejecutiva': habitacion4,
  Familiar: habitacion5,
  'Suite Presidencial': habitacion6,
}

// Devuelve la imagen del tipo; si el tipo no esta en la lista, una imagen generica
export const obtenerImagenHabitacion = (nombreTipo) =>
  imagenesPorTipo[nombreTipo] || habitacionGenerica
