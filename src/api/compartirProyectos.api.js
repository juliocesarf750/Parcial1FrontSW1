import axios from 'axios';

//const ruta = 'http://localhost:3000';
const ruta = 'https://parcial1backsw1.onrender.com';

// Obtener el token almacenado
const token = localStorage.getItem('token');
const config = {
  headers: {
    Authorization:token,
  },
};


export const obtenerMisProyectosCompartidos = async(usuario_id)=>
    await axios.get(`${ruta}/projects_shared_by_me/${usuario_id}`,config);

export const obtenerProyectosCompartidos = async(usuario_id)=>
    await axios.get(`${ruta}/compartir_proyectos/${usuario_id}`,config);

export const obternerUsuariosDelProyecto= async(id_proyecto)=>
    await axios.get(`${ruta}/proyectos/${id_proyecto}/usuarios`,config);

export const crearProyectoCompartido = async(datos)=>
    await axios.post(`${ruta}/compartir_proyectos`,datos,config);

export const crearProyectoCompartidoUsuarioId = async(datos)=>
    await axios.post(`${ruta}/compartir_proyectosbyUsuario`,datos,config);




export const obtenerPermisosDelUsuario = async(id_proyecto,id_usuario)=>
    await axios.get(`${ruta}/proyecto/${id_proyecto}/usuario/${id_usuario}/permiso`,config);

export const eliminarUsuarioDelProyecto = async(id_usuario,id_proyecto)=>
    await axios.delete(`${ruta}/compartir_proyectos/${id_usuario}/${id_proyecto}`,config);

export const actualizarUsuarioDelProyecto = async(id_usuario,id_proyecto,datos)=>
    await axios.put(`${ruta}/compartir_proyectos/${id_usuario}/${id_proyecto}`,datos,config);