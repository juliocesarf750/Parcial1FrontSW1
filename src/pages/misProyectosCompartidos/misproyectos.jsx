import { useContext, useEffect, useState } from "react"
import Swal from 'sweetalert2'
import { crearProyecto, eliminarProyecto, obtenerProyecto, obtenerProyectos } from "../../api/proyectos.api";
import './misproyectos.css';
import { FaEdit } from "react-icons/fa";
import { RiDeleteBin5Line } from "react-icons/ri";
import { IoMdShare } from "react-icons/io";
import { CgArrowsExpandRight } from "react-icons/cg";

import { GoArrowRight } from "react-icons/go";
import { json, useNavigate, useParams } from "react-router-dom";
import { obternerNodos } from "../../api/nodo.api";
import { obtenerLinks } from "../../api/links.api";
import { obtenerMisProyectosCompartidos, obtenerPermisosDelUsuario } from "../../api/compartirProyectos.api";
import { DiagramaContex } from "../../context/diagrama.context";
import SimpleBackdrop from "../../components/backdrop";


export const MisProyectosCompartidos = () => {

  const params = useParams();

  const navigate = useNavigate();
  const {verificar}= useContext(DiagramaContex);

  
  const [misproyectoscompartido, setmisproyectoscompartido] = useState([]);
  const [cargando,setcargando]=useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const proyectobuscador = misproyectoscompartido.filter(
    (item) => {
      return (
        item.proyecto_nombre.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.proyecto_id.toString().toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
  )
  
  const id_usuario = localStorage.getItem('id');

  useEffect(() => {
    
    misproyectoscompartidos();

  }, []);





  const informacionProyecto = async (id_proyecto) => {
    navigate(`/misproyectosCompartidos/administracion/${id_proyecto}`);
  };
  
  


  const iralproyecto = async (id_proyecto) => {
    setcargando(true);
    const nodos = await obternerNodos(id_proyecto);
    const links = await obtenerLinks(id_proyecto);
    // No necesitas JSON.parse() si ya son objetos
    console.log(nodos.data);
    console.log(links.data);

    // Guarda los objetos en el localStorage convirtiéndolos en JSON strings
    localStorage.setItem('nodos', JSON.stringify(nodos.data));
    localStorage.setItem('links', JSON.stringify(links.data));

   
    await verificar(id_proyecto,id_usuario);
    setcargando(false);
    navigate(`board/${id_proyecto}`);

  }

  const eliminarproyecto = async (id_proyecto) => {



    Swal.fire({
      title: "Eliminar!!!",
      text: "Estas seguro de eliminar tu proyecto ?",
      icon: "warning",
      showCancelButton: true,
      cancelButtonColor: "#d33",
      confirmButtonText: "eliminar",
      cancelButtonText: 'cancelar',
      confirmButtonColor: '#ffb923',
      backdrop: '#00000064'
    }).then(async (result) => {
      if (result.isConfirmed) {
        const Toast = Swal.mixin({
          toast: true,
          position: "top-end",
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          didOpen: (toast) => {
            toast.onmouseenter = Swal.stopTimer;
            toast.onmouseleave = Swal.resumeTimer;
          }
        });
        Toast.fire({
          icon: "success",
          title: "Eliminacion del proyecto",
          text: 'el proyecto a sido eliminado correctamente',
          width: '30%'
        });
        await eliminarProyecto(id_proyecto);
        setmisproyectoscompartido(misproyectoscompartido.filter((P) => P.proyecto_id!= id_proyecto));
      }
    });





  }

  const misproyectoscompartidos = async () => {
    setcargando(true);
    const response = await obtenerMisProyectosCompartidos(id_usuario);
    console.log(response.data);
    setmisproyectoscompartido(response.data);
    setcargando(false);
  }



  return (
    <div className="pagina_proyectos_porMi">

      <SimpleBackdrop estado={cargando}/>
      <div className="pagina_proyectos_contenedor_porMi">
      <div className="pagina_proyectos_contenedor_titulo_porMi">
             <h1>Mis proyectos compartidos</h1>
          </div>
        <div className="cabezara_proyectos_buscador_agregar_porMi">
          <div className="pagina_proyectos_buscador_porMi">
                <input
                 type="text"
                 placeholder="buscar proyecto"
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
               />
          </div>
        </div>
        <div className="contenedor_cards_porMi">
        {proyectobuscador.length!=0? 
          proyectobuscador.map((proyecto) => (
            <div className="cards_porMi" key={proyecto.proyecto_id}>
              <div key={proyecto.id} className="cards_descripcion_porMi">
                <h1>{proyecto.proyecto_nombre}</h1>
                <p>{proyecto.proyecto_descripcion
                }</p>
              

               <div className="cards_buttons_porMi" key={proyecto.id}>
                  <button><IoMdShare size={30}/></button>
                  <button onClick={()=>informacionProyecto(proyecto.proyecto_id)}><CgArrowsExpandRight size={30}/></button>
                  <button ><FaEdit size={30} color="#454545" /></button>
                  <button onClick={() => eliminarproyecto(proyecto.proyecto_id)}><RiDeleteBin5Line size={30} color="#454545" /></button>
                  <button onClick={() => iralproyecto(proyecto.proyecto_id)}><GoArrowRight size={30} color="#454545" /></button>
                 
                </div> 
              
              
              </div>
             
            </div>

          ))
          :<h1 style={{fontSize:'20px'}}>No tiene Proyectos Compartidos</h1>}


        </div>
      </div>
    </div>
  )
}