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

export const obternerNodos = async(id) =>
    await axios.get(`${ruta}/api/proyectos/${id}/nodos`,config);

export const crearNodo = async(datos)=>
  await axios.post(`${ruta}/api/nodos`,datos,config);