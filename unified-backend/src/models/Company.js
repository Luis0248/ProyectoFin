export class Company {
  constructor({ empresaId, nombre, descripcion, calificacion, fechaCreacion, lat, lng }) {
    this.empresaId = Number(empresaId);
    this.nombre = nombre;
    this.descripcion = descripcion;
    this.calificacion = calificacion !== undefined && calificacion !== null ? Number(calificacion) : null;
    this.fechaCreacion = fechaCreacion ? new Date(fechaCreacion) : null;
    this.lat = lat ? Number(lat) : null;
    this.lng = lng ? Number(lng) : null;
  }
}
