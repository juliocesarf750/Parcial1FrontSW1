import { useContext, useEffect, useState } from "react"
import Swal from 'sweetalert2'
import { crearProyecto, eliminarProyecto, obtenerProyecto, obtenerProyectos } from "../../api/proyectos.api";
import './misproyectos.css';
import { FaEdit } from "react-icons/fa";
import { RiDeleteBin5Line } from "react-icons/ri";
import { GoArrowRight } from "react-icons/go";
import { json, useNavigate, useParams } from "react-router-dom";
import { obternerNodos } from "../../api/nodo.api";
import { obtenerLinks } from "../../api/links.api";
import { obtenerMisProyectosCompartidos, obtenerPermisosDelUsuario, obtenerProyectosCompartidos } from "../../api/compartirProyectos.api";
import { DiagramaContex } from "../../context/diagrama.context";
import SimpleBackdrop from "../../components/backdrop";

export const ProyectosCompartidos = () => {

  const params = useParams();

  const navigate = useNavigate();

  const {verificar}= useContext(DiagramaContex);


  const [proyectoscompartido, setproyectoscompartido] = useState([]);
  const [cargando,setcargando]=useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const proyectobuscador = proyectoscompartido.filter(
    (item) => {
      return (
        item.proyecto_nombre.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.proyecto_id.toString().toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
  )

  const id_usuario = localStorage.getItem('id');

  useEffect(() => {
   
    proyectoscompartidos();

  }, []);

  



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
        setproyectos(proyectos.filter((P) => P.id != id_proyecto));
      }
    });





  }

  const proyectoscompartidos = async () => {
    setcargando(true);
    try {
        const response = await obtenerProyectosCompartidos(id_usuario);

        // Filtramos los proyectos duplicados basados en 'proyecto_id'
        const proyectosUnicos = response.data.filter((proyecto, index, self) =>
            index === self.findIndex((p) => p.proyecto_id === proyecto.proyecto_id)
        );

        // Actualizamos el estado con los proyectos únicos
        setproyectoscompartido(proyectosUnicos);
        console.log(proyectosUnicos);
    } catch (error) {
        console.error('Error al obtener los proyectos compartidos:', error);
    }
    setcargando(false);
};




  return (
    <div className="pagina_proyectos_porMi">
   
      <SimpleBackdrop estado={cargando}/>

      <div className="pagina_proyectos_contenedor_compartidos">
      <div className="pagina_proyectos_contenedor_titulo_compartidos">
             <h1>Proyectos compartidos conmigo</h1>
          </div>
        <div className="cabezara_proyectos_buscador_agregar_compartidos">
          <div className="pagina_proyectos_buscador_compartidos">
          <input
                 
                 type="text"
                 placeholder="buscar proyecto"
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
               />
          </div>
        </div>
        <div className="contenedor_cards_compartidos">
        {proyectobuscador.length!=0? 
          proyectobuscador.map((proyecto) => (
            <div className="cards_compartidos" key={proyecto.proyecto_id}>
              <div className="cards_descripcion_compartidos">
                <h1>{proyecto.proyecto_nombre}</h1>
                <p>{proyecto.descripcion}</p>
             

                <div className="cards_buttons_compartidos" key={proyecto.id}>
                  <button ><FaEdit size={30} color="#454545" /></button>
                  <button onClick={() => eliminarproyecto(proyecto.proyecto_id)}><RiDeleteBin5Line size={30} color="#454545" /></button>
                  <button onClick={() => iralproyecto(proyecto.proyecto_id)} ><GoArrowRight size={30} color="#454545" /></button>
                </div>

              </div>
            </div>

          ))
          :<h1 style={{fontSize:'20px'}}>No tiene Proyectos que comparten contigo</h1>}
        </div>
      </div>
    </div>
  )
}