import { useNavigate } from 'react-router-dom';
import './home.css';
export const Home = () => {
  const navigate = useNavigate();
   
    function misproyectos (){
      navigate('/misproyectos')
    }

    function misproyectoscompartidos(){
      navigate('/misproyectosCompartidos')
    }

    function proyectoscompartidos(){
      navigate('/proyectosCompartidos');
    }

    return (
        <div className="pagina_home">
            
         <div  className='contenedor_cards_misproyectos'>
            <div onClick={misproyectos} className='cards_misproyectos'>
              <h1>Mis Proyectos</h1>
            </div>

            <div onClick={misproyectoscompartidos} className='cards_misproyectos'>
              <h1>Mis Proyectos compartidos</h1>
            </div>

            <div onClick={proyectoscompartidos} className='cards_misproyectos'>
              <h1> Proyectos Colaborativos </h1>
            </div>
         </div>
        
        </div>
    )
}