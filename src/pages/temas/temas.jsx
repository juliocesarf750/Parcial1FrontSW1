import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import './temas.css';
import { obtenerTemasySubtemas } from "../../api/temas";

export const Temas = () => {
    const params = useParams();
    const navigate = useNavigate();
    const [temas, setTemas] = useState([]);
    const [breadcrumb, setBreadcrumb] = useState([]);

    const obtenertemasysubtemas = async (id) => {
        try {
            const response = await obtenerTemasySubtemas(id);
            setTemas(response.data);
            // Si es el tema inicial, reinicia el breadcrumb
            if (id === params.id) {
                setBreadcrumb([{ id: params.id, nombre: "Tema Inicial" }]);
            }
        } catch (error) {
            console.error("Error al obtener temas y subtemas:", error);
        }
    };

    useEffect(() => {
        obtenertemasysubtemas(params.id);
    }, [params.id]);

    const handleTemaClick = (tema) => {
        if (tema.subTemas && tema.subTemas.length > 0) {
            setTemas(tema.subTemas);
            setBreadcrumb(prev => [...prev, { id: tema.id, nombre: tema.nombre }]);
        }
    };

    const handleBreadcrumbClick = async (index) => {
        if (index === 0) {
            // Volver al nivel superior (tema inicial)
            await obtenertemasysubtemas(params.id);
        } else {
            // Navegar a un nivel intermedio
            const newBreadcrumb = breadcrumb.slice(0, index + 1);
            const selectedTema = newBreadcrumb[newBreadcrumb.length - 1];
            await obtenertemasysubtemas(selectedTema.id);
            setBreadcrumb(newBreadcrumb);
        }
    };

    const renderTemas = (temasArray) => {
        return temasArray.map((tema) => (
            <div className="cards" key={tema.id} onClick={() => handleTemaClick(tema)}>
                <h1>{tema.nombre}</h1>
                {tema.subTemas && tema.subTemas.length > 0 && <span>▼</span>}
            </div>
        ));
    };

    return (
        <div className="pagina_temas">
            <div className="breadcrumb">
                <span onClick={() => handleBreadcrumbClick(0)}>Inicio</span>
                {breadcrumb.map((item, index) => (
                    <span key={item.id} onClick={() => handleBreadcrumbClick(index)}>
                        {" > "}{item.nombre}
                    </span>
                ))}
            </div>
            <div className="contenedor_cards">
                {renderTemas(temas)}
            </div>
        </div>
    );
};