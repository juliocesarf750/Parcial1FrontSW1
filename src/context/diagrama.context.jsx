import { createContext, useRef, useState } from "react";
import { obtenerProyecto } from "../api/proyectos.api";
import { crearProyectoCompartidoUsuarioId, obtenerPermisosDelUsuario } from "../api/compartirProyectos.api";
import { useNavigate } from "react-router-dom";





export const DiagramaContex = createContext();


export const ContextDiagramaProvider = ({children})=> {
   
    const navigate = useNavigate();

    const [permiso,setpermiso]=useState(false);
    const [proyecto,setproyecto]=useState([]);
    const [jsonResult, setJsonResult] = useState(null);
    const diagramRef = useRef(null);
    const verificar = async (ID_proyecto, ID_usuario) => {
      try {
          const response = await obtenerProyecto(ID_proyecto);
          const usuario = response.data.usuario_id;
         
          if (usuario == ID_usuario) {
              setpermiso(true);
             
          } else {
              const responsePermisos = await obtenerPermisosDelUsuario(ID_proyecto, ID_usuario);
              const escritura1 = responsePermisos.data.escritura;
              setpermiso(escritura1);
           
              if (escritura1 === undefined) {
                  if(response.data.permisosenlace=="ninguno"){
                     navigate('/');
                  }else{
                     if(response.data.permisosenlace=='lectura'){
                        await crearProyectoCompartidoUsuarioId({usuario_id:ID_usuario, proyecto_id:ID_proyecto, escritura:false})
                         setpermiso(false);
                     }else{
                       await crearProyectoCompartidoUsuarioId({usuario_id:ID_usuario, proyecto_id:ID_proyecto, escritura:true})
                         setpermiso(true);
                       
                     }
                  }
              }
          }
      } catch (e) {
        
          console.error(e);
      }

    
  };

  const datosdelproyecto = async(Id_proyecto)=>{
    try{
        const response = await obtenerProyecto(Id_proyecto);
        setproyecto(response.data);

    }catch(e){
        console.log(e);
    }
  };
  
    
    

    return <DiagramaContex.Provider value={{permiso,verificar,proyecto,datosdelproyecto,jsonResult,setJsonResult,diagramRef}}>
                {children}
           </DiagramaContex.Provider>
}