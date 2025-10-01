import axios from "axios";

//const ruta = 'http://localhost:3000'; 
const ruta = 'https://parcial1backsw1.onrender.com';


export const obternerSubTemas = async(id) =>
    await axios.get(`${ruta}/tema/subtemas/${id}`);

export const obtenerTemasRaiz = async(id)=>
  await axios.get(`${ruta}/tema/temas-raices/${id}`);

export const obtenerTemasySubtemas = async(id)=>
    await axios.get(`${ruta}/tema/materia/${id}`);