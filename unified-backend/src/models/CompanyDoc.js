import mongoose from "mongoose";

const companySchema = new mongoose.Schema({
  empresaId: Number,  // referencia al ID en Oracle
  nombre: String,
  descripcion: String,
  calificacion: Number,
  location: {
    type: { type: String, enum: ["Point"], default: "Point" },
    coordinates: { type: [Number], index: "2dsphere" } // [lng, lat]
  },
  meta: Object
}, { timestamps: true });

export default mongoose.model("CompanyDoc", companySchema);
