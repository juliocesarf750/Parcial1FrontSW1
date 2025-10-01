import axios from "axios";


//const ruta = 'http://localhost:3000';
//const ruta = 'https://diagramadordeclasesback-1.onrender.com';
const ruta = 'https://parcial1backsw1.onrender.com';
// Obtener el token almacenado
const token = localStorage.getItem('token');
const config = {
  headers: {
    Authorization:token,
  },
};

export const obtenerProyectos = async(id) =>
    await axios.get(`${ruta}/api/usuarios/${id}/proyectos`,config);

export const obtenerProyecto = async(id_proyecto)=>
    await axios.get(`${ruta}/api/proyectos/${id_proyecto}`,config);

export const crearProyecto = async(datos)=>
    await axios.post(`${ruta}/api/proyectos`,datos,config);

export const eliminarProyecto = async(id)=>
    await axios.delete(`${ruta}/api/proyectos/${id}`,config);

export const actualizarProyecto = async (id,datos)=>
  await axios.put(`${ruta}/api/proyectos/${id}`,datos,config);

export const geminiIAfLUJO = async(datos)=>
  await axios.post(`https://hook.eu2.make.com/ptld8qr5hue3cq7rrs2shcyfmc85ywqp`,datos);