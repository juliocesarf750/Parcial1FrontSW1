import axios from 'axios';


//const ruta = 'http://localhost:3000';
//const ruta = 'https://diagramadordeclasesback-1.onrender.com';
const ruta = 'https://parcial1backsw1.onrender.com';
export const login = async(datos)=>
    await axios.post(`${ruta}/api/login`,datos);

export const registrar = async(datos)=>
    await axios.post(`${ruta}/api/register`,datos);