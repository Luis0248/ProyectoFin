// src/models/Student.js
export class Student {
  constructor({ estudianteId, nombre, email, carrera, fechaRegistro }) {
    this.estudianteId = Number(estudianteId);
    this.nombre = nombre;
    this.email = email;
    this.carrera = carrera;
    this.fechaRegistro = fechaRegistro ? new Date(fechaRegistro) : null;
  }
}
