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

export const generarProyectoSprintBoot = async(datos) =>
    await axios.post(`${ruta}/create-project`,datos,config);