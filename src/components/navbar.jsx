import { useNavigate } from "react-router-dom";
import AccountMenu from "./informacionUsuario";

export const Navbar = ()=> {
    
    const navigate = useNavigate();
    
 

    return  (
     <div className="navbar">
        <nav className="navbarcomponent">
            <div className="navbarlogo">
                <h1>DiagramadorUML</h1>
            </div>

            <div className="navbarbotones">
                <AccountMenu/>
               
            </div>

        </nav>
     
     </div>
    );
}