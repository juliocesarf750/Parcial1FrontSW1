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

export const obtenerLinks = async(id) =>
    await axios.get(`${ruta}/api/proyectos/${id}/enlaces`,config);

export const crearLinks = async(datos) =>
    await axios.get(`${ruta}/api/enlaces`,datos,config,);