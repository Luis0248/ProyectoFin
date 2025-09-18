import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
  estudianteId: Number,  // referencia al ID en Oracle
  nombre: String,
  email: String,
  carrera: String,
  location: {
    type: { type: String, enum: ["Point"], default: "Point" },
    coordinates: { type: [Number], index: "2dsphere" } // [lng, lat]
  },
  meta: Object
}, { timestamps: true });

export default mongoose.model("StudentDoc", studentSchema);