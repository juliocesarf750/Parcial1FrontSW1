import { Form, Formik } from "formik"; 

import { Link, useNavigate } from "react-router-dom";
import Swal from 'sweetalert2'


import './login.css';
import { login } from "../../api/usuario.api";
export const Login = () => {
  const navigate = useNavigate();

  

  return (
  <div className="pagina_login">
     <div className="contenedor_card_login"> 
      <div className="card_login_imagen" style={{borderTopRightRadius:'0px',borderBottomRightRadius:'0px'}}>



      </div>
      <div className="card_login" style={{borderTopLeftRadius:'0px',borderBottomLeftRadius:'0px'}}>
        <div className="card_login_logo">
            <h1>Login</h1>

        </div>
        
        
        <Formik
          initialValues={{ email: "", password: "" }}
          enableReinitialize={true}

          onSubmit={async (values) => {
            try {
              const response = await login(values);
              console.log(response)
                              
                if (response.status === 200) {   
                    localStorage.setItem('id',response.data.user.id);
                    localStorage.setItem('usuario',response.data.user.nombre);
                    localStorage.setItem('email',response.data.user.email);
                    // Guardar el token después de iniciar sesión
                    const token = response.data.user.tokenSession
                    localStorage.setItem('token', `Bearer ${token}`);

                    const datosuser = response.data.user;
                    localStorage.setItem('datosuser', JSON.stringify(datosuser));
                    
                    navigate('/');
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
                      title: "Inicio de session",
                      text:'El inicio de session fue exitoso',
                      width:'30%'
                    });
                }
                                
            

          } catch (error) {
            if (error.response?.status === 401) {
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
                icon: "error",
                title: "Error",
                text:'Email o Contraceña incorrecto ',
                width:'30%'
              });
            } 
          }
            
          }}
        >
          {({ handleChange, handleSubmit, values,isSubmitting }) => (
            <Form onSubmit={handleSubmit}>

                <h3><strong>Usuario</strong></h3>
                <input
                  type="text"
                  name="email"
                  onChange={handleChange}
                  value={values.email}
                  autoComplete="off"
                  required="required"

                />
             
               <h3><strong>Contracena</strong></h3>
              <input
                type="password"
                name="password"
                label="Password"
                onChange={handleChange}
                value={values.password}
                
                required="required"
              />
              <div className="ayuda_contracena">
                 <p> <Link style={{textDecoration:'none'}} to='/Cambio_Contracena'> Cambiar Contracena?</Link> </p> <p><Link style={{textDecoration:'none'}} to='/crear_cuenta'> Crear cuenta?</Link></p>
              </div>
               <div className="contendor_botton_login">
                  <button type="submit" disabled={isSubmitting} ><strong>{isSubmitting ? 'Cargando...':  'Iniciar' }</strong></button>
               </div>

               <p style={{textAlign:'center',marginTop:'20px',color:'#505050'}}>copyright © proteja sus datos </p>
              
              


            </Form>
          )}
        </Formik>
      </div>
    </div>
    
  </div>
  );
};

export default Login;