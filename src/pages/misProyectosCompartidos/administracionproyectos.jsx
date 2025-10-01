import { useEffect, useState } from "react"
import { actualizarUsuarioDelProyecto, eliminarUsuarioDelProyecto, obtenerMisProyectosCompartidos, obternerUsuariosDelProyecto } from "../../api/compartirProyectos.api";
import { useParams } from "react-router-dom";
import Swal from 'sweetalert2'
import './misproyectos.css';

export const AdministracionProyectos = () => {
    const userId = localStorage.getItem('id');
    const params = useParams();
    const id_proyecto = params.id;
    const [miproyectocompartido, setmiproyectocompartido] = useState([]);

    useEffect(() => {

        obtenermiproyectoscompartido();

    }, []);

    const obtenermiproyectoscompartido = async () => {
      try {
          // Obtén los datos de los usuarios compartidos del proyecto
          const response = await obternerUsuariosDelProyecto(id_proyecto);
  
          // Filtramos los usuarios duplicados basándonos en su 'id'
          const usuariosUnicos = response.data.filter((usuario, index, self) =>
              index === self.findIndex((u) => u.id === usuario.id)
          );
  
          // Actualizamos el estado con los usuarios únicos
          setmiproyectocompartido(usuariosUnicos);
  
          console.log(usuariosUnicos);
      } catch (error) {
          console.error('Error al obtener los proyectos compartidos:', error);
      }
  };
  

    async function eliminardelproyecto(id_usuario){


        Swal.fire({
            title: "Eliminar!!!",
            text: "Estas seguro de eliminar al usuario de tu proyecto?",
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

                  const response = await eliminarUsuarioDelProyecto(id_usuario,id_proyecto);
                  console.log(response.data);
                  setmiproyectocompartido(miproyectocompartido.filter((p)=> p.id!==id_usuario));

                  Toast.fire({
                    icon: "success",
                    title: "Eliminacion del usuario",
                    text:'el usuasrio a sido eliminado del proyecto',
                    width:'30%'
                  });

            
             
            }
          });




        
    }

    // Función para actualizar el permiso de escritura
  async function actualizardelproyecto(id_usuario, estadoActual) {
    try {



         // Actualizar el estado local inmediatamente sin esperar la respuesta
      setmiproyectocompartido((prevUsuarios) => 
        prevUsuarios.map((usuario) => 
          usuario.id === id_usuario ? { ...usuario, escritura: !estadoActual } : usuario
        )
      );

      // Enviar la solicitud al backend con el estado opuesto
      await actualizarUsuarioDelProyecto(id_usuario, id_proyecto, { escritura: !estadoActual });
      
     
      
      console.log('Permiso de escritura actualizado con éxito');
    } catch (error) {
      console.error('Error al actualizar el usuario del proyecto:', error);
    }
  }

    return (
        <div className="pagina_administracion_proyectos">
            <div className="contenedor_pagina_administracion_proyectos">
                {miproyectocompartido.map((cards) => (
                    <div className="cards_pagina_administracion_proyectos" key={cards.id}>

                        
                        <h3>{cards.nombre} {cards.apellido}</h3>
                        <div className="cards_pagina_administracion_proyectos_permisos">
                           <h4>Permisos</h4>
                           <p>{cards.escritura===true?'edicion':'solo lectura'}</p>
                        </div>
                       
                        <button onClick={()=>eliminardelproyecto(cards.id)}>eliminar</button>        
                        <button onClick={()=>actualizardelproyecto(cards.id,cards.escritura)}>Cambiar Permiso</button>
                    </div>
                ))}

            </div>

        </div>
    )
}