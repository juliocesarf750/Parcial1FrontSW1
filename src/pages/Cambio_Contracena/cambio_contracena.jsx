import { Form, Formik } from "formik";
import './cambio_contracena.css';
export const Cambio_contracena = () => {
    return(
        <div className="pagina_cambio_contracena" >
            
            <div className="formulario_cambio_contracena" >
            <h1> <strong>Formulario Cambio de contracena</strong></h1>
            <Formik
          initialValues={{ Email: "", Contracena: "" , Contracena_Nueva:"",Contracena_Nueva_2:""}}
          enableReinitialize={true}

          onSubmit={async (values) => {
           
          }}
        >
          {({ handleChange, handleSubmit, values,isSubmitting }) => (
            <Form onSubmit={handleSubmit}>

                <h3><strong>Email</strong></h3>
                <input
                  type="text"
                  name="Email"
                  onChange={handleChange}
                  value={values.user}
                  autoComplete="off"
                  required="required"

                />
             
               <h3><strong>Contracena Antigua</strong></h3>
              <input
                type="password"
                name="Contracena"
                label="Password"
                onChange={handleChange}
                value={values.Contracena}
                
                required="required"
              />
              <h3><strong>Contracena Nueva</strong></h3>
              <input
                type="password"
                name="Contracena_Nueva"
                label="Password"
                onChange={handleChange}
                value={values.Contracena}
                
                required="required"
              />
              <h3><strong>Repita Contracena Nueva</strong></h3>
              <input
                type="password"
                name="Contracena_Nueva_2"
                label="Password"
                onChange={handleChange}
                value={values.Contracena}
                
                required="required"
              />
              
               <div className="contendor_botton_cambio_contracena">
                  <button type="submit" disabled={isSubmitting} ><strong>{isSubmitting ? 'Cargando...':  'Iniciar' }</strong></button>
               </div>

               <p style={{textAlign:'center',marginTop:'20px',color:'#505050'}}>copyright © proteja sus datos </p>
              
              


            </Form>
          )}
        </Formik>
            </div>
        </div>
    )
}