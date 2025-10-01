import React from 'react';
import './App.css';


import { Route, Routes } from 'react-router-dom';
import {Login} from './pages/login/login';
import { Home } from './pages/home/home';
import { Board } from './pages/board/board';
import { Register } from './pages/register/register';
import { LayoutNavbar } from './layouts/layoutsNavbar';
import Diagramapruevas from './pages/prueva/prueva';
import { MisProyectos } from './pages/misProyectos/misproyectos';
import { MisProyectosCompartidos } from './pages/misProyectosCompartidos/misproyectos';

import { AdministracionProyectos } from './pages/misProyectosCompartidos/administracionproyectos';
import { ContextDiagrama } from './context/rutascontext/context.diagrama';
import { ProyectosCompartidos } from './pages/proyectosCompartidos/proyectoscompartidos';
import { Cambio_contracena } from './pages/Cambio_Contracena/cambio_contracena';
import { Temas } from './pages/temas/temas';
import GojsDiagram from './components/claseintermedia';
import GeminiChat from './components/geminiIA';






function App() {
  return (
    <>     
        <Routes>
           <Route element={<LayoutNavbar/>}>

              <Route path='/' element={<Home/>}/>
               <Route element={<ContextDiagrama/>}>
                 <Route path='/misproyectos' element={<MisProyectos/>}/>
                 <Route path='/misproyectos/board/:id_board' element={<Board/>}/>
                 <Route path='/misproyectosCompartidos' element={<MisProyectosCompartidos/>}/>
                 <Route path='/misproyectosCompartidos/board/:id_board' element={<Board/>}/>
                 <Route path='/misproyectosCompartidos/administracion/:id' element={<AdministracionProyectos/>}/>
                 <Route path='/proyectosCompartidos' element={<ProyectosCompartidos/>}/>
                 <Route path='/proyectosCompartidos/board/:id_board' element={<Board/>}/>
                 <Route path='/proyectosCompartidos/gemini' element={<GeminiChat/>}/>


                 <Route path='/board/:id_board/usuario/:id_usuario' element={<Board/>}/>
                 <Route path='/claseintermedia' element={<GojsDiagram/>}/>
                 <Route path='/materia/:id' element={<Temas/>}/>

                
              </Route>

           </Route>
       
          
           <Route>
              <Route path="/login" element={<Login/>}/>
              <Route path='/crear_cuenta' element={<Register/>}/>
              <Route path='/Cambio_Contracena' element={<Cambio_contracena/>}/>
           </Route>
        </Routes>   
    </>
  );
}

export default App;
