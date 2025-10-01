import { Form, Formik } from "formik";

import { Link, useNavigate } from "react-router-dom";
import { registrar } from "../../api/usuario.api";
import './register.css';


export const Register = () => {
    const navigate = useNavigate();



    return (
        <div className="pagina_registro">


            <div className="card_registro" style={{ borderTopLeftRadius: '0px', borderBottomLeftRadius: '0px' }}>
                <div className="card_registro_logo">
                    <h1>Registro</h1>
                

                </div>


                <Formik
                    initialValues={{ nombre:'', apellido:'', telefono:'', email:'', password:''}}
                    enableReinitialize={true}

                    onSubmit={async (values) => {
                        try {
                           console.log(values);
                           const response = await registrar(values);
                           navigate("/login")

                        } catch (error) {
                            if (error.response?.status === 400) {
                                alert(error.response.message);
                            }
                        }

                    }}
                >
                    {({ handleChange, handleSubmit, values, isSubmitting }) => (
                        <Form onSubmit={handleSubmit}>

                            <h3><strong>nombre</strong></h3>
                            <input
                                type="text"
                                name="nombre"
                                onChange={handleChange}
                                value={values.nombre}
                                autoComplete="off"
                                required="required"

                            />

                            <h3><strong>Apellido</strong></h3>
                            <input
                                type="text"
                                name="apellido"
                                label="apellido"
                                onChange={handleChange}
                                value={values.apellido}

                                required="required"
                            />

                            <h3><strong>telefono</strong></h3>
                            <input
                                type="text"
                                name="telefono"
                                label="telefono"
                                onChange={handleChange}
                                value={values.telefono}

                                required="required"
                            />

                            <h3><strong>Email</strong></h3>
                            <input
                                type="email"
                                name="email"
                                label="email"
                                onChange={handleChange}
                                value={values.email}

                                required="required"
                            />

                            <h3><strong>Contracena</strong></h3>
                            <input
                                type="password"
                                name="password"
                                label="password"
                                onChange={handleChange}
                                value={values.password}

                                required="required"
                            />
                           
                            <div className="contendor_botton_registro">
                                <button type="submit" disabled={isSubmitting} ><strong>{isSubmitting ? 'Cargando...' : 'Registrar'}</strong></button>
                            </div>

                            <p style={{ textAlign: 'center', marginTop: '20px', color: '#505050' }}>copyright © proteja sus datos </p>




                        </Form>
                    )}
                </Formik>
            </div>
        </div>


    );
};

export default Register;