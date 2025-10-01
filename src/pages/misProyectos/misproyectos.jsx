import { useContext, useEffect, useState } from "react"
import Swal from 'sweetalert2' 
import { crearProyecto, eliminarProyecto, obtenerProyecto, obtenerProyectos } from "../../api/proyectos.api";
import './misproyectos.css';
import { FaEdit } from "react-icons/fa";
import { RiDeleteBin5Line } from "react-icons/ri";
import { IoMdShare } from "react-icons/io";
import { GoArrowRight } from "react-icons/go";
import { json, useNavigate, useParams } from "react-router-dom";
import { obternerNodos } from "../../api/nodo.api";
import { obtenerLinks } from "../../api/links.api";
import { crearProyectoCompartido } from "../../api/compartirProyectos.api";
import { DiagramaContex } from "../../context/diagrama.context";
import SimpleBackdrop from "../../components/backdrop";


export const MisProyectos = () => {

    const params = useParams();    

    const navigate = useNavigate();

    const [proyectos,setproyectos]=useState([]);
    const [cargando,setcargando]=useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const proyectobuscador = proyectos.filter(
      (item) => {
        return (
          item.nombre.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.id.toString().toLowerCase().includes(searchTerm.toLowerCase())
        );
      }
    )

    const id_usuario = localStorage.getItem('id');

    const {verificar}= useContext(DiagramaContex);

    useEffect(()=> {
        obtenerproyectos();
        
        
    },[]);

    const obtenerproyectos = async() => {
         setcargando(true);
         const response = await obtenerProyectos(id_usuario);
         setcargando(false);
         console.log(response.data);
         setproyectos(response.data);
         
    }


    

    const compartirproyecto = async (id_proyecto) => {
      const { value: formValues } = await Swal.fire({
        title: "Compartir Proyecto",
        confirmButtonText: 'aceptar',
        html: `
          <input id="swal-input1" type="email" class="swal2-input" placeholder="Ingrese el email">
          <select style='margin-top:20px;' id="swal-select" class="swal2-input">
            <option value="false">Lectura</option>
            <option value="true">Escritura</option>
          </select>
        `,
        focusConfirm: false,
        preConfirm: () => {
          return [
            document.getElementById("swal-input1").value,
            document.getElementById("swal-select").value // Obtener el valor seleccionado
          ];
        }
      });
    
      if (formValues) {
        const email = formValues[0];
        const escritura = formValues[1] === "true"; // Convertir a booleano
    
        try {
          const response = await crearProyectoCompartido({ email, proyecto_id: id_proyecto, escritura });
          console.log(response.data);
          Swal.fire("Proyecto compartido exitosamente", "", "success");
        } catch (error) {
          // Manejo de errores
          if (error.response) {
            // El servidor respondió con un estado diferente a 2xx
            console.error("Error en la respuesta del servidor:", error.response.data);
            Swal.fire("Error", error.response.data.error || "Ocurrió un error", "error");
          } else if (error.request) {
            // La solicitud fue hecha pero no se recibió respuesta
            console.error("No se recibió respuesta del servidor:", error.request);
            Swal.fire("Error", "No se recibió respuesta del servidor", "error");
          } else {
            // Algo pasó al configurar la solicitud
            console.error("Error al configurar la solicitud:", error.message);
            Swal.fire("Error", "Error al configurar la solicitud: " + error.message, "error");
          }
        }
      }
    };
    


      const agregarproyecto = async() => {
      

        const { value: nombre } = await Swal.fire({
            title: "Nombre del proyecto",
            input: "text",
            inputLabel: "nombre de tu proyecto",
            inputPlaceholder: "nombre",
            confirmButtonText:'aceptar',
            confirmButtonColor:'black'
          });

          const { value: descripcion } = await Swal.fire({
            title: "Descripcion del proyecto",
            input: "text",
            inputLabel: "Descripcion de tu proyecto",
            inputPlaceholder: "Descripcion",
            confirmButtonText:'aceptar',
            confirmButtonColor:'black'
          });
         
    
      
    
        try {
            // Llamar a la función para crear el proyecto con los datos ingresados
            const response = await crearProyecto({ nombre, descripcion, usuario_id: id_usuario });
    
            // Mostrar el resultado en la consola
            console.log(response.data);

            const permisos_usuario = await verificar(response.data.id,id_usuario);
            console.log("estos son los permisos de verificar",permisos_usuario)
    
            // Redirigir a la vista del tablero del proyecto
            navigate(`/misproyectos/board/${response.data.id}`);
           // Inicializar los arrays de nodos y links como vacíos
           localStorage.setItem('nodos', JSON.stringify([])); // Guarda un array vacío
           localStorage.setItem('links', JSON.stringify([])); // Guarda un array vacío
        } catch (error) {
            console.error("Error al crear el proyecto:", error);
        }
    };
    

    const iralproyecto = async (id_proyecto) => {
        setcargando(true);
        const nodos = await obternerNodos(id_proyecto);
        const links = await obtenerLinks(id_proyecto);
        // No necesitas JSON.parse() si ya son objetos
        console.log(nodos.data);
        console.log(links.data);
        
        const permisos_usuario = await verificar(id_proyecto,id_usuario);
        console.log("estos son los permisos de verificar",permisos_usuario)
        // Guarda los objetos en el localStorage convirtiéndolos en JSON strings
        localStorage.setItem('nodos', JSON.stringify(nodos.data));
        localStorage.setItem('links', JSON.stringify(links.data));

        
      
         
        setcargando(false);
        navigate(`board/${id_proyecto}`);


    }

    const eliminarproyecto = async(id_proyecto)=> {
        


          Swal.fire({
            title: "Eliminar!!!",
            text: "Estas seguro de eliminar tu proyecto ?",
            icon: "warning",
            showCancelButton: true,
            cancelButtonColor: "#d33",
            confirmButtonText: "eliminar",
            cancelButtonText:'cancelar',
            confirmButtonColor:'#ffb923',
            backdrop:'#00000064'
          }).then(async(result) => {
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
                    text:'el proyecto a sido eliminado correctamente',
                    width:'30%'
                  });
              await eliminarProyecto(id_proyecto);
              setproyectos(proyectos.filter((P)=> P.id!=id_proyecto));
            }
          });




       
    }

  
    
    return (
        <div className="pagina_proyectos">
            
        <SimpleBackdrop estado={cargando}/>
        <div className="pagina_proyectos_contenedor">
          <div className="pagina_proyectos_contenedor_titulo">
             <h1>Mis proyectos</h1>
          </div>
           
            <div className="cabezara_proyectos_buscador_agregar">
              <div className="pagina_proyectos_buscador">
              <input
                 
                  type="text"
                  placeholder="buscar proyecto"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="contenedor_cards">
                <div onClick={agregarproyecto} className="cards_agregar">
                    
                </div>
            {proyectobuscador.length!=0? 
                proyectobuscador.map((proyecto)=>(
                    <div className="cards" key={proyecto.id}>
                        <div key={proyecto.id} className="cards_descripcion">
                           
                            <h1>{proyecto.nombre}</h1>
                            <p>{proyecto.descripcion}</p>
                            <div className="cards_buttons" key={proyecto.id}>
                               <button onClick={()=>compartirproyecto(proyecto.id)} ><IoMdShare size={30}/></button>
                               <button ><FaEdit size={30} color="#454545"/></button>
                               <button onClick={()=> eliminarproyecto(proyecto.id)}><RiDeleteBin5Line size={30} color="#454545"/></button>
                               <button onClick={()=>iralproyecto(proyecto.id)} ><GoArrowRight size={30} color="#454545"/></button>
                            </div>
                            
                        </div>
                    </div>

                ))
                :<h1 style={{fontSize:'20px',marginLeft:'10px'}}>No tienes Proyectos</h1>}
            </div>
          </div>
        </div>
    )
}